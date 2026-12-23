/* Generated with the assistance of Codex */

import type { RoutePoint } from "./Navigation3DModel";
import type { CameraPose } from "./Navigation3DCalibration";
export type MeasuredEntranceId = "A" | "B" | "C";
export interface MeasuredRoute {
  door: string;
  forward: [number, number];
  points: RoutePoint[];
}
// Horizontal positions relative to each recorded P1, in meters.
export const MEASURED_ROUTES: Record<MeasuredEntranceId, MeasuredRoute> = {
 A: { door: "1570 Staircase Door", forward: [-0.5265080929,-0.8246246576], points: [{x:0,z:0},{x:-10.6892286986,z:-18.7099723816},{x:-6.7909876555,z:-25.8596286774},{x:-7.7682630271,z:-27.5538883209}] },
 B: { door: "1570 Other Door", forward: [-0.8153063655,0.5098437071], points: [{x:0,z:0},{x:-12.5799164772,z:8.0851287842},{x:-12.4650826454,z:11.9673767090},{x:-18.7023679018,z:13.5088672638},{x:-19.4420107007,z:11.3699378967}] },
 C: { door: "1570 Other Door", forward: [0.9516723752,0.2063034177], points: [{x:0,z:0},{x:20.5894060135,z:3.4419221878},{x:23.0172119141,z:-2.3302478790},{x:26.2444047928,z:-1.8018894196}] },
};
export function measuredDistance(route: MeasuredRoute): number {
 return route.points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-route.points[i].x,p.z-route.points[i].z),0);
}
// Align recorded P1 heading with the current camera heading, without scaling.
// Not a localization system; caller must verify the physical starting pose.
export function alignMeasuredRoute(id: MeasuredEntranceId, camera: CameraPose): RoutePoint[] {
 const route=MEASURED_ROUTES[id];
 const [fx,,fz]=camera.forward;
 const [x,,z]=camera.position;
 if (![fx,fz,x,z].every(Number.isFinite) || Math.hypot(fx,fz)<0.2) throw new Error("Face the reference hallway before starting.");
 const angle=Math.atan2(fz,fx)-Math.atan2(route.forward[1],route.forward[0]);
 const c=Math.cos(angle),s=Math.sin(angle);
 return route.points.map(p=>({x:x+p.x*c-p.z*s,z:z+p.x*s+p.z*c}));
}
