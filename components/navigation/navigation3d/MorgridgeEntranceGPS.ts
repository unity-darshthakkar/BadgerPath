// Generated with assistance of ChatGPT.
import * as Location from "expo-location";
import { ENTRANCE_REFERENCES } from "./MorgridgeEntranceReferences";
import type { MeasuredEntranceId } from "./MorgridgeMeasuredRoutes";
export type OutdoorFix = {latitude:number;longitude:number;accuracy:number|null;timestamp:number};
export function distanceMeters(a:{latitude:number;longitude:number},b:{latitude:number;longitude:number}) {
 const rad=Math.PI/180, dlat=(b.latitude-a.latitude)*rad,dlon=(b.longitude-a.longitude)*rad;
 const h=Math.sin(dlat/2)**2+Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin(dlon/2)**2;
 return 6371000*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
// Conservative suggestion only, not proof of entry. Never use an indoor fix.
export function suggestEntrance(fix:OutdoorFix|null, now=Date.now()):MeasuredEntranceId|null {
 if (!fix || fix.accuracy===null || ![fix.latitude,fix.longitude,fix.accuracy,fix.timestamp].every(Number.isFinite) || fix.accuracy<=0 || fix.accuracy>15 || now-fix.timestamp>30000 || fix.timestamp>now+1000) return null;
 if (ENTRANCE_REFERENCES.some(e=>e.gps===null)) return null;
 const ranked=ENTRANCE_REFERENCES.map(e=>({id:e.id,d:distanceMeters(fix,e.gps!)})).sort((a,b)=>a.d-b.d);
 if (ranked[0].d>20 || ranked[1].d-ranked[0].d<=2*fix.accuracy+5) return null;
 return ranked[0].id;
}
// Call from the outdoor screen only, after user starts outdoor navigation.
// Remove the subscription when leaving that screen, pass last outdoor fix to AR.
export async function watchOutdoorFix(onFix:(fix:OutdoorFix)=>void):Promise<Location.LocationSubscription|null> {
 const permission=await Location.requestForegroundPermissionsAsync();
 if (!permission.granted) return null;
 return Location.watchPositionAsync({accuracy:Location.Accuracy.High,distanceInterval:3,timeInterval:2000},loc=>onFix({latitude:loc.coords.latitude,longitude:loc.coords.longitude,accuracy:loc.coords.accuracy,timestamp:loc.timestamp}));
}
