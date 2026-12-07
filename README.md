# Reach: cold emails to Indian startup founders

A cold-emailing tool. You add your background (CV or short form), it ranks founders
of Indian startups by what you have in common, writes a personalised email from those
shared facts, lets you edit and test-send it, and tracks what happened next.

No paid APIs and no API keys are used.

## Requirements
- Node.js 18 or newer
- MongoDB (local, or a free MongoDB Atlas cluster)

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and set `MONGOURI` to your own database.
3. `npm start`  (builds, then runs)
4. Open http://localhost:3000

Refresh founder emails (optional): `npm run find-emails`

## The flow
1. **Your profile**: upload a CV (PDF with selectable text) or fill the form.
2. **People to contact**: founders ranked by shared companies, universities, field, skills and interests, each with the reason.
3. **Email**: a draft built only from facts you share. Edit it, then send a test.
4. **Tracking**: each email moves through Draft, Sent, Replied, No response.

## Important notes
- **Test sends only.** Emails go to a sandbox inbox (Ethereal) and open through a preview link. Nothing is ever sent to a founder. This needs an internet connection.
- **Founder emails** are pattern guesses (first@domain and similar). The domain is checked for MX records. This shows the domain accepts mail, not that the mailbox exists.
  To refresh: `npx tsx src/scripts/findemail.ts`
- Some founder fields are empty on purpose when no public source stated them. Each founder lists the sources used.

## Stack
Node, Express, TypeScript, MongoDB (Mongoose), Nodemailer, plain HTML/CSS/JS front end served by Express.
Layers: Router, Controller, Service, Repository.