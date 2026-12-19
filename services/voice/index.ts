import 'dotenv/config';
import express from 'express';
import {voiceRouter} from './router.ts';

const PORT = Number(process.env.VOICE_PORT) || 3002;
const app = express();
app.use(express.json({limit: '8mb'}));
app.use(voiceRouter);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[voice-service] listening on :${PORT}`);
});
