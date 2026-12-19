import {Router, type Request, type Response} from 'express';
import {
  getEnvStatus,
  getRuntimeConfig,
  resetRuntimeConfig,
  updateRuntimeConfig,
} from '../../server/configStore.ts';
import {clearUsageLogs, getUsageSummary} from '../../server/usageLogger.ts';

export const analyticsRouter = Router();

analyticsRouter.get('/health', (_req: Request, res: Response) => {
  res.json({
    service: 'analytics-service',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

analyticsRouter.get('/api/admin/config', (_req: Request, res: Response) => {
  res.json({
    config: getRuntimeConfig(),
    envStatus: getEnvStatus(),
  });
});

analyticsRouter.put('/api/admin/config', (req: Request, res: Response) => {
  const result = updateRuntimeConfig(req.body || {});
  if (result.error) {
    res.status(400).json({error: result.error, config: result.config, envStatus: getEnvStatus()});
    return;
  }
  res.json({config: result.config, envStatus: getEnvStatus()});
});

analyticsRouter.post('/api/admin/config/reset', (_req: Request, res: Response) => {
  res.json({config: resetRuntimeConfig(), envStatus: getEnvStatus()});
});

analyticsRouter.get('/api/usage', (_req: Request, res: Response) => {
  res.json({
    summary: getUsageSummary(),
    envStatus: getEnvStatus(),
  });
});

analyticsRouter.delete('/api/usage', (_req: Request, res: Response) => {
  clearUsageLogs();
  res.json({ok: true});
});
