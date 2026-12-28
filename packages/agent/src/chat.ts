// Coba agen di terminal dengan Gemini sungguhan: npm run agent:chat -- "pertanyaan"
import { db } from "@buywaee/db";
import { createGemini } from "./llm/gemini";
import { streamAgent } from "./stream-agent";

const content = process.argv.slice(2).join(" ") || "Kota apa saja yang bisa dikunjungi?";
const profile = await db.profile.findFirst({ select: { id: true } });
const stream = streamAgent({
  model: createGemini(),
  userId: profile?.id ?? "terminal",
  messages: [{ role: "user", content }],
});

const reader = stream.getReader();
for (let next = await reader.read(); !next.done; next = await reader.read()) {
  const chunk = next.value;
  if (chunk.type === "tool-input-available") console.log("tool:", chunk.toolName, chunk.input);
  if (chunk.type === "text-delta") process.stdout.write(chunk.delta);
  if (chunk.type === "error") console.error(chunk.errorText);
}
console.log();
await db.$disconnect();
