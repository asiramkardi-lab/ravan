import {AIMessage, BaseMessage, HumanMessage, SystemMessage} from '@langchain/core/messages';
import {Annotation, END, MemorySaver, START, StateGraph, messagesStateReducer} from '@langchain/langgraph';
import {ChatOpenAI} from '@langchain/openai';
import {
  getRuntimeConfig,
  resolveLlmCredentials,
  type AgentId,
} from '../configStore.ts';
import {estimateTokens, recordUsage} from '../usageLogger.ts';
import {containsCrisisSignal} from './skills.ts';

export interface CompanionGraphInput {
  threadId: string;
  message: string;
  mode: string;
  persona: string;
  moodMemory: string;
  history?: Array<{role: 'user' | 'assistant'; text: string}>;
}

export interface CompanionGraphOutput {
  reply: string;
  safetyAlert: boolean;
  agent: string;
  routingReason: string;
  skillsUsed: string[];
  suggestedBreathId: string | null;
  usage: {
    provider: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    estimated: boolean;
    latencyMs: number;
    estimatedCostUsd: number;
  };
}

const PERSONA_NOTES: Record<string, string> = {
  'kind-friend': 'لحن: دوست صمیمی، همدل، گرم و بی‌قضاوت.',
  'calm-counselor': 'لحن: مشاور آرام و ساختارمند با نگاه مبتنی بر پذیرش و CBT.',
  'wise-elder': 'لحن: پیر دانا و صبور ایرانی، کوتاه، پرمعنا و دلگرم‌کننده.',
};

const MODE_NOTES: Record<string, string> = {
  default: 'حالت عادی: پاسخی گرم و مفید در ۲ تا ۴ جمله بده.',
  'night-3am': 'حالت ساعت ۳ صبح: بسیار کوتاه، آرام، کم‌انرژی (حداکثر ۲ جمله).',
  'just-listen': 'حالت فقط گوش بده: هیچ سؤال، تحلیل یا پیشنهادی نده. فقط احساس کاربر را با ۲ جمله کوتاه تأیید کن.',
  'anger-vent': 'حالت تخلیه خشم: قضاوت یا نصیحت نکن؛ خشم را بشنو و در انتها فقط در یک جمله یک تنفس ۹۰ ثانیه‌ای پیشنهاد بده.',
  'hard-decision': 'حالت تصمیم سخت: به جای تصمیم گرفتن، فقط ۳ سؤال کوچک و روشن‌گر بپرس.',
  'after-fight': 'حالت بعد از دعوا: آرامش بده و در ۲ بخش کوتاه بنویس چه چیزی خارج از کنترل و چه چیزی در کنترل کاربر است.',
};

const GraphState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: messagesStateReducer,
    default: () => [],
  }),
  userInput: Annotation<string>,
  mode: Annotation<string>,
  persona: Annotation<string>,
  moodMemory: Annotation<string>,
  safetyTriggered: Annotation<boolean>,
  selectedAgent: Annotation<AgentId | 'safety_guard'>,
  routingReason: Annotation<string>,
  skillsUsed: Annotation<string[]>,
  suggestedBreathId: Annotation<string | null>,
  responseText: Annotation<string>,
  promptTokens: Annotation<number>,
  completionTokens: Annotation<number>,
  totalTokens: Annotation<number>,
  estimated: Annotation<boolean>,
  modelUsed: Annotation<string>,
  providerUsed: Annotation<string>,
});

type NafasState = typeof GraphState.State;

// Persistent thread memory checkpointer for LangGraph
const threadCheckpointer = new MemorySaver();

export function createChatModel(temperatureOverride?: number) {
  const creds = resolveLlmCredentials();
  const cfg = getRuntimeConfig();

  if (!creds.configured) {
    throw new Error('LLM_API_KEY_MISSING');
  }

  return new ChatOpenAI({
    model: creds.model,
    apiKey: creds.apiKey,
    temperature: temperatureOverride ?? cfg.llm.temperature,
    maxTokens: cfg.llm.maxTokens,
    configuration: {
      baseURL: creds.baseURL,
    },
    timeout: 45_000,
    maxRetries: 1,
  });
}

