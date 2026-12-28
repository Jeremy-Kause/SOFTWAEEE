// Tool daftar kota beserta ID-nya.
import { toolInputSchemas } from "@buywaee/contracts";
import { listCities } from "@buywaee/core";
import { tool } from "ai";
import { toToolResult } from "./tool-result";

export const listCitiesTool = tool({
  description: "Daftar kota yang dilayani beserta ID-nya. Pakai untuk mengubah nama kota dari pengguna menjadi ID.",
  inputSchema: toolInputSchemas.list_cities,
  execute: () => toToolResult(listCities),
});
