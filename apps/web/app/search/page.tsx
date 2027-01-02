// Alihkan /search ke katalog yang cocok: kereta, atau moda yang tersedia untuk kota di ?to=.
import { redirect } from "next/navigation";
import { kindForCity } from "@/lib/catalog-kinds";
import { isCity } from "@/lib/stations";

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const { to } = await searchParams;
  const city = typeof to === "string" && isCity(to) ? to : null;
  redirect(city ? `/search/${kindForCity(city)}?to=${city}` : "/search/trains");
}
