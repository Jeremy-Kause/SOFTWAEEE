// Urutan hasil pencarian.
interface SortSelectProps<Sort extends string> {
  value: Sort;
  options: Record<Sort, string>;
  onChange: (value: Sort) => void;
}

export function SortSelect<Sort extends string>({ value, options, onChange }: SortSelectProps<Sort>) {
  return (
    <label className="flex items-center gap-2 text-[0.9375rem] text-muted-foreground">
      Urutkan
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as Sort)}
        className="min-h-11 cursor-pointer rounded-lg border bg-card px-3 font-medium text-foreground"
      >
        {(Object.entries(options) as [Sort, string][]).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
