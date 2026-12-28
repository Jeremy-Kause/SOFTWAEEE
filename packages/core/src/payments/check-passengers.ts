// Pastikan data penumpang sesuai jumlah orang dan usia anak yang dipakai menghitung harga.
import { AppError } from "../errors";

const ADULT_AGE = 18;

export function checkPassengers(passengers: { age: number }[], adults: number, childAges: number[]): void {
    const sorted = (ages: number[]) => [...ages].sort((a, b) => a - b).join();
    const children = passengers.map(({ age }) => age).filter((age) => age < ADULT_AGE);

    if (passengers.length !== adults + childAges.length || sorted(children) !== sorted(childAges)) {
        throw new AppError("VALIDATION_ERROR", "Jumlah penumpang atau usia anak berbeda dari rencana.");
    }
}