function extractUsage(
  msg: AIMessage,
  promptText: string,
  replyText: string
): {promptTokens: number; completionTokens: number; totalTokens: number; estimated: boolean} {
  const metaUsage = msg.usage_metadata;
  if (metaUsage && (metaUsage.input_tokens > 0 || metaUsage.output_tokens > 0)) {
    const promptTokens = metaUsage.input_tokens || 0;
    const completionTokens = metaUsage.output_tokens || 0;
    return {
      promptTokens,
      completionTokens,
      totalTokens: metaUsage.total_tokens || promptTokens + completionTokens,
      estimated: false,
    };
  }
  const respUsage = (msg.response_metadata as {tokenUsage?: {promptTokens?: number; completionTokens?: number; totalTokens?: number}} | undefined)?.tokenUsage;
  if (respUsage && ((respUsage.promptTokens ?? 0) > 0 || (respUsage.completionTokens ?? 0) > 0)) {
    const promptTokens = respUsage.promptTokens ?? 0;
    const completionTokens = respUsage.completionTokens ?? 0;
    return {
      promptTokens,
      completionTokens,
      totalTokens: respUsage.totalTokens ?? promptTokens + completionTokens,
      estimated: false,
    };
  }
  const p = estimateTokens(promptText);
  const c = estimateTokens(replyText);
  return {promptTokens: p, completionTokens: c, totalTokens: p + c, estimated: true};
}

function isSkillEnabled(skillId: string): boolean {
  const cfg = getRuntimeConfig();
  return cfg.skills.some((s) => s.id === skillId && s.enabled);
}

function pickBreathSuggestion(text: string, mode: string): string | null {
  if (!isSkillEnabled('breathing_suggester')) return null;
  if (mode === 'night-3am' || /بی.?خواب|خوابم نمی/.test(text)) return 'sleep-soft';
  if (mode === 'anger-vent' || /عصبانی|خشم|فشار|اضطراب|تپش/.test(text)) return '4-7-8';
  if (/کنکور|امتحان|تمرکز|مطالعه/.test(text)) return 'box-konkoor';
  if (/مترو|ترافیک|صف/.test(text)) return 'commute-open';
  return null;
}

// Node 1: Safety Guardrail
async function safetyGuardNode(state: NafasState): Promise<Partial<NafasState>> {
  if (!isSkillEnabled('safety_crisis_guard')) {
    return {safetyTriggered: false};
  }
  if (containsCrisisSignal(state.userInput)) {
    return {
      safetyTriggered: true,
      selectedAgent: 'safety_guard',
      routingReason: 'تشخیص سیگنال بحران توسط لایه ایمنی',
      skillsUsed: ['safety_crisis_guard'],
      responseText:
        'می‌شنوم که الان لحظه بسیار سنگینی را می‌گذرانی و از این‌که آن را گفتی سپاسگزارم. در این لحظه، یک همراه انسانی متخصص می‌تواند بهتر از هوش مصنوعی کنارت باشد. تنها نیستی—لطفاً همین حالا با صدای مشاور بهزیستی (۱۴۸۰) یا اورژانس اجتماعی (۱۲۳) تماس بگیر.',
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      estimated: false,
      modelUsed: 'safety-guard-local',
      providerUsed: 'local-guardrail',
    };
  }
  return {safetyTriggered: false};
}

