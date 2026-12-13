import { createGemini } from "./llm/gemini";
import { currentTimeTool, getCurrentTime } from "./tools/current-time";

const { ai, model } = createGemini();
const tools = [currentTimeTool];
const input = process.argv.slice(2).join(" ") || "Jam berapa sekarang?";

let interaction = await ai.interactions.create({ model, input, tools });

const results = [];
for (const step of interaction.steps ?? []) {
  if (step.type !== "function_call") continue;
  console.log("tool:", step.name, step.arguments);
  results.push({
    type: "function_result" as const,
    name: step.name,
    call_id: step.id,
    result: getCurrentTime(),
  });
}

if (results.length > 0) {
  interaction = await ai.interactions.create({
    model,
    tools,
    previous_interaction_id: interaction.id,
    input: results,
  });
}

console.log(interaction.output_text);
