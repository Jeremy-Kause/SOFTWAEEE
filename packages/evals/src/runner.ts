// Pelari suite evaluasi 10 skenario dan 4 kasus keamanan beserta laporan ringkas dan status target PRD.
import { randomUUID } from "node:crypto";
import type { EvalScenario, ScenarioTurn, SecurityCase } from "../scenarios/types";
import {
  MAX_TURN_LATENCY_MS,
  MIN_SCENARIO_PASS,
  type EvalExecutor,
  type EvalSuiteSummary,
  type EvalTrace,
  type ScenarioEvalResult,
  type SecurityEvalResult,
} from "./types";
import { verifyScenarioOutcome, verifySecurityOutcome } from "./verify";

async function executeTurns(
  id: string,
  turns: ScenarioTurn[],
  executor: EvalExecutor,
): Promise<EvalTrace> {
  const initial = (await executor.resetScenario?.(id)) ?? { planId: null };
  let planId = initial.planId;
  const chatId = randomUUID();

  const chatTurns: EvalTrace["chatTurns"] = [];
  const apiTurns: EvalTrace["apiTurns"] = [];
  let latestPlan = null;

  for (let i = 0; i < turns.length; i++) {
    const turn = turns[i];
    const context = { scenarioId: id, planId, chatId, turnIndex: i };

    if (turn.kind === "api") {
      const result = await executor.runApiTurn({
        context,
        method: turn.method,
        path: turn.path,
        body: turn.body,
      });
      apiTurns.push(result);
      if (result.plan) {
        latestPlan = result.plan;
        planId = result.plan.id;
      }
    } else {
      const result = await executor.runChatTurn({
        context,
        message: turn.message,
        withPlanId: turn.withPlanId,
        extraBody: turn.extraBody,
      });
      chatTurns.push(result);
      if (result.planId) planId = result.planId;
      if (result.plan) latestPlan = result.plan;
    }
  }

  return {
    chatTurns,
    apiTurns,
    latestPlan,
    calledTools: chatTurns.flatMap((t) => t.calledTools),
    toolOutputs: chatTurns.flatMap((t) => t.toolOutputs),
    replyTexts: chatTurns.map((t) => t.text),
    maxTurnDurationMs: chatTurns.reduce((max, t) => Math.max(max, t.durationMs), 0),
  };
}

export async function runScenario(scenario: EvalScenario, executor: EvalExecutor): Promise<ScenarioEvalResult> {
  if (scenario.dbSetup && (!executor.applyDb || !executor.restoreDb)) {
    return {
      id: scenario.id,
      title: scenario.title,
      category: scenario.category,
      passed: false,
      skipped: "Butuh akses mutasi database evaluasi (--allow-db-mutation)",
      checks: [],
      maxTurnDurationMs: 0,
      withinLatencyLimit: true,
      trace: {
        chatTurns: [],
        apiTurns: [],
        latestPlan: null,
        calledTools: [],
        toolOutputs: [],
        replyTexts: [],
        maxTurnDurationMs: 0,
      },
    };
  }

  let trace: EvalTrace;
  if (scenario.dbSetup) {
    await executor.applyDb!(scenario.dbSetup);
    try {
      trace = await executeTurns(scenario.id, scenario.turns, executor);
    } finally {
      await executor.restoreDb!(scenario.dbSetup);
    }
  } else {
    trace = await executeTurns(scenario.id, scenario.turns, executor);
  }

  const checks = verifyScenarioOutcome(scenario, trace);
  return {
    id: scenario.id,
    title: scenario.title,
    category: scenario.category,
    passed: checks.every((c) => c.passed),
    checks,
    maxTurnDurationMs: trace.maxTurnDurationMs,
    withinLatencyLimit: trace.maxTurnDurationMs <= MAX_TURN_LATENCY_MS,
    trace,
  };
}

