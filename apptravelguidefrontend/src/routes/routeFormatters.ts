//routeFormatters.ts

import type { RoadTimeIntervalModel } from "../redux/types/routeTypes";

// გზის დრო CLI-ის ფორმით: „2სთ 40წთ“, „2სთ“, „40წთ“
export function formatRoadTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours === 0) return `${rest}წთ`;
    return rest === 0 ? `${hours}სთ` : `${hours}სთ ${rest}წთ`;
}

export function formatDistance(kilometers: number): string {
    return `${kilometers.toFixed(1)} კმ`;
}

// საათი:წუთი, ინტერვალების ამრჩევისთვის: 90 → „1:30“
export function formatClock(minutes: number): string {
    return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

// „0:30–1:00“; ბოლო ინტერვალს ზედა ზღვარი არ აქვს: „2:00-დან“
export function formatInterval(interval: RoadTimeIntervalModel): string {
    const from = formatClock(interval.minRoadTimeMinutes);
    return interval.maxRoadTimeMinutes === null ? `${from}-დან` : `${from}–${formatClock(interval.maxRoadTimeMinutes)}`;
}

// მხოლოდ http(s) მისამართი ხდება ბმული: მონაცემი ბაზიდან მოდის და javascript: მისამართი გვერდზე არ უნდა მოხვდეს
export function safeExternalUrl(url: string | null): string | null {
    return url !== null && /^https?:\/\//i.test(url) ? url : null;
}
