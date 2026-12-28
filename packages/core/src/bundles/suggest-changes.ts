// Hitung total tiap perubahan dari katalog, lalu jadikan saran budget (SPEC.md bagian 2). Tidak menyimpan apa pun.
import { toWib } from "../catalog/wib";
import { budgetSuggestions, type PricedChange } from "./budget-suggestions";
import { findBundle, type BundleSearch } from "./find-bundle";
import { tripChanges } from "./trip-changes";

export async function suggestChanges(search: BundleSearch, cheapestTotal: number, budget: number): Promise<string[]> {
    const today = toWib(new Date(process.env.DEMO_NOW || Date.now())).slice(0, 10);
    const priced = await Promise.all(
        tripChanges(search, today).map(async ({ kind, label, search: changed }): Promise<PricedChange[]> => {
            const result = await findBundle(changed);
            return result.ok ? [{ kind, label, total: result.bundle.total }] : [];
        }),
    );

    return budgetSuggestions(priced.flat(), cheapestTotal, budget);
}
