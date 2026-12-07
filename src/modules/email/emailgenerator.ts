const ACRONYMS = new Set(['iit', 'iim', 'bits', 'ucla', 'eth', 'itm', 'itc', 'ibm', 'ai']);

const pretty = (s: string) =>
  s
    .split(' ')
    .map((w) => (ACRONYMS.has(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');

const list = (a: string[]) => a.map(pretty).join(', ');

export function buildEmail(user: any, founder: any, match: any) {
  const first = founder.name.split(' ')[0];

  const opening: string[] = [];
  if (match.sharedUniversities.length)
    opening.push(`we both studied at ${list(match.sharedUniversities)}`);
  if (match.sharedCompanies.length)
    opening.push(`we have both worked at ${list(match.sharedCompanies)}`);

  const para1 = opening.length
    ? `I noticed that ${opening.join(' and ')}.`
    : `I've been following what you're building at ${founder.company}.`;

  const extra: string[] = [];
  if (match.sharedSkills.length)
    extra.push(`I work with ${list(match.sharedSkills)}, which seems relevant to your team.`);
  if (founder.domain)
    extra.push(`I'm particularly interested in ${founder.domain}.`);

  const subject = match.sharedUniversities.length
    ? `Fellow ${pretty(match.sharedUniversities[0])} alum interested in ${founder.company}`
    : match.sharedCompanies.length
    ? `Fellow ${pretty(match.sharedCompanies[0])} alum interested in ${founder.company}`
    : `Interested in what you're building at ${founder.company}`;

  const body = `Hi ${first},

I'm ${user.name}. ${para1} ${extra.join(' ')}

I'd love to learn more about ${founder.company} and see if there's a way I could contribute. Would you be open to a quick 15-minute chat, or should I send over my CV?

Thanks for your time,
${user.name}`;

  return { subject, body };
}