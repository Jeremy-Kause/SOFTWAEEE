// CLI evaluasi agen: npm run eval -w @buywaee/evals -- [--ids=P1,G1] [--allow-db-mutation] [--base-url=https://...]
import { db } from "@buywaee/db";
import { allScenarios, securityCases } from "../scenarios";
import { createHttpExecutor, createLocalExecutor } from "./live-executor";
import { formatEvalSummary, runEvalSuite } from "./runner";

const args = process.argv.slice(2);
const flagValue = (name: string) => args.find((arg) => arg.startsWith(`${name}=`))?.slice(name.length + 1);
const hasFlag = (name: string) => args.includes(name);

const filterIds = flagValue("--ids")?.split(",").map((s) => s.trim()).filter(Boolean);
const baseUrl = flagValue("--base-url");
const cookie = flagValue("--cookie") ?? "";
const allowDbMutation = hasFlag("--allow-db-mutation");
const asJson = hasFlag("--json");

const scenarios = filterIds ? allScenarios.filter((s) => filterIds.includes(s.id)) : allScenarios;
const security = filterIds ? securityCases.filter((s) => filterIds.includes(s.id)) : securityCases;

const executor = baseUrl
  ? createHttpExecutor({ baseUrl, cookie })
  : await createLocalExecutor({ allowDbMutation });

const summary = await runEvalSuite({ scenarios, securityCases: security, executor });

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(formatEvalSummary(summary));
}

await db.$disconnect();
process.exit(summary.passedPrdTarget ? 0 : 1);
