// Tool pencarian transportasi.
import { toolInputSchemas } from "@buywaee/contracts";
import { searchTransports } from "@buywaee/core";
import { tool } from "ai";
import { MAX_CANDIDATES, toToolResult } from "./tool-result";

export const searchTransportsTool = tool({
  description:
    "Cari kereta, bus, dan pesawat langsung antara dua kota pada satu tanggal. Persempit dengan mode dan timeWindow kalau pengguna menyebutnya. Mengembalikan paling banyak 5 pilihan termurah yang kursinya cukup.",
  inputSchema: toolInputSchemas.search_transports,
  execute: (input) => toToolResult(async () => (await searchTransports(input)).slice(0, MAX_CANDIDATES)),
});
