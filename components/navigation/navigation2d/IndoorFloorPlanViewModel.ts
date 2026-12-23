/* Generated with assistance of Codex */

import { useCallback, useState } from "react";
import type { LayoutChangeEvent } from "react-native";
import {
  FLOOR_PLAN_METADATA,
  FLOOR_PLAN_ROOMS_BY_LEVEL,
  resolveFloorPlanRoom,
  type FloorPlanLevel,
} from "./IndoorFloorPlanModel";

// Convert normalized room outlines into SVG coordinates for the floor-plan view.
export function useIndoorFloorPlanViewModel(
  destination: string | undefined,
  level: FloorPlanLevel,
) {
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [loadedLevel, setLoadedLevel] = useState<FloorPlanLevel | null>(null);
  const floorPlan = FLOOR_PLAN_METADATA[level];
  const width = floorPlan.width;
  const height = floorPlan.height;

  // Measure the visible canvas so the full image fits on both native and web layouts.
  const onCanvasLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setCanvasSize({ width, height });
  }, []);

  // Show room geometry only after its matching floor image has loaded.
  const onImageLoad = useCallback(() => {
    setLoadedLevel(level);
  }, [level]);

  const scale = Math.min(
    canvasSize.width / width,
    canvasSize.height / height,
  );
  const imageWidth = Number.isFinite(scale) ? width * scale : 0;
  const imageHeight = Number.isFinite(scale) ? height * scale : 0;
  const selectedRoomId = resolveFloorPlanRoom(destination, level);

  const rooms = (FLOOR_PLAN_ROOMS_BY_LEVEL[level] ?? []).map((room) => {
    const points = room.polygon
      .map(([x, y]) => `${x * width},${y * height}`)
      .join(" ");
    return { ...room, points };
  });
  return {
    floorName: floorPlan.label,
    width,
    height,
    imageWidth,
    imageHeight,
    selectedRoomId,
    isImageLoaded: loadedLevel === level,
    onImageLoad,
    onCanvasLayout,
    rooms,
  };
}
