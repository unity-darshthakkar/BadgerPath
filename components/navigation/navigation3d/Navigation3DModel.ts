/* Generated with the assistance of Codex */

export type Destination = string;
export type RouteDirection = "forward" | "right" | "back" | "left" | "rightTurn" | "leftTurn";
export type TrackingState = "initializing" | "tracking" | "limited" | "lost";
export type FloorState = "searching" | "detected" | "lost";
export type AnchorState = "unanchored" | "anchored" | "removed";
export type CalibrationState = "ready" | "requested";
export type NavigationStatus = "locating" | "ready" | "recovering";
export interface RoutePoint { x: number; z: number }
export interface RouteArrow { x: number; z: number; angle: number }
export type DemonstrationRoutes = Record<RouteDirection, RoutePoint[]>;
export interface Navigation3DState { destination?: Destination; direction: RouteDirection; tracking: TrackingState; floor: FloorState; anchor: AnchorState; calibration: CalibrationState; status: NavigationStatus; statusMessage: string }
export interface ARSceneCallbacks { onTracking(state: TrackingState): void; onAnchorFound(anchor: unknown): void; onAnchorUpdated(anchor: unknown): void; onAnchorRemoved(anchor?: unknown): void }
