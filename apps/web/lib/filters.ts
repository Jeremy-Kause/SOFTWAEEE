// Filter hasil pencarian yang pilihannya diambil dari hasilnya sendiri, dipakai transportasi dan hotel.
export interface Filter<Item> {
  label: string;
  valuesOf: (item: Item) => string[];
  order?: string[]; // bawaan menurut abjad
  needsAll?: boolean; // semua yang dipilih harus ada, bukan salah satunya
}

export interface FilterGroup {
  label: string;
  options: string[];
}

// Hanya pilihan yang membedakan hasilnya: ada di sebagian, tidak di semuanya
export function filterGroups<Item>(filters: Filter<Item>[], items: Item[]): FilterGroup[] {
  return filters.flatMap(({ label, valuesOf, order }) => {
    const options = [...new Set(items.flatMap(valuesOf))]
      .filter((value) => items.some((item) => !valuesOf(item).includes(value)))
      .sort((a, b) => (order ? order.indexOf(a) - order.indexOf(b) : a.localeCompare(b)));
    return options.length ? [{ label, options }] : [];
  });
}

// Pilihan yang tidak ada lagi di hasil terbaru diabaikan
export function applyFilters<Item>(filters: Filter<Item>[], items: Item[], selected: string[]): Item[] {
  return filters.reduce((left, { valuesOf, needsAll }) => {
    const wanted = selected.filter((value) => items.some((item) => valuesOf(item).includes(value)));
    if (!wanted.length) return left;
    return left.filter((item) => {
      const has = (value: string) => valuesOf(item).includes(value);
      return needsAll ? wanted.every(has) : wanted.some(has);
    });
  }, items);
}
