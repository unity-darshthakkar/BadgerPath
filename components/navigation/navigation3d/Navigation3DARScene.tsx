/* Generated with the assistance of Codex */

import React, {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  ViroARScene,
  ViroARPlane,
  ViroBox,
  ViroMaterials,
  ViroNode,
  ViroTrackingStateConstants,
} from "@reactvision/react-viro";

import type {
  ViroAnchor,
  ViroTrackingState,
} from "@reactvision/react-viro";

import {
  DEMO_ROUTES,
  generateRouteArrows,
} from "./Navigation3DRoute";

import {
  getActiveDirection,
  subscribeToDirection,
} from "./Navigation3DViewModel";

import {
  getARSceneCallbacks,
  getFloorResetVersion,
  subscribeToFloorReset,
  setCameraPose,
  setFloorHeight,
  clearCameraPose,
  getActiveARRoute,
  subscribeToARRoute,
} from "./Navigation3DARBridge";

// Define the material used by navigation arrows.
ViroMaterials.createMaterials({
  arrowGreen: {
    diffuseColor: "#00FF00",
    lightingModel: "Constant",
  },
});

// Render an individual green navigation chevron.
function Chevron() {
  return (
    <ViroNode>
      <ViroBox
        position={[-0.15, 0.045, 0]}
        rotation={[0, -45, 0]}
        scale={[0.1, 0.06, 0.48]}
        materials={["arrowGreen"]}
      />

      <ViroBox
        position={[0.15, 0.045, 0]}
        rotation={[0, 45, 0]}
        scale={[0.1, 0.06, 0.48]}
        materials={["arrowGreen"]}
      />
    </ViroNode>
  );
}

// Render arrows along the selected demonstration route.
function RouteArrows() {
  const direction = useSyncExternalStore(
    subscribeToDirection,
    getActiveDirection
  );

  const arrows = generateRouteArrows(
    DEMO_ROUTES[direction],
    0.45
  );

  return (
    <ViroNode>
      {arrows.map((arrow, index) => (
        <ViroNode
          key={index}
          position={[arrow.x, 0, arrow.z]}
          rotation={[0, arrow.angle, 0]}
          scale={[0.65, 0.65, 0.65]}
        >
          <Chevron />
        </ViroNode>
      ))}
    </ViroNode>
  );
}

// Render automatic navigation arrows in AR world coordinates.
function WorldRouteArrows({
  route,
}: {
  route: NonNullable<
    ReturnType<typeof getActiveARRoute>
  >;
}) {
  const remainingPoints = route.points.slice(
    Math.max(0, route.nextWaypointIndex - 1)
  );

  const arrows = generateRouteArrows(
    remainingPoints,
    0.45
  );

  return (
    <ViroNode>
      {arrows.map((arrow, index) => (
        <ViroNode
          key={index}
          position={[
            arrow.x,
            route.floorY + 0.02,
            arrow.z,
          ]}
          rotation={[0, arrow.angle, 0]}
          scale={[0.65, 0.65, 0.65]}
        >
          <Chevron />
        </ViroNode>
      ))}
    </ViroNode>
  );
}

// Main AR navigation scene.
export default function Navigation3DARScene() {
  const [floorAnchorId, setFloorAnchorId] =
    useState<string | null>(null);

  const candidates = useRef(new Set<string>());

  const resetVersion = useSyncExternalStore(
    subscribeToFloorReset,
    getFloorResetVersion
  );

  // Subscribe to the automatic navigation route.
  // This hook must be declared before the return statement.
  const activeRoute = useSyncExternalStore(
    subscribeToARRoute,
    getActiveARRoute
  );

  // Clear stale camera and floor information when
  // entering or leaving the AR scene.
  useEffect(() => {
    clearCameraPose();

    return () => {
      clearCameraPose();
    };
  }, []);

  // Reset floor calibration when requested.
  useEffect(() => {
    if (resetVersion > 0) {
      setFloorAnchorId(null);
      setFloorHeight(null);

      candidates.current.clear();

      getARSceneCallbacks()?.onAnchorRemoved();
    }
  }, [resetVersion]);

  // Determine whether a detected plane is suitable
  // for placing navigation arrows on the floor.
  const usable = (anchor: ViroAnchor) =>
    anchor.type === "plane" &&
    anchor.alignment === "HorizontalUpward" &&
    anchor.classification !== "Table" &&
    anchor.classification !== "Seat" &&
    (anchor.width ?? 0) >= 1 &&
    (anchor.height ?? 0) >= 1 &&
    (
      anchor.classification === "Floor" ||
      (
        anchor.classification === "None" &&
        (anchor.position?.[1] ?? 0) < -0.4
      )
    );

  // Select a suitable floor anchor.
  const consider = (anchor: ViroAnchor) => {
    if (
      !floorAnchorId &&
      usable(anchor) &&
      !candidates.current.has(anchor.anchorId)
    ) {
      candidates.current.add(anchor.anchorId);

      setFloorAnchorId(anchor.anchorId);

      // Store the detected floor height.
      if (anchor.position) {
        setFloorHeight(anchor.position[1]);
      }

      getARSceneCallbacks()?.onAnchorFound(anchor);
    }
  };

  // Monitor AR tracking quality.
  const onTracking = (state: ViroTrackingState) => {
    const callbacks = getARSceneCallbacks();

    callbacks?.onTracking(
      state === ViroTrackingStateConstants.TRACKING_NORMAL
        ? "tracking"
        : state === ViroTrackingStateConstants.TRACKING_LIMITED
          ? "limited"
          : "lost"
    );
  };

  return (
    <ViroARScene
      anchorDetectionTypes={["PlanesHorizontal"]}

      onTrackingUpdated={onTracking}

      // Capture the user's live camera position
      // and facing direction.
      onCameraTransformUpdate={(update) => {
        const { position, forward } =
          update.cameraTransform;

        setCameraPose({
          position: [...position],
          forward: [...forward],
        });
      }}

      onAnchorFound={consider}

      // Update the floor height as ARCore refines
      // the detected plane.
      onAnchorUpdated={(anchor) => {
        if (anchor.anchorId === floorAnchorId) {
          if (anchor.position) {
            setFloorHeight(anchor.position[1]);
          }

          getARSceneCallbacks()?.onAnchorUpdated(anchor);
        } else {
          consider(anchor);
        }
      }}

      // Recover when the selected floor anchor disappears.
      onAnchorRemoved={(anchor) => {
        if (anchor?.anchorId === floorAnchorId) {
          setFloorAnchorId(null);
          setFloorHeight(null);

          candidates.current.delete(anchor.anchorId);

          getARSceneCallbacks()?.onAnchorRemoved(anchor);
        }
      }}
    >
      {/* Automatic navigation takes priority. */}
      {activeRoute ? (
        <WorldRouteArrows route={activeRoute} />
      ) : floorAnchorId ? (
        <ViroARPlane
          anchorId={floorAnchorId}
          alignment="HorizontalUpward"
          minWidth={1}
          minHeight={1}
        >
          <RouteArrows />
        </ViroARPlane>
      ) : null}
    </ViroARScene>
  );
}
