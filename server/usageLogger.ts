import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const LOG_FILE = path.join(DATA_DIR, 'usage-log.json');

export interface UsageLogEntry {
  id: string;
  timestamp: string;
  threadId: string;
  endpoint: 'companion' | 'taarof' | 'hafez' | 'cbt' | 'stt' | 'tts';
  agent: string;
  skillsUsed: string[];
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  audioUnits?: number; // seconds for STT, chars for TTS
  estimated: boolean;
  latencyMs: number;
  estimatedCostUsd: number;
  status: 'ok' | 'safety_intercept' | 'error';
  errorCode?: string;
}

const MAX_LOGS = 500;
let memoryLogs: UsageLogEntry[] | null = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
}

function loadLogs(): UsageLogEntry[] {
  if (memoryLogs) return memoryLogs;
  try {
    if (fs.existsSync(LOG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(LOG_FILE, 'utf-8')) as unknown;
      if (Array.isArray(parsed)) {
        memoryLogs = parsed.slice(0, MAX_LOGS) as UsageLogEntry[];
        return memoryLogs;
      }
    }
  } catch (err) {
    console.warn('Could not read usage-log.json:', err);
  }
  memoryLogs = [];
  return memoryLogs;
}

function persistLogs(logs: UsageLogEntry[]) {
  try {
    ensureDataDir();
    fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not write usage-log.json:', err);
  }
}

export function estimateTokens(text: string): number {
  if (!text) return 0;
  // Persian UTF-8 averages ~1 token per 2.8-3.2 chars
  return Math.max(1, Math.ceil(text.trim().length / 3));
}

export function recordUsage(entry: Omit<UsageLogEntry, 'id' | 'timestamp'>): UsageLogEntry {
  const logs = loadLogs();
  const full: UsageLogEntry = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  logs.unshift(full);
  if (logs.length > MAX_LOGS) {
    logs.length = MAX_LOGS;
  }
  persistLogs(logs);
  return full;
}

export function getUsageSummary() {
  const logs = loadLogs();
  let totalRequests = 0;
  let totalPromptTokens = 0;
  let totalCompletionTokens = 0;
  let totalTokens = 0;
  let totalCostUsd = 0;
  let totalLatency = 0;
  let latencyCount = 0;
  let errorCount = 0;
  let safetyIntercepts = 0;
  let sttCalls = 0;
  let ttsCalls = 0;
  let ttsChars = 0;

  const byAgent: Record<string, {requests: number; tokens: number; avgLatencyMs: number; _latSum: number}> = {};
  const byModel: Record<string, {requests: number; tokens: number; costUsd: number}> = {};
  const dailyMap: Record<string, {date: string; tokens: number; requests: number}> = {};

  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    const key = d.toISOString().slice(0, 10);
    dailyMap[key] = {date: key, tokens: 0, requests: 0};
  }

  for (const log of logs) {
    totalRequests += 1;
    totalPromptTokens += log.promptTokens;
    totalCompletionTokens += log.completionTokens;
    totalTokens += log.totalTokens;
    totalCostUsd += log.estimatedCostUsd;
    if (log.latencyMs > 0) {
      totalLatency += log.latencyMs;
      latencyCount += 1;
    }
    if (log.status === 'error') errorCount += 1;
    if (log.status === 'safety_intercept') safetyIntercepts += 1;
    if (log.endpoint === 'stt') sttCalls += 1;
    if (log.endpoint === 'tts') {
      ttsCalls += 1;
      ttsChars += log.audioUnits || 0;
    }

    if (!byAgent[log.agent]) {
      byAgent[log.agent] = {requests: 0, tokens: 0, avgLatencyMs: 0, _latSum: 0};
    }
    byAgent[log.agent].requests += 1;
    byAgent[log.agent].tokens += log.totalTokens;
    byAgent[log.agent]._latSum += log.latencyMs;

    const mKey = log.model || 'unknown';
    if (!byModel[mKey]) byModel[mKey] = {requests: 0, tokens: 0, costUsd: 0};
    byModel[mKey].requests += 1;
    byModel[mKey].tokens += log.totalTokens;
    byModel[mKey].costUsd += log.estimatedCostUsd;

    const dayKey = log.timestamp.slice(0, 10);
    if (dailyMap[dayKey]) {
      dailyMap[dayKey].tokens += log.totalTokens;
      dailyMap[dayKey].requests += 1;
    }
  }

  const formattedAgents = Object.entries(byAgent).map(([agent, stat]) => ({
    agent,
    requests: stat.requests,
    tokens: stat.tokens,
    avgLatencyMs: stat.requests ? Math.round(stat._latSum / stat.requests) : 0,
  }));

  const formattedModels = Object.entries(byModel).map(([model, stat]) => ({
    model,
    requests: stat.requests,
    tokens: stat.tokens,
    costUsd: Number(stat.costUsd.toFixed(6)),
  }));

  return {
    totals: {
      totalRequests,
      totalPromptTokens,
      totalCompletionTokens,
      totalTokens,
      totalCostUsd: Number(totalCostUsd.toFixed(6)),
      avgLatencyMs: latencyCount ? Math.round(totalLatency / latencyCount) : 0,
      errorCount,
      safetyIntercepts,
      sttCalls,
      ttsCalls,
      ttsChars,
    },
    byAgent: formattedAgents.sort((a, b) => b.tokens - a.tokens),
    byModel: formattedModels.sort((a, b) => b.tokens - a.tokens),
    daily: Object.values(dailyMap),
    recent: logs.slice(0, 60),
  };
}

export function clearUsageLogs() {
  memoryLogs = [];
  persistLogs([]);
}
