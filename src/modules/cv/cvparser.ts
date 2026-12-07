const SKILLS = [
  'node.js', 'express', 'mongodb', 'typescript', 'javascript', 'python', 'react',
  'next.js', 'sql', 'postgresql', 'docker', 'aws', 'java', 'git', 'graphql',
  'redis', 'django', 'flask', 'kubernetes', 'machine learning',
];

const ALIASES: Record<string, string> = {
  'indian institute of technology delhi': 'iit delhi',
  'indian institute of technology bombay': 'iit bombay',
  'indian institute of technology roorkee': 'iit roorkee',
  'birla institute of technology and science': 'bits pilani',
};

const norm = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9.+# \n]/g, ' ').replace(/[ \t]+/g, ' ');

export interface Vocab {
  universities: string[];
  companies: string[];
  interests: string[];
}

export function buildVocab(founders: any[]): Vocab {
  const uniq = (a: string[]) => [...new Set(a.filter(Boolean))];
  return {
    universities: uniq(founders.flatMap((f) => f.universities || [])),
    companies: uniq(founders.flatMap((f) => f.companies || [])),
    interests: uniq(founders.flatMap((f) => [f.domain, ...(f.interests || [])])),
  };
}

export function parseCv(rawText: string, vocab: Vocab) {
  let text = norm(rawText);
  for (const [long, short] of Object.entries(ALIASES)) text = text.split(long).join(short);
  const padded = ` ${text.replace(/\n/g, ' ')} `;
  const has = (term: string) => padded.includes(` ${term} `);

  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
  const name = lines[0] || '';
  const email = (rawText.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [])[0]?.toLowerCase();

  const universities = new Set(vocab.universities.filter(has));
  for (const l of text.split('\n')) {
    if (/(university|institute|college|faculty)/.test(l) && l.trim().length < 60) universities.add(l.trim());
  }

  return {
    name,
    email,
    universities: [...universities],
    companies: vocab.companies.filter(has),
    skills: SKILLS.filter(has),
    interests: vocab.interests.filter(has),
  };
}