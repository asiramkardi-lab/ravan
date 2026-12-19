import 'dotenv/config';
import express from 'express';
import {agentRouter} from './router.ts';

const PORT = Number(process.env.AGENT_PORT) || 3001;
const app = express();
app.use(express.json({limit: '2mb'}));
app.use(agentRouter);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[agent-service] listening on :${PORT}`);
});
