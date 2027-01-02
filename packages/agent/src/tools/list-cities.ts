// Tool daftar kota beserta ID-nya.
import { toolInputSchemas } from "@buywaee/contracts";
import { listCities } from "@buywaee/core";
import { tool } from "ai";
import { toToolResult } from "./tool-result";

export const listCitiesTool = tool({
  description:
    "Daftar kota yang dilayani beserta ID dan provinsinya. Pakai untuk mengubah nama kota, pulau, atau tujuan wisata dari pengguna menjadi ID.",
  inputSchema: toolInputSchemas.list_cities,
  // Koordinat dan kode hanya untuk peta di halaman
  execute: () =>
    toToolResult(async () => (await listCities()).map(({ id, name, province }) => ({ id, name, province }))),
});
