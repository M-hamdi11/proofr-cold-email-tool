import { Founder } from '../models/Founder';
import founders from '../data/founders.json';

export async function seedFounders() {
  const count = await Founder.countDocuments();
  if (count > 0) return;

  await Founder.insertMany(founders);
  console.log('Seeded', founders.length, 'founders');
}