// Node 2: Supervisor / Intent Router Agent
async function supervisorRouterNode(state: NafasState): Promise<Partial<NafasState>> {
  const cfg = getRuntimeConfig();
  const txt = state.userInput.toLowerCase();

  let target: AgentId = 'companion';
  let reason = 'گفتگوی عمومی و همراهی همدلانه';

  if (
    cfg.agents.taarof_coach.enabled &&
    /تعارف|رودربایستی|عمه|خاله|مادرشوهر|قرض|اضافه.?کاری|نه گفتن|نه بگم|مهمونی|مهمانی/.test(txt)
  ) {
    target = 'taarof_coach';
    reason = 'تشخیص موقعیت تعارف یا مرزهای اجتماعی/خانوادگی ایرانی';
  } else if (
    cfg.agents.hafez_guide.enabled &&
    /حافظ|فال|غزل|بیت|سعدی|مولانا|شکرگزاری|معنویت/.test(txt)
  ) {
    target = 'hafez_guide';
    reason = 'تشخیص درخواست تأمل فرهنگی و ادبی';
  } else if (
    cfg.agents.cbt_coach.enabled &&
    (state.mode === 'hard-decision' ||
      state.mode === 'after-fight' ||
      /تصمیم|دوراهی|کنکور|دعوا|فکر منفی|همیشه خراب|بی‌ارزش|فاجعه|بازنگری/.test(txt))
  ) {
    target = 'cbt_coach';
    reason = 'تشخیص نیاز به ساختاردهی شناختی (CBT) یا تصمیم‌گیری';
  } else if (!cfg.agents.companion.enabled) {
    const firstEnabled = (Object.keys(cfg.agents) as AgentId[]).find(
      (id) => cfg.agents[id].enabled
    );
    target = firstEnabled || 'companion';
    reason = 'انتخاب اولین ایجنت فعال در پنل مدیریت';
  }

  return {
    selectedAgent: target,
    routingReason: reason,
  };
}

// Shared runner for specialized LangGraph agent nodes
async function runAgentNode(agentId: AgentId, state: NafasState): Promise<Partial<NafasState>> {
  const cfg = getRuntimeConfig();
  const agentCfg = cfg.agents[agentId];
  const creds = resolveLlmCredentials();
  const model = createChatModel(agentCfg.temperature);

  const skillsUsed: string[] = [];
  const contextBlocks: string[] = [];

  if (isSkillEnabled('mood_memory_recall') && state.moodMemory.trim()) {
    skillsUsed.push('mood_memory_recall');
    contextBlocks.push(
      `حافظه ثبت‌های حال اخیر کاربر (در صورت ارتباط طبیعی و لطیف اشاره کن):\n${state.moodMemory}`
    );
  }

  const breathSuggestion = pickBreathSuggestion(state.userInput, state.mode);
  if (breathSuggestion) {
    skillsUsed.push('breathing_suggester');
  }

  if (agentId === 'cbt_coach' && isSkillEnabled('cbt_distortion_tagger')) {
    skillsUsed.push('cbt_distortion_tagger');
    contextBlocks.push(
      'مهارت فعال: در صورت دیدن خطای شناختی (مثل فاجعه‌سازی، ذهن‌خوانی یا همه‌یاهیچ) خیلی کوتاه و ساده به آن اشاره کن و یک قدم قابل کنترل پیشنهاد بده.'
    );
  } else if (agentId === 'taarof_coach' && isSkillEnabled('taarof_script_builder')) {
    skillsUsed.push('taarof_script_builder');
    contextBlocks.push(
      'مهارت فعال: در پایان پاسخ، ۱ تا ۲ جمله آماده و محترمانه ایرانی برای بیان مرز یا نه گفتن پیشنهاد بده.'
    );
  } else if (agentId === 'hafez_guide' && isSkillEnabled('hafez_psych_reflection')) {
    skillsUsed.push('hafez_psych_reflection');
    contextBlocks.push(
      'مهارت فعال: یک تفسیر روان‌شناختی زمینی (نه پیش‌گویی) و یک سؤال تأمل کوچک ارائه بده.'
    );
  }

  const personaLine = PERSONA_NOTES[state.persona] || PERSONA_NOTES['kind-friend'];
  const modeLine = MODE_NOTES[state.mode] || MODE_NOTES.default;

  const fullSystemPrompt = [
    agentCfg.systemPrompt,
    personaLine,
    modeLine,
    ...contextBlocks,
    'قوانین خروجی: فقط به فارسی روان، بدون مارک‌داون سنگین (بدون # یا ** زیاد) و کوتاه و خوانا بنویس.',
  ].join('\n\n');

  const priorMsgs = state.messages.slice(-8);
  const lcMessages: BaseMessage[] = [
    new SystemMessage(fullSystemPrompt),
    ...priorMsgs,
  ];
  // Ensure latest human input is at the tail if reducer didn't already include it
  const lastMsg = priorMsgs[priorMsgs.length - 1];
  if (!lastMsg || lastMsg.getType() !== 'human' || String(lastMsg.content) !== state.userInput) {
    lcMessages.push(new HumanMessage(state.userInput));
  }

  const aiReply = await model.invoke(lcMessages);
  const replyText =
    typeof aiReply.content === 'string'
      ? aiReply.content.trim()
      : Array.isArray(aiReply.content)
        ? aiReply.content
            .map((part) => (typeof part === 'string' ? part : 'text' in part ? String(part.text) : ''))
            .join('')
            .trim()
        : '';

  const finalReply = replyText || 'شنیدم. هر وقت خواستی کمی بیشتر برایم بگو.';
  const promptText = `${fullSystemPrompt}\n${state.userInput}`;
  const usage = extractUsage(aiReply, promptText, finalReply);

  return {
    messages: [new AIMessage(finalReply)],
    responseText: finalReply,
    skillsUsed,
    suggestedBreathId: breathSuggestion,
    promptTokens: usage.promptTokens,
    completionTokens: usage.completionTokens,
    totalTokens: usage.totalTokens,
    estimated: usage.estimated,
    modelUsed: creds.model,
    providerUsed: creds.providerName,
  };
}

