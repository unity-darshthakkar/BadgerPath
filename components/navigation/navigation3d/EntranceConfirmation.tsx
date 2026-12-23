/* Generated with the assistance of Codex */

import React, {useState} from "react";
import {Image, Pressable, Text, View, StyleSheet} from "react-native";
import {ENTRANCE_REFERENCES} from "./MorgridgeEntranceReferences";
import {MEASURED_ROUTES, measuredDistance, type MeasuredEntranceId} from "./MorgridgeMeasuredRoutes";
type Props={suggested:MeasuredEntranceId|null;confirmed:MeasuredEntranceId|null;onConfirm:(id:MeasuredEntranceId|null)=>void};
export default function EntranceConfirmation({suggested,confirmed,onConfirm}:Props){
 const [candidate,setCandidate]=useState<MeasuredEntranceId|null>(suggested);
 const [detail,setDetail]=useState(false);
 const selected=ENTRANCE_REFERENCES.find(e=>e.id===(confirmed??candidate));
 return <View style={s.section}>
  <Text style={s.title}>{confirmed?"Match your starting view":selected?"Confirm your entrance":"Which view matches your entrance?"}</Text>
  {selected ? <>
   <Image source={detail?selected.normal:selected.wide} style={s.large} resizeMode="contain" accessibilityLabel={`Entrance ${selected.id} indoor reference`}/>
   <Text style={s.copy}>{selected.description}</Text>
   <Text style={s.copy}>{measuredDistance(MEASURED_ROUTES[selected.id]).toFixed(1)} m · {MEASURED_ROUTES[selected.id].door}</Text>
   <Pressable onPress={()=>setDetail(v=>!v)}><Text style={s.link}>{detail?"Show wide view":"Show 1x view"}</Text></Pressable>
   {confirmed ? <Text style={s.copy}>Stand at the photographed starting position and face the same hallway direction. Photo matching is manual.</Text> : <Pressable style={s.button} onPress={()=>onConfirm(selected.id)}><Text style={s.white}>Yes, this is my entrance</Text></Pressable>}
   <Pressable onPress={()=>{onConfirm(null);setCandidate(null);setDetail(false)}}><Text style={s.link}>Choose another entrance</Text></Pressable>
  </> : <View style={s.row}>{ENTRANCE_REFERENCES.map(e=><Pressable key={e.id} style={s.tile} onPress={()=>{setCandidate(e.id);setDetail(false)}}><Image source={e.wide} style={s.thumb} resizeMode="cover" accessibilityLabel={`Entrance ${e.id}`}/><Text style={s.white}>{e.id}</Text></Pressable>)}</View>}
 </View>;
}
const s=StyleSheet.create({section:{gap:8,marginBottom:10},title:{color:"white",fontSize:14,fontWeight:"700"},copy:{color:"#b5d8c2",fontSize:12},large:{width:"100%",height:170,borderRadius:8},row:{flexDirection:"row",gap:6},tile:{flex:1,alignItems:"center",backgroundColor:"#303b35",borderRadius:8,overflow:"hidden",paddingBottom:5},thumb:{width:"100%",height:100},white:{color:"white",fontWeight:"700",textAlign:"center"},link:{color:"#8dffb1",paddingVertical:5,fontSize:13},button:{backgroundColor:"#007a45",padding:10,borderRadius:8}});
