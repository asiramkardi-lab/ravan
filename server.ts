import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {agentRouter} from './services/agent/router.ts';
import {analyticsRouter} from './services/analytics/router.ts';
import {voiceRouter} from './services/voice/router.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MICROSERVICE_MODE = process.env.MICROSERVICE_MODE === 'true';

async function proxyToService(targetBase: string, req: Request, res: Response) {
  const url = `${targetBase.replace(/\/+$/, '')}${req.originalUrl}`;
  try {
    const hasBody = !['GET', 'HEAD'].includes(req.method);
    const upstream = await fetch(url, {
      method: req.method,
      headers: {
        'Content-Type': req.headers['content-type'] || 'application/json',
      },
      body: hasBody ? JSON.stringify(req.body ?? {}) : undefined,
    });

    const contentType = upstream.headers.get('content-type') || 'application/json';
    res.status(upstream.status);
    res.setHeader('Content-Type', contentType);
    if (contentType.startsWith('audio/')) {
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.send(buf);
    } else {
      const text = await upstream.text();
      res.send(text);
    }
  } catch (err) {
    console.error(`Gateway proxy error (${url}):`, err);
    res.status(502).json({error: 'میکروسرویس مقصد موقتاً در دسترس نیست.'});
  }
}

async function startGateway() {
  const app = express();
  app.use(express.json({limit: '8mb'}));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Aggregated Gateway Health Endpoint
  app.get('/api/health', async (_req: Request, res: Response) => {
    if (!MICROSERVICE_MODE) {
      res.json({
        gateway: 'nafas-gateway',
        mode: 'unified-in-process',
        status: 'ok',
        services: {
          'agent-service': 'mounted',
          'voice-service': 'mounted',
          'analytics-service': 'mounted',
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const targets = {
      'agent-service': process.env.AGENT_SERVICE_URL || 'http://agent-service:3001',
      'voice-service': process.env.VOICE_SERVICE_URL || 'http://voice-service:3002',
      'analytics-service': process.env.ANALYTICS_SERVICE_URL || 'http://analytics-service:3003',
    };

    const statuses: Record<string, string> = {};
    await Promise.all(
      Object.entries(targets).map(async ([name, base]) => {
        try {
          const r = await fetch(`${base}/health`, {signal: AbortSignal.timeout(2500)});
          statuses[name] = r.ok ? 'ok' : `http_${r.status}`;
        } catch {
          statuses[name] = 'unreachable';
        }
      })
    );

    res.json({
      gateway: 'nafas-gateway',
      mode: 'distributed-microservices',
      status: Object.values(statuses).every((s) => s === 'ok') ? 'ok' : 'degraded',
      services: statuses,
      timestamp: new Date().toISOString(),
    });
  });

  if (MICROSERVICE_MODE) {
    const agentUrl = process.env.AGENT_SERVICE_URL || 'http://agent-service:3001';
    const voiceUrl = process.env.VOICE_SERVICE_URL || 'http://voice-service:3002';
    const analyticsUrl = process.env.ANALYTICS_SERVICE_URL || 'http://analytics-service:3003';

    app.use(['/api/companion', '/api/taarof', '/api/hafez-reflect', '/api/cbt-reframe', '/api/tell-me'], (req, res) =>
      void proxyToService(agentUrl, req, res)
    );
    app.use('/api/voice', (req, res) => void proxyToService(voiceUrl, req, res));
    app.use(['/api/admin', '/api/usage'], (req, res) => void proxyToService(analyticsUrl, req, res));
  } else {
    // In-process microservice routers for zero-overhead single-container dev/preview
    app.use(agentRouter);
    app.use(voiceRouter);
    app.use(analyticsRouter);
  }

  // Frontend serving (Vite dev middleware in dev, static dist in production)
  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[nafas-gateway] listening on http://localhost:${PORT} (mode=${MICROSERVICE_MODE ? 'distributed' : 'in-process'})`
    );
  });
}

startGateway().catch((err) => {
  console.error('Failed to start Nafas gateway:', err);
  process.exit(1);
});
