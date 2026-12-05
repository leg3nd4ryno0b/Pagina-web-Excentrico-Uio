import type { CSSProperties } from "react";
import { clsx, type ClassValue } from "clsx";

/** Alto de sección: una pantalla (--h: 1). */
export const pantalla = { "--h": 1 } as CSSProperties;
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
