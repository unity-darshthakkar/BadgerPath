/* Generated with the assistance of Codex */

import type { DemonstrationRoutes, RouteArrow, RouteDirection, RoutePoint } from "./Navigation3DModel";
export const DEMO_ROUTES: DemonstrationRoutes = { forward: [{x:0,z:0},{x:0,z:-1.8}], right: [{x:0,z:0},{x:1.8,z:0}], back: [{x:0,z:0},{x:0,z:1.8}], left: [{x:0,z:0},{x:-1.8,z:0}], rightTurn: [{x:0,z:0},{x:0,z:-1.5},{x:1.5,z:-1.5}], leftTurn: [{x:0,z:0},{x:0,z:-1.5},{x:-1.5,z:-1.5}] };
export function generateRouteArrows(points: RoutePoint[], spacing=0.45): RouteArrow[] { const arrows: RouteArrow[]=[]; for(let i=0;i<points.length-1;i++){const s=points[i],e=points[i+1],dx=e.x-s.x,dz=e.z-s.z,d=Math.hypot(dx,dz);if(d<.001)continue;const angle=Math.atan2(-dx,-dz)*180/Math.PI,count=Math.max(1,Math.floor(d/spacing));for(let j=0;j<count;j++){const t=j/count;arrows.push({x:s.x+dx*t,z:s.z+dz*t,angle})}}return arrows }
export const ROUTE_LABELS: Array<{label:string;value:RouteDirection}> = [{label:"Forward",value:"forward"},{label:"Right",value:"right"},{label:"Back",value:"back"},{label:"Left",value:"left"},{label:"Turn Right",value:"rightTurn"},{label:"Turn Left",value:"leftTurn"}];
