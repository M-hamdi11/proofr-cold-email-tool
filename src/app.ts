import express from 'express';
import "dotenv/config"
import path from 'path';
import { db_connect } from './db/db_connection';
import { globalError } from './middlewares/globalerr';
import userRouter from './modules/User/userrouter';
import founderRouter from './modules/Founder/founderrouter';
import matchRouter from './modules/matcher/matchroutes';
import { seedFounders } from './db/seed_founders';
import emailRouter from './modules/email/emailroutes';
import cvRouter from './modules/cv/cvrouter';
const app = express();
app.use(express.json())
app.use(express.static(path.join(process.cwd(), 'public')));

app.use('/api/users', userRouter);

app.use('/api/founders', founderRouter);

app.use('/api/matches', matchRouter);

app.use('/api/emails', emailRouter);

app.use('/api/cv', cvRouter);


app.use(globalError)

async function start() {
    app.listen(process.env.PORT, () => console.log('server running successfully'));
    await db_connect();
    await seedFounders()
}
start().catch((err) => { console.error(err); process.exit(1); });
