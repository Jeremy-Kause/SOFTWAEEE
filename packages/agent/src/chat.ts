import { generateText, isStepCount } from "ai";
import { createGemini } from "./llm/gemini";
import { currentTimeTool } from "./tools/current-time";

const result = await generateText({
  model: createGemini(),
  tools: { get_current_time: currentTimeTool },
  stopWhen: isStepCount(15), // batas langkah per giliran (SPEC.md)
  prompt: process.argv.slice(2).join(" ") || "Jam berapa sekarang?",
});

for (const step of result.steps) {
  for (const call of step.toolCalls) console.log("tool:", call.toolName, call.input);
}
console.log(result.text);
