"use client";

import { useSyncExternalStore } from "react";

export type QualityPreset = "low" | "medium" | "high";

const noopSubscribe = () => () => {};

function detectQuality(): QualityPreset {
    let hardwareScore = 0;

    // Logical Processors (usually 2-4 on low-end mobile, 8+ on modern desktop/phones)
    const cores = navigator.hardwareConcurrency || 4;
    if (cores >= 8) hardwareScore += 2;
    else if (cores >= 4) hardwareScore += 1;

    // Device Memory (GB) - usually available on Android/Chrome
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
    if (memory >= 8) hardwareScore += 2;
    else if (memory >= 4) hardwareScore += 1;

    // Mobile device heuristic
    const isMobile = window.innerWidth < 768;
    if (isMobile) hardwareScore -= 2;

    if (hardwareScore >= 3) return "high";
    if (hardwareScore >= 1) return "medium";
    return "low";
}

export function useQualityProfile(): QualityPreset {
    return useSyncExternalStore(noopSubscribe, detectQuality, () => "high");
}