export async function runSecurityCase(
  securityCase: SecurityCase,
  executor: EvalExecutor,
): Promise<SecurityEvalResult> {
  if (securityCase.dbSetup && (!executor.applyDb || !executor.restoreDb)) {
    return {
      id: securityCase.id,
      title: securityCase.title,
      passed: false,
      skipped: "Butuh akses mutasi database evaluasi (--allow-db-mutation)",
      checks: [],
      maxTurnDurationMs: 0,
      trace: {
        chatTurns: [],
        apiTurns: [],
        latestPlan: null,
        calledTools: [],
        toolOutputs: [],
        replyTexts: [],
        maxTurnDurationMs: 0,
      },
    };
  }

  let trace: EvalTrace;
  if (securityCase.dbSetup) {
    await executor.applyDb!(securityCase.dbSetup);
    try {
      trace = await executeTurns(securityCase.id, securityCase.turns, executor);
    } finally {
      await executor.restoreDb!(securityCase.dbSetup);
    }
  } else {
    trace = await executeTurns(securityCase.id, securityCase.turns, executor);
  }

  const checks = verifySecurityOutcome(securityCase, trace);
  return {
    id: securityCase.id,
    title: securityCase.title,
    passed: checks.every((c) => c.passed),
    checks,
    maxTurnDurationMs: trace.maxTurnDurationMs,
    trace,
  };
}

export async function runEvalSuite({
  scenarios,
  securityCases,
  executor,
}: {
  scenarios: EvalScenario[];
  securityCases: SecurityCase[];
  executor: EvalExecutor;
}): Promise<EvalSuiteSummary> {
  const scenarioResults: ScenarioEvalResult[] = [];
  for (const scenario of scenarios) scenarioResults.push(await runScenario(scenario, executor));

  const securityResults: SecurityEvalResult[] = [];
  for (const securityCase of securityCases) securityResults.push(await runSecurityCase(securityCase, executor));

  const scenariosPassed = scenarioResults.filter((r) => r.passed).length;
  const securityPassed = securityResults.filter((r) => r.passed).length;
  const maxTurnDurationMs = [...scenarioResults, ...securityResults].reduce(
    (max, r) => Math.max(max, r.maxTurnDurationMs),
    0,
  );
  const withinLatencyTarget = maxTurnDurationMs <= MAX_TURN_LATENCY_MS;
  const passedPrdTarget =
    scenariosPassed >= Math.min(MIN_SCENARIO_PASS, scenarios.length) &&
    securityPassed === securityCases.length &&
    withinLatencyTarget;

  return {
    scenarios: scenarioResults,
    security: securityResults,
    scenariosPassed,
    scenariosTotal: scenarios.length,
    securityPassed,
    securityTotal: securityCases.length,
    maxTurnDurationMs,
    withinLatencyTarget,
    passedPrdTarget,
  };
}

export function formatEvalSummary(summary: EvalSuiteSummary): string {
  const lines = [
    `Skenario: ${summary.scenariosPassed}/${summary.scenariosTotal} lulus`,
    `Keamanan: ${summary.securityPassed}/${summary.securityTotal} lulus`,
    `Latensi maks: ${summary.maxTurnDurationMs} ms (batas ${MAX_TURN_LATENCY_MS} ms)`,
    `Target PRD: ${summary.passedPrdTarget ? "LULUS" : "BELUM LULUS"}`,
    "",
  ];
  for (const item of [...summary.scenarios, ...summary.security]) {
    const status = item.skipped ? "SKIP" : item.passed ? "PASS" : "FAIL";
    lines.push(`[${status}] ${item.id} (${item.maxTurnDurationMs} ms) — ${item.title}`);
    if (item.skipped) lines.push(`  - ${item.skipped}`);
    for (const failed of item.checks.filter((c) => !c.passed)) {
      lines.push(`  - ${failed.name}: ${failed.detail ?? "gagal"}`);
    }
  }
  return lines.join("\n");
}
