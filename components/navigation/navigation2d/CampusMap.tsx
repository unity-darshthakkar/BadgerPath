/* Generated with the assistance of Codex and Claude */

import { useEffect, useRef } from "react";
import { Platform, StyleSheet } from "react-native";
import { isRunningInExpoGo } from "expo";
import MapView, { Marker, Polyline, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import type { Building } from "../../../data/buildings";
import type { LatLng } from "../../../lib/geo";

// UW–Madison central campus (around Bascom Hill).
const CAMPUS_REGION = {
  latitude: 43.0753,
  longitude: -89.4034,
  latitudeDelta: 0.018,
  longitudeDelta: 0.018,
};

// Google Maps on Android always. On iOS, Google Maps only in a development build made with an
// iOS Maps key (see app.config.js). Expo Go for iOS has no Google Maps SDK and would show a blank
// map, so it and keyless builds use Apple Maps, which needs no key.
const USE_GOOGLE =
  Platform.OS === "android" || (!!process.env.EXPO_PUBLIC_GOOGLE_MAPS_IOS_API_KEY && !isRunningInExpoGo());

export type CampusMapProps = {
  showsUserLocation: boolean;
  destination?: Building | null;
  path?: LatLng[];
};

export default function CampusMap({ showsUserLocation, destination, path }: CampusMapProps) {
  const mapRef = useRef<MapView>(null);

  // Frame the whole route when a new one arrives, or the building before a route exists.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (path && path.length > 1) {
      map.fitToCoordinates(path, { edgePadding: { top: 140, right: 50, bottom: 140, left: 50 }, animated: true });
    } else if (destination) {
      map.animateToRegion({ ...destination.entrance, latitudeDelta: 0.006, longitudeDelta: 0.006 });
    }
  }, [path, destination]);

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      provider={USE_GOOGLE ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
      initialRegion={CAMPUS_REGION}
      showsUserLocation={showsUserLocation}
      showsMyLocationButton={showsUserLocation}
      // Keeps the map's own buttons and logo clear of the instruction and summary cards.
      mapPadding={{ top: 110, right: 0, bottom: 70, left: 0 }}
    >
      {path && path.length > 1 && <Polyline coordinates={path} strokeWidth={6} strokeColor="#A83232" />}
      {destination && (
        <Marker coordinate={destination.entrance} title={destination.name} description="Building entrance" pinColor="#A83232" />
      )}
    </MapView>
  );
}
