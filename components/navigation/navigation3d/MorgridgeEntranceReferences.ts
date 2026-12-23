// Generated with assistance of ChatGPT.
import type { ImageSourcePropType } from "react-native";
import type { MeasuredEntranceId } from "./MorgridgeMeasuredRoutes";
export interface EntranceReference {
 id: MeasuredEntranceId;
 description: string;
 wide: ImageSourcePropType;
 normal: ImageSourcePropType;
 // Outdoor doorway GPS coordinates, not AR coordinates. Fill after survey.
 gps: {latitude:number;longitude:number} | null;
}
export const ENTRANCE_REFERENCES: EntranceReference[] = [
 {id:"A",description:"Long bench on the left, railing on the right, stairs ahead.",wide:require("./entrance-images/a_wide.jpg"),normal:require("./entrance-images/a_normal.jpg"),gps:null},
 {id:"B",description:"Open atrium, large staircase, HELLO, WORLD! wall.",wide:require("./entrance-images/b_wide.jpg"),normal:require("./entrance-images/b_normal.jpg"),gps:null},
 {id:"C",description:"Planter and metal columns on the left, steps ahead, screens on the right.",wide:require("./entrance-images/c_wide.jpg"),normal:require("./entrance-images/c_normal.jpg"),gps:null},
];
