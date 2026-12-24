// Tool pencarian tempat wisata.
import { toolInputSchemas } from "@buywaee/contracts";
import { searchAttractions } from "@buywaee/core";
import { tool } from "ai";
import { MAX_CANDIDATES, toToolResult } from "./tool-result";

export const searchAttractionsTool = tool({
  description: "Cari tempat wisata yang buka pada satu tanggal. Mengembalikan paling banyak 5 pilihan termurah.",
  inputSchema: toolInputSchemas.search_attractions,
  execute: (input) => toToolResult(async () => (await searchAttractions(input)).slice(0, MAX_CANDIDATES)),
});
