// Hitung jumlah kamar dari jumlah orang dan kapasitas kamar.
export function countRooms(people: number, capacity: number): number {
    return Math.ceil(people / capacity);
}