// Compile LangGraph StateGraph
const builder = new StateGraph(GraphState)
  .addNode('safety_guard', safetyGuardNode)
  .addNode('supervisor_router', supervisorRouterNode)
  .addNode('companion', (state) => runAgentNode('companion', state))
  .addNode('cbt_coach', (state) => runAgentNode('cbt_coach', state))
  .addNode('taarof_coach', (state) => runAgentNode('taarof_coach', state))
  .addNode('hafez_guide', (state) => runAgentNode('hafez_guide', state))
  .addEdge(START, 'safety_guard')
  .addConditionalEdges('safety_guard', (state) =>
    state.safetyTriggered ? 'end' : 'route',
    {
      end: END,
      route: 'supervisor_router',
    }
  )
  .addConditionalEdges(
    'supervisor_router',
    (state) => state.selectedAgent as AgentId,
    {
      companion: 'companion',
      cbt_coach: 'cbt_coach',
      taarof_coach: 'taarof_coach',
      hafez_guide: 'hafez_guide',
    }
  )
  .addEdge('companion', END)
  .addEdge('cbt_coach', END)
  .addEdge('taarof_coach', END)
  .addEdge('hafez_guide', END);

export const nafasGraph = builder.compile({checkpointer: threadCheckpointer});

function calcCost(promptTokens: number, completionTokens: number): number {
  const cfg = getRuntimeConfig();
  return (
    (promptTokens / 1000) * cfg.llm.costPer1kInputUsd +
    (completionTokens / 1000) * cfg.llm.costPer1kOutputUsd
  );
}

export async function runCompanionGraph(
  input: CompanionGraphInput
): Promise<CompanionGraphOutput> {
  const startedAt = Date.now();
  const threadId = input.threadId || 'default-thread';

  // Seed short history only if thread checkpointer is fresh
  const priorHumanMessages: BaseMessage[] = [];
  if (Array.isArray(input.history) && input.history.length > 0) {
    const existing = await nafasGraph.getState({configurable: {thread_id: threadId}});
    const hasPrior = Array.isArray(existing.values?.messages) && existing.values.messages.length > 0;
    if (!hasPrior) {
      for (const h of input.history.slice(-6)) {
        if (h.role === 'assistant') priorHumanMessages.push(new AIMessage(h.text));
        else priorHumanMessages.push(new HumanMessage(h.text));
      }
    }
  }
  priorHumanMessages.push(new HumanMessage(input.message));

  const finalState = await nafasGraph.invoke(
    {
      messages: priorHumanMessages,
      userInput: input.message,
      mode: input.mode || 'default',
      persona: input.persona || 'kind-friend',
      moodMemory: input.moodMemory || '',
      safetyTriggered: false,
      selectedAgent: 'companion',
      routingReason: '',
      skillsUsed: [],
      suggestedBreathId: null,
      responseText: '',
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      estimated: false,
      modelUsed: '',
      providerUsed: '',
    },
    {configurable: {thread_id: threadId}}
  );

  const latencyMs = Date.now() - startedAt;
  const cost = calcCost(finalState.promptTokens, finalState.completionTokens);

  recordUsage({
    threadId,
    endpoint: 'companion',
    agent: finalState.selectedAgent,
    skillsUsed: finalState.skillsUsed,
    provider: finalState.providerUsed,
    model: finalState.modelUsed,
    promptTokens: finalState.promptTokens,
    completionTokens: finalState.completionTokens,
    totalTokens: finalState.totalTokens,
    estimated: finalState.estimated,
    latencyMs,
    estimatedCostUsd: cost,
    status: finalState.safetyTriggered ? 'safety_intercept' : 'ok',
  });

  return {
    reply: finalState.responseText,
    safetyAlert: finalState.safetyTriggered,
    agent: finalState.selectedAgent,
    routingReason: finalState.routingReason,
    skillsUsed: finalState.skillsUsed,
    suggestedBreathId: finalState.suggestedBreathId,
    usage: {
      provider: finalState.providerUsed,
      model: finalState.modelUsed,
      promptTokens: finalState.promptTokens,
      completionTokens: finalState.completionTokens,
      totalTokens: finalState.totalTokens,
      estimated: finalState.estimated,
      latencyMs,
      estimatedCostUsd: Number(cost.toFixed(6)),
    },
  };
}

/**
 * Helper to execute structured single-turn JSON tasks (Ta'arof, Hafez, CBT)
 * through LangChain ChatOpenAI with full usage logging.
 */
export async function runStructuredAgentTask<T>({
  endpoint,
  agentId,
  skillId,
  systemInstruction,
  userPrompt,
  threadId = 'structured',
}: {
  endpoint: 'companion' | 'taarof' | 'hafez' | 'cbt';
  agentId: AgentId;
  skillId: string;
  systemInstruction: string;
  userPrompt: string;
  threadId?: string;
}): Promise<{data: T; model: string; tokens: number; latencyMs: number}> {
  const startedAt = Date.now();
  const cfg = getRuntimeConfig();
  const agentCfg = cfg.agents[agentId];
  const creds = resolveLlmCredentials();
  const model = createChatModel(agentCfg.temperature);

  const system = `${agentCfg.systemPrompt}\n\n${systemInstruction}\nفقط یک شیء JSON معتبر بدون هیچ متن اضافه یا بلوک کد برگردان.`;
  const response = await model.invoke([
    new SystemMessage(system),
    new HumanMessage(userPrompt),
  ]);

  const rawText =
    typeof response.content === 'string'
      ? response.content
      : Array.isArray(response.content)
        ? response.content
            .map((part) => (typeof part === 'string' ? part : 'text' in part ? String(part.text) : ''))
            .join('')
        : '';

  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned) as T;
  const usage = extractUsage(response, `${system}\n${userPrompt}`, rawText);
  const latencyMs = Date.now() - startedAt;
  const cost = calcCost(usage.promptTokens, usage.completionTokens);

  recordUsage({
    threadId,
    endpoint,
    agent: agentId,
    skillsUsed: [skillId],
    provider: creds.providerName,
    model: creds.model,
    promptTokens: usage.promptTokens,
    completionTokens: usage.completionTokens,
    totalTokens: usage.totalTokens,
    estimated: usage.estimated,
    latencyMs,
    estimatedCostUsd: cost,
    status: 'ok',
  });

  return {
    data: parsed,
    model: creds.model,
    tokens: usage.totalTokens,
    latencyMs,
  };
}
