/**
 * - standard: elements entering, exiting or changing their state
 * - move: elements moving or changing their size while staying on screen
 * - accelerate, decelerate: deprecated, use standard instead
 */
export type Name = "standard" | "move" | "accelerate" | "decelerate";
export type Token = { x1: number; y1: number; x2: number; y2: number };
