import 'dotenv/config';
import dns from 'dns/promises';
import mongoose from 'mongoose';
import { Founder } from '../models/Founder';

const clean = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');

function domainOf(website?: string | null) {
  if (!website) return null;
  try {
    return new URL(website).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

function candidates(name: string, domain: string) {
  const parts = name.trim().split(/\s+/).map(clean).filter(Boolean);
  const first = parts[0];
  const last = parts.length > 1 ? parts[parts.length - 1] : '';
  const list = [`${first}@${domain}`];
  if (last) {
    list.push(`${first}.${last}@${domain}`);
    list.push(`${first}${last}@${domain}`);
    list.push(`${first[0]}${last}@${domain}`);
  }
  return list;
}

async function hasMx(domain: string) {
  try {
    const records = await dns.resolveMx(domain);
    return records.length > 0;
  } catch {
    return false;
  }
}

(async () => {
  await mongoose.connect(process.env.MONGOURI as string);
  const founders = await Founder.find();

  for (const f of founders) {
    const domain = domainOf(f.website);
    if (!domain) {
      console.log(`SKIP    ${f.name}: no website`);
      continue;
    }
    const cands = candidates(f.name, domain);
    const ok = await hasMx(domain);

    await Founder.updateOne(
      { _id: f._id },
      { emailCandidates: cands, emailGuess: cands[0], emailStatus: ok ? 'mx_ok' : 'invalid' }
    );
    console.log(`${ok ? 'MX_OK  ' : 'INVALID'} ${f.name} -> ${cands[0]}`);
  }

  await mongoose.disconnect();
})();