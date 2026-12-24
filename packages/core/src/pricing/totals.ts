// Total rencana dan selisih biaya perbaikan (Docs/ERD.md, plans dan aturan 5).
const NOT_COUNTED = ["REPLACED", "CANCELED"];

export function planTotal(items: { price: number; status: string }[]): number {
    return items
        .filter((item) => !NOT_COUNTED.includes(item.status))
        .reduce((sum, item) => sum + item.price, 0);
}

export function priceDiff(changes: { oldPrice: number; newPrice: number; fee: number }[]): number {
    return changes.reduce((sum, change) => sum + change.newPrice - change.oldPrice + change.fee, 0);
}