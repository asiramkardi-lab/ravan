import 'dotenv/config';
import express from 'express';
import {analyticsRouter} from './router.ts';

const PORT = Number(process.env.ANALYTICS_PORT) || 3003;
const app = express();
app.use(express.json({limit: '2mb'}));
app.use(analyticsRouter);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[analytics-service] listening on :${PORT}`);
});
