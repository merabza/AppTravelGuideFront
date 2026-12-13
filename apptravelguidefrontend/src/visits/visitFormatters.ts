//visitFormatters.ts

// დღევანდელი თარიღი yyyy-MM-dd ფორმით, ადგილობრივი დროით (<input type="date">-ის მნიშვნელობა)
export function todayIso(now: Date = new Date()): string {
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

// ვიზიტის თარიღი დღის სიზუსტით ინახება: „2026-03-05T00:00:00“ → „2026-03-05“
export function formatVisitDate(visitDate: string): string {
    return visitDate.substring(0, 10);
}
