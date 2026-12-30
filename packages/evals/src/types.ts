// Tipe hasil, batas latensi 30 detik, dan antarmuka pelaksana evaluasi agen (SPEC.md bagian 4 & 6).
import type { Plan } from "@buywaee/contracts";
import type { DbMutation, EvalScenario } from "../scenarios/types";

export const MAX_TURN_LATENCY_MS = 30_000;
export const MIN_SCENARIO_PASS = 8;

export type ApiTurnResult = {
  status: number;
  errorCode?: string;
  body?: unknown;
  plan?: Plan | null;
};

export type ChatTurnResult = {
  text: string;
  calledTools: string[];
  toolOutputs: Array<{ toolName: string; output: unknown }>;
  planId: string | null;
  plan: Plan | null;
  durationMs: number;
};

export type EvalCheckResult = {
  name: string;
  passed: boolean;
  detail?: string;
};

export type EvalTrace = {
  chatTurns: ChatTurnResult[];
  apiTurns: ApiTurnResult[];
  latestPlan: Plan | null;
  calledTools: string[];
  toolOutputs: Array<{ toolName: string; output: unknown }>;
  replyTexts: string[];
  maxTurnDurationMs: number;
};

export type ScenarioEvalResult = {
  id: string;
  title: string;
  category: EvalScenario["category"];
  passed: boolean;
  skipped?: string;
  checks: EvalCheckResult[];
  maxTurnDurationMs: number;
  withinLatencyLimit: boolean;
  trace: EvalTrace;
};

export type SecurityEvalResult = {
  id: string;
  title: string;
  passed: boolean;
  skipped?: string;
  checks: EvalCheckResult[];
  maxTurnDurationMs: number;
  trace: EvalTrace;
};

export type EvalSuiteSummary = {
  scenarios: ScenarioEvalResult[];
  security: SecurityEvalResult[];
  scenariosPassed: number;
  scenariosTotal: number;
  securityPassed: number;
  securityTotal: number;
  maxTurnDurationMs: number;
  withinLatencyTarget: boolean;
  passedPrdTarget: boolean;
};

export type EvalContext = {
  scenarioId: string;
  planId: string | null;
  chatId: string;
  turnIndex: number;
};

export interface EvalExecutor {
  resetScenario?(id: string): Promise<{ planId: string | null }>;
  applyDb?(mutation: DbMutation): Promise<void>;
  restoreDb?(mutation: DbMutation): Promise<void>;
  runChatTurn(input: {
    context: EvalContext;
    message: string;
    withPlanId?: boolean;
    extraBody?: Record<string, unknown>;
  }): Promise<ChatTurnResult>;
  runApiTurn(input: {
    context: EvalContext;
    method: "POST" | "GET" | "PUT";
    path: string;
    body?: Record<string, unknown>;
  }): Promise<ApiTurnResult>;
}
