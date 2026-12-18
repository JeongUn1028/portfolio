import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * 조건부 클래스를 합치고, 같은 속성의 Tailwind 클래스가 겹치면 뒤의 것만 남긴다.
 *
 * @example
 * cn("px-4", isActive && "bg-accent", "px-8"); // "bg-accent px-8" (isActive가 참일 때)
 */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
