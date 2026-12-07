import nodemailer from 'nodemailer';
import { EmailRepository } from '../../common/rebosatories/email_rebo';
import { User_rebo} from '../../common/rebosatories/user_rebo';
import { FounderRepository } from '../../common/rebosatories/founder_rebo';
import { scoreFounder } from '../../common/matcher/matcher';
import { buildEmail } from './emailgenerator';

export class EmailService {
  private emailRepo = new EmailRepository();
  private userRepo = new User_rebo();
  private founderRepo = new FounderRepository();

  async generate(userId: string, founderId: string) {
    const user = await this.userRepo.findById(userId);
    const founder = await this.founderRepo.findById(founderId);
    if (!user || !founder) throw new Error('User or founder not found');

    const u = user.toObject() as any;
    const f = founder.toObject() as any;

    const match = scoreFounder(u, f);
    if (match.score === 0) throw new Error('No common ground to personalise an email');

    const { subject, body } = buildEmail(u, f, match);

    return this.emailRepo.create({
      userId: user._id,
      founderId: founder._id,
      subject,
      body,
      reasons: match.reasons,
      status: 'draft',
    } as any);
  }

  async getAll(userId?: string) {
    return this.emailRepo.find(userId ? { userId } : {});
  }

  async getOne(id: string) {
    const e = await this.emailRepo.findById(id);
    if (!e) throw new Error('Email not found');
    return e;
  }

  async edit(id: string, data: { subject?: string; body?: string }) {
    const e = await this.getOne(id);
    if (e.status !== 'draft') throw new Error('Only drafts can be edited');
    return this.emailRepo.updateById(id, {
      subject: data.subject ?? e.subject,
      body: data.body ?? e.body,
    });
  }

  async setStatus(id: string, status: string) {
    if (!['draft', 'sent', 'replied', 'no_response'].includes(status))
      throw new Error('Invalid status');
    return this.emailRepo.updateById(id, { status });
  }

 async send(id: string) {

  const e = await this.getOne(id);
  if (e.status !== 'draft') throw new Error('Email already sent');

 
  const founder = await this.founderRepo.findById(String(e.founderId));

 
  const account = await nodemailer.createTestAccount();


  const transporter = nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure,
    auth: { user: account.user, pass: account.pass },
  });

  const info = await transporter.sendMail({
    from: `"Cold Email Tool" <${account.user}>`,
    to: account.user,
    subject: `[TEST] ${e.subject}`,
    text: `[Test send. Intended for ${founder?.name} at ${founder?.company}, NOT sent to them.]\n\n${e.body}`,
  });

  
  const previewUrl = nodemailer.getTestMessageUrl(info);

 
  const updated = await this.emailRepo.updateById(id, {
    status: 'sent',
    sentAt: new Date(),
  });

  return { email: updated, previewUrl };
}
}