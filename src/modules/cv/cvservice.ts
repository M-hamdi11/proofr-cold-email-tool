import type PdfParse from 'pdf-parse';
// Load lib directly so pdf-parse's index.js doesn't enter debug mode in bundled serverless runtimes.
const pdfParse: typeof PdfParse = require('pdf-parse/lib/pdf-parse.js');
import { FounderRepository } from '../../common/rebosatories/founder_rebo';
import { UserService } from '../User/userservice';
import { buildVocab, parseCv } from './cvparser';

export class CvService {
  private founderRepo = new FounderRepository();
  private userService = new UserService();

  async importCv(buffer: Buffer) {
    const { text } = await pdfParse(buffer);
    if (!text.trim()) throw new Error('Could not read text from this PDF (scanned file?)');

    const founders = await this.founderRepo.find();
    const vocab = buildVocab(founders.map((f) => f.toObject()));
    const profile = parseCv(text, vocab);
    if (!profile.name) throw new Error('Could not find a name in the CV');

    return this.userService.createUser({ ...profile, rawText: text, source: 'cv' } as any);
  }
}