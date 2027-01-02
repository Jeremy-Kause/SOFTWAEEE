// Tool pencarian kamar hotel.
import { toolInputSchemas } from "@buywaee/contracts";
import { searchHotels } from "@buywaee/core";
import { tool } from "ai";
import { MAX_CANDIDATES, toToolResult } from "./tool-result";

export const searchHotelsTool = tool({
  description: "Cari kamar hotel yang tersedia di semua malam menginap. Mengembalikan paling banyak 5 pilihan termurah.",
  inputSchema: toolInputSchemas.search_hotels,
  // Deskripsi hanya untuk halaman: teks bebas dari hotel tidak perlu sampai ke model
  execute: (input) =>
    toToolResult(async () =>
      (await searchHotels(input)).slice(0, MAX_CANDIDATES).map(({ description: _description, ...room }) => room),
    ),
});
