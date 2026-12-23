// Generated with assistance of ChatGPT.
import React, { useState, useEffect } from "react";
import { Alert, Pressable, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { getCameraPose, getFloorHeight } from "./Navigation3DARBridge";

type Waypoint = { label: string; position: number[]; forward: number[]; floorY: number | null; timestamp: string };
const distance = (a: Waypoint, b: Waypoint) => Math.hypot(b.position[0]-a.position[0], b.position[2]-a.position[2]);

export default function WaypointRecorder({ trackingReady }: { trackingReady: boolean }) {
  const [points, setPoints] = useState<Waypoint[]>([]);
  const [label, setLabel] = useState("");
  const [interrupted, setInterrupted] = useState(false);
  useEffect(() => {
    if (!trackingReady && points.length > 0) setInterrupted(true);
  }, [trackingReady, points.length]);
  const record = () => {
    const pose = getCameraPose();
    if (!trackingReady || interrupted || !pose || ![...pose.position, ...pose.forward].every(Number.isFinite)) return;
    if (!label.trim()) { Alert.alert("Enter a waypoint name first"); return; }
    setPoints(old => [...old, { label: label.trim(), position: [...pose.position], forward: [...pose.forward], floorY: getFloorHeight(), timestamp: new Date().toISOString() }]);
    setLabel("");
  };
  const total = points.reduce((sum, p, i) => i === 0 ? sum : sum + distance(points[i-1], p), 0);
  const exportPoints = async () => {
    try {
      await Share.share({ message: JSON.stringify({ units: "meters", coordinateFrame: "local AR session", trackingInterrupted: interrupted, totalSegmentDistance: total, waypoints: points.map((p,i) => ({ ...p, distanceFromPrevious: i ? distance(points[i-1],p) : 0, relativeX: p.position[0]-points[0].position[0], relativeZ: p.position[2]-points[0].position[2] })) }, null, 2) });
    } catch { Alert.alert("Unable to share recording"); }
  };
  const clear = () => Alert.alert("Clear recording?", "Export your measurements first. This cannot be undone.", [{text:"Cancel",style:"cancel"},{text:"Clear",style:"destructive",onPress:()=>{setPoints([]);setInterrupted(false);setLabel("");}}]);
  return <View style={s.panel}>
    <Text style={s.title}>Record physical waypoints</Text>
    <Text style={s.caption}>Stand still at each point. Face along the hallway at the entrance. Export before leaving Mapping Mode.</Text>
    <Text style={s.caption}>{trackingReady ? "Camera tracking active" : "Waiting for camera tracking"}</Text>
    {interrupted && <Text style={s.warning}>Tracking interrupted. Export this recording as unverified, then clear and start again.</Text>}
    <TextInput style={s.input} value={label} onChangeText={setLabel} placeholder="e.g. A, W1, D2" placeholderTextColor="#aabbb0" autoCapitalize="characters" />
    <Pressable disabled={!trackingReady || interrupted || !label.trim()} onPress={record} style={[s.button, (!trackingReady || interrupted || !label.trim()) && s.disabled]}><Text style={s.buttonText}>Record waypoint</Text></Pressable>
    <Text style={s.title}>{points.length} points · {total.toFixed(2)} m</Text>
    {points.map((p,i)=><View key={i} style={s.point}><Text style={s.buttonText}>{i+1}. {p.label}</Text><Text style={s.caption}>X {p.position[0].toFixed(2)} · Z {p.position[2].toFixed(2)} m{i ? ` · ${distance(points[i-1],p).toFixed(2)} m from previous` : " · Start"}</Text></View>)}
    <View style={s.row}>
      <Pressable disabled={!points.length} onPress={()=>setPoints(old=>old.slice(0,-1))} style={[s.secondary,!points.length && s.disabled]}><Text style={s.buttonText}>Undo</Text></Pressable>
      <Pressable disabled={!points.length} onPress={clear} style={[s.secondary,!points.length && s.disabled]}><Text style={s.buttonText}>Clear</Text></Pressable>
      <Pressable disabled={!points.length} onPress={exportPoints} style={[s.secondary,!points.length && s.disabled]}><Text style={s.buttonText}>Share JSON</Text></Pressable>
    </View>
  </View>;
}
const s=StyleSheet.create({panel:{gap:8},title:{color:"#fff",fontSize:15,fontWeight:"700"},caption:{color:"#b5d8c2",fontSize:12},warning:{color:"#fbbf24",fontSize:12},input:{color:"#fff",backgroundColor:"#303b35",borderRadius:8,padding:10},button:{backgroundColor:"#007a45",padding:12,borderRadius:8,alignItems:"center"},buttonText:{color:"#fff",fontWeight:"700",fontSize:13},disabled:{opacity:.45},point:{borderBottomWidth:1,borderBottomColor:"#405448",paddingVertical:5},row:{flexDirection:"row",gap:6},secondary:{flex:1,backgroundColor:"#303b35",padding:9,borderRadius:8,alignItems:"center"}});
