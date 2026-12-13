//visitNavigation.ts

import type { NavigateFunction } from "react-router-dom";

// ვიზიტის ფორმასა და ვიზიტების გვერდს მარშრუტების სიიდან გადაეცემა ადგილის სახელი (API მას ლოკაციის მიხედვით არ
// აბრუნებს) და სიის მისამართი ფილტრით, რომ „მარშრუტები“ იმავე სიას დაუბრუნდეს
export interface VisitNavigationState {
    caption?: string;
    routesUrl?: string;
}

export function readVisitNavigationState(state: unknown): VisitNavigationState {
    return (state as VisitNavigationState | null) ?? {};
}

// უკან, თუ აპში წინა გვერდი არის (react-router ისტორიის მდგომარეობაში რიგით ნომერს ინახავს); თორემ fallback-ზე, რომ
// პირდაპირ ბმულით გახსნილი გვერდიდან უკან სვლა აპიდან არ გავიდეს
export function goBackOr(navigate: NavigateFunction, fallback: string): void {
    const idx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof idx === "number" && idx > 0) navigate(-1);
    else navigate(fallback);
}
