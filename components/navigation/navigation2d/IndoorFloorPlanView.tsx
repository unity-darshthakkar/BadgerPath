/* Generated with assistance of Codex */

import { useEffect, useRef, useState } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";
import Svg, { Circle, G, Polygon } from "react-native-svg";
import {
  projectAccuracyRadiusToFirstFloor,
  projectLocationToFirstFloor,
  type FloorPlanLevel,
} from "./IndoorFloorPlanModel";
import { useIndoorFloorPlanViewModel } from "./IndoorFloorPlanViewModel";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const FLOOR_PLAN_IMAGES: Record<FloorPlanLevel, number> = {
  basement: require(
    "../../../public/building-floorplans/morgridge-hall/morgridge-hall-basement-level.png",
  ),
  "level-one": require(
    "../../../public/building-floorplans/morgridge-hall/morgridge-hall-level-one.png",
  ),
  "level-two": require(
    "../../../public/building-floorplans/morgridge-hall/morgridge-hall-level-two.png",
  ),
  "level-three": require(
    "../../../public/building-floorplans/morgridge-hall/morgridge-hall-level-three.png",
  ),
  "level-four": require(
    "../../../public/building-floorplans/morgridge-hall/morgridge-hall-level-four.png",
  ),
  "level-five": require(
    "../../../public/building-floorplans/morgridge-hall/morgridge-hall-level-five.png",
  ),
  "level-six": require(
    "../../../public/building-floorplans/morgridge-hall/morgridge-hall-level-six.png",
  ),
  "level-seven": require(
    "../../../public/building-floorplans/morgridge-hall/morgridge-hall-level-seven.png",
  ),
};

type IndoorFloorPlanViewProps = {
  destination?: string;
  level: FloorPlanLevel;
  userPosition: { latitude: number; longitude: number; accuracy: number | null } | null;
};

export default function IndoorFloorPlanView({ destination, level, userPosition }: IndoorFloorPlanViewProps) {
  const {
    floorName,
    width,
    height,
    imageWidth,
    imageHeight,
    selectedRoomId,
    isImageLoaded,
    onImageLoad,
    onCanvasLayout,
    rooms,
  } = useIndoorFloorPlanViewModel(destination, level);
  const userPixel = level === "level-one" && userPosition
    ? projectLocationToFirstFloor(userPosition)
    : null;
  const accuracyRadius = level === "level-one" && userPosition?.accuracy != null
    ? projectAccuracyRadiusToFirstFloor(userPosition, userPosition.accuracy)
    : null;

  const isUserPixelVisible = !!userPixel
    && userPixel.x >= 0
    && userPixel.x <= width
    && userPixel.y >= 0
    && userPixel.y <= height;

  const markerRadius = imageWidth > 0 ? 11 / (imageWidth / width) : 0;
  const animatedPosition = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const [hasAnimatedPosition, setHasAnimatedPosition] = useState(false);

  useEffect(() => {
    if (!userPixel) return;

    if (!hasAnimatedPosition) {
      animatedPosition.setValue({ x: userPixel.x, y: userPixel.y });
      setHasAnimatedPosition(true);
      return;
    }

    const animation = Animated.timing(animatedPosition, {
      toValue: { x: userPixel.x, y: userPixel.y },
      duration: 750,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [animatedPosition, hasAnimatedPosition, userPixel?.x, userPixel?.y]);

  const accessibilityLabel = selectedRoomId
    ? `Morgridge Hall ${floorName} plan with room ${selectedRoomId} highlighted`
    : `Morgridge Hall ${floorName} floor plan`;

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      onLayout={onCanvasLayout}
      style={styles.frame}
    >
      {imageWidth > 0 && imageHeight > 0 && (
        <View style={[styles.imageFrame, { width: imageWidth, height: imageHeight }]}>
          {/* Render the complete image at its measured size, centered in the available canvas. */}
          <Image
            source={FLOOR_PLAN_IMAGES[level]}
            resizeMode="contain"
            onLoad={onImageLoad}
            style={{ width: imageWidth, height: imageHeight }}
          />
          {/* Match the SVG bounds to the displayed image so room outlines stay registered. */}
          <Svg
            width="100%"
            height="100%"
            style={StyleSheet.absoluteFill}
            viewBox={`0 0 ${width} ${height}`}
          >
            {rooms
              .filter((room) => isImageLoaded && room.id === selectedRoomId)
              .map((room) => (
                <G key={room.id}>
                  {/* Draw only the selected classroom outline. */}
                  <Polygon
                    points={room.points}
                    fill="rgba(36, 164, 93, 0.32)"
                    stroke="#159447"
                    strokeWidth={5}
                  />
                </G>
              ))}
            {isImageLoaded && isUserPixelVisible && userPixel && hasAnimatedPosition && (
              <G>
                <AnimatedCircle
                  cx={animatedPosition.x}
                  cy={animatedPosition.y}
                  r={accuracyRadius ?? markerRadius * 1.8}
                  fill="rgba(66, 133, 244, 0.12)"
                  stroke="rgba(66, 133, 244, 0.45)"
                  strokeWidth={Math.max(1, markerRadius * 0.12)}
                />
                <AnimatedCircle
                  cx={animatedPosition.x}
                  cy={animatedPosition.y}
                  r={markerRadius}
                  fill="#4285F4"
                  stroke="#FFFFFF"
                  strokeWidth={markerRadius * 0.35}
                />
              </G>
            )}
          </Svg>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#333233",
  },
  imageFrame: {
    position: "relative",
    overflow: "hidden",
  },
});
