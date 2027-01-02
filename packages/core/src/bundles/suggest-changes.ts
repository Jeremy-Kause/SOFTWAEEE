// Hitung total tiap perubahan dari katalog, lalu jadikan saran budget (SPEC.md bagian 2). Tidak menyimpan apa pun.
import { listCities } from "../catalog/cities";
import { toWib } from "../catalog/wib";
import { demoNow } from "../clock";
import { budgetSuggestions, type PricedChange } from "./budget-suggestions";
import { findBundle } from "./find-bundle";
import { tripChanges } from "./trip-changes";
import type { BundleSearch } from "./trip-legs";

export async function suggestChanges(search: BundleSearch, cheapestTotal: number, budget: number): Promise<string[]> {
    const today = toWib(demoNow()).slice(0, 10);
    const names = new Map((await listCities()).map(({ id, name }) => [id, name]));
    const priced = await Promise.all(
        tripChanges(search, today, names).map(async ({ kind, label, search: changed }): Promise<PricedChange[]> => {
            const result = await findBundle(changed);
            return result.ok ? [{ kind, label, total: result.bundle.total }] : [];
        }),
    );

    return budgetSuggestions(priced.flat(), cheapestTotal, budget);
}
