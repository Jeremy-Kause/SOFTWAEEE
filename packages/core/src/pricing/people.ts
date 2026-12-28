// Hitung orang yang membayar dan mendapat kursi (Docs/ERD.md, aturan 1).
const PAYING_AGE = 3;

export function countPayingPeople(adults: number, childAges: number[]): number {
    return adults + childAges.filter((age) => age >= PAYING_AGE).length;
}