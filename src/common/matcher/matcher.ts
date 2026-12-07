import { IUser } from '../../models/User';
import { IFounder } from '../../models/Founder';

const WEIGHTS = {
  company: 5,     
  university: 3,  
  domain: 2,      
  interest: 1,   
  skill: 1,       
};

const common = (a: string[] = [], b: string[] = []) =>
  a.filter((x) => b.includes(x));

export interface MatchResult {
  founderId: string;
  score: number;
  reasons: string[];
  sharedCompanies: string[];
  sharedUniversities: string[];
  sharedSkills: string[];
  sharedInterests: string[];
}

export function scoreFounder(user: IUser, founder: any): MatchResult {
  const sharedCompanies = common(user.companies, founder.companies);
  const sharedUniversities = common(user.universities, founder.universities);
  const sharedSkills = common(user.skills, founder.skills);
  const sharedInterests = common(user.interests, founder.interests);
  const domainMatch = !!founder.domain && (user.interests || []).includes(founder.domain);

  let score =
    sharedCompanies.length * WEIGHTS.company +
    sharedUniversities.length * WEIGHTS.university +
    sharedSkills.length * WEIGHTS.skill +
    sharedInterests.length * WEIGHTS.interest +
    (domainMatch ? WEIGHTS.domain : 0);

  const reasons: string[] = [];
  if (sharedCompanies.length) reasons.push(`Both worked at ${sharedCompanies.join(', ')}`);
  if (sharedUniversities.length) reasons.push(`Both studied at ${sharedUniversities.join(', ')}`);
  if (domainMatch) reasons.push(`Interested in ${founder.domain}, which is their space`);
  if (sharedSkills.length) reasons.push(`Shared skills: ${sharedSkills.join(', ')}`);
  if (sharedInterests.length) reasons.push(`Shared interests: ${sharedInterests.join(', ')}`);

  return {
    founderId: String(founder._id),
    score,
    reasons,
    sharedCompanies,
    sharedUniversities,
    sharedSkills,
    sharedInterests,
  };
}

export function rankFounders(user: IUser, founders: any[]) {
  return founders
    .map((f) => ({ founder: f, match: scoreFounder(user, f) }))
    .filter((x) => x.match.score > 0)
    .sort((a, b) => b.match.score - a.match.score);
}