/* Generated with the assistance of Codex */
import { useEffect, useRef, useState } from "react";

import {
  getCameraPose,
  getFloorHeight,
  setActiveARRoute,
  subscribeToCameraPose,
} from "./Navigation3DARBridge";

import type {
  RoutePoint,
  TrackingState,
} from "./Navigation3DModel";

import { createTestRoute } from "./ARTestRoute";

import {
  calculateProgress,
  getRelativeHeading,
  getNavigationInstruction,
} from "./ARNavigationProgress";

import { resolveClassroomNumber } from "./MorgridgeARRoute";

import {
  alignMeasuredRoute,
  MEASURED_ROUTES,
  type MeasuredEntranceId,
} from "./MorgridgeMeasuredRoutes";

import {
  projectOntoSegment,
  upcomingRoute,
} from "./MeasuredRouteSafety";

// Developer-supervised testing only.
// Entrance C has a visible level change.
export const PILOT_ENTRANCES: readonly MeasuredEntranceId[] = [
  "A",
  "B",
];

const MAX_OFF_ROUTE_METERS = 1.2;
const MAX_FLOOR_CHANGE = 0.35;
const MAX_HEIGHT_CHANGE = 0.45;
const MAX_POSE_AGE_MS = 2000;

// A temporarily missing floor plane is not the same as lost camera tracking.
// Retain the calibrated height only for a bounded interval on a level route.
const MAX_FLOOR_GAP_MS = 20000;
const MAX_FLOOR_GAP_METERS = 15;

// Forward-looking AR arrow settings.
const AR_LOOK_AHEAD_METERS = 4;
const AR_START_OFFSET_METERS = 0.35;
const AR_REFRESH_DISTANCE_METERS = 0.25;

export function useAutomaticARNavigation(
  tracking: TrackingState,
  floorReady: boolean
) {
  const readinessRef = useRef({
    tracking,
    floorReady,
  });

  readinessRef.current = {
    tracking,
    floorReady,
  };

  const routeRef = useRef<RoutePoint[]>([]);
  const floorRef = useRef(0);
  const heightRef = useRef(0);
  const indexRef = useRef(1);
  const activeRef = useRef(false);

  const modeRef = useRef<"test" | "classroom" | null>(
    null
  );

  const lastPoseTime = useRef(0);

  const lastFloorFix = useRef<{
    time: number;
    point: RoutePoint;
  } | null>(null);

  const lastRendered = useRef<{
    index: number;
    along: number;
  } | null>(null);

  const [active, setActive] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [interrupted, setInterrupted] = useState(false);

  const [instruction, setInstruction] = useState(
    "Ready to navigate"
  );

  const [distanceToNext, setDistanceToNext] = useState(0);
  const [remainingDistance, setRemainingDistance] = useState(0);
  const [totalDistance, setTotalDistance] = useState(0);
  const [heading, setHeading] = useState(0);

  const [destinationDoor, setDestinationDoor] = useState<
    string | null
  >(null);

  const [navigationMode, setNavigationMode] = useState<
    "test" | "classroom" | null
  >(null);

  useEffect(
    () =>
      subscribeToCameraPose(() => {
        lastPoseTime.current = getCameraPose()
          ? Date.now()
          : 0;
      }),
    []
  );

  const hideArrows = () =>
    setActiveARRoute({
      points: [],
      floorY: floorRef.current,
      nextWaypointIndex: 0,
    });

  const getReadyContext = () => {
    const camera = getCameraPose();
    const floorY = getFloorHeight();

    if (
      !camera ||
      !readinessRef.current.floorReady ||
      floorY === null ||
      readinessRef.current.tracking !== "tracking" ||
      Date.now() - lastPoseTime.current > MAX_POSE_AGE_MS
    ) {
      throw new Error(
        "Wait for stable camera and floor tracking."
      );
    }

    const cameraHeight = camera.position[1] - floorY;

    if (
      !Number.isFinite(cameraHeight) ||
      cameraHeight < 0.5 ||
      cameraHeight > 2.2
    ) {
      throw new Error(
        "Floor height unreliable. Reopen AR and scan the floor."
      );
    }

    if (
      !camera.position.every(Number.isFinite) ||
      !camera.forward.every(Number.isFinite)
    ) {
      throw new Error("Camera position unavailable.");
    }

    return {
      camera,
      floorY,
      cameraHeight,
    };
  };

  const startRoute = (
    route: RoutePoint[],
    floorY: number,
    cameraHeight: number,
    mode: "test" | "classroom",
    door: string | null = null
  ) => {
    if (
      route.length < 2 ||
      !route.every(
        (p) =>
          Number.isFinite(p.x) &&
          Number.isFinite(p.z)
      )
    ) {
      throw new Error("Navigation route is invalid.");
    }

    let distance = 0;

    for (let i = 0; i < route.length - 1; i++) {
      distance += Math.hypot(
        route[i + 1].x - route[i].x,
        route[i + 1].z - route[i].z
      );
    }

    if (!Number.isFinite(distance) || distance <= 0) {
      throw new Error("Invalid route distance.");
    }

    routeRef.current = route;
    floorRef.current = floorY;
    heightRef.current = cameraHeight;

    indexRef.current = 1;
    modeRef.current = mode;

    lastFloorFix.current = {
      time: Date.now(),
      point: route[0],
    };

    lastRendered.current = null;

    activeRef.current = true;

    setActive(true);
    setArrived(false);
    setInterrupted(false);
    setNavigationMode(mode);
    setDestinationDoor(door);

    setTotalDistance(distance);
    setRemainingDistance(distance);

    setDistanceToNext(
      Math.hypot(
        route[1].x - route[0].x,
        route[1].z - route[0].z
      )
    );

    setHeading(0);
    setInstruction("Walk straight");

    // Immediately display a multi-segment preview for classroom routes.
    // This includes an upcoming turn if it falls within the look-ahead.
    setActiveARRoute({
      points:
        mode === "classroom"
          ? upcomingRoute(
              route,
              1,
              0,
              AR_LOOK_AHEAD_METERS,
              AR_START_OFFSET_METERS
            )
          : route,
      floorY,
      nextWaypointIndex: 1,
    });
  };

  const startTestNavigation = () => {
    try {
      const {
        camera,
        floorY,
        cameraHeight,
      } = getReadyContext();

      startRoute(
        createTestRoute(camera),
        floorY,
        cameraHeight,
        "test"
      );
    } catch (error) {
      setInstruction(
        error instanceof Error
          ? error.message
          : "Unable to start test navigation."
      );
    }
  };

  const startClassroomNavigation = (
    entranceId: MeasuredEntranceId,
    destination?: string
  ) => {
    try {
      if (
        resolveClassroomNumber(destination) !== "1570"
      ) {
        throw new Error(
          "No recorded route for this classroom."
        );
      }

      if (!PILOT_ENTRANCES.includes(entranceId)) {
        throw new Error(
          "Entrance C requires elevation-aware navigation."
        );
      }

      const {
        camera,
        floorY,
        cameraHeight,
      } = getReadyContext();

      startRoute(
        alignMeasuredRoute(entranceId, camera),
        floorY,
        cameraHeight,
        "classroom",
        MEASURED_ROUTES[entranceId].door
      );
    } catch (error) {
      setInstruction(
        error instanceof Error
          ? error.message
          : "Unable to start classroom trial."
      );
    }
  };

  const stopNavigation = () => {
    activeRef.current = false;
    routeRef.current = [];
    modeRef.current = null;

    lastFloorFix.current = null;
    lastRendered.current = null;

    setActive(false);
    setArrived(false);
    setInterrupted(false);

    setInstruction("Ready to navigate");

    setDistanceToNext(0);
    setRemainingDistance(0);
    setTotalDistance(0);
    setHeading(0);

    setDestinationDoor(null);
    setNavigationMode(null);

    setActiveARRoute(null);
  };

  useEffect(() => {
    const interrupt = (message: string) => {
      activeRef.current = false;

      // Keep stop control visible.
      // Never silently rebase at an unknown location.
      setInterrupted(true);
      setHeading(NaN);
      setInstruction(message);

      hideArrows();
    };

    const timer = setInterval(() => {
      if (!activeRef.current) return;

      const classroom = modeRef.current === "classroom";

      if (
        tracking !== "tracking" ||
        (!classroom && !floorReady)
      ) {
        interrupt(
          "Tracking interrupted. Stop and return to the starting point."
        );
        return;
      }

      const camera = getCameraPose();

      if (
        !camera ||
        Date.now() - lastPoseTime.current >
          MAX_POSE_AGE_MS ||
        !camera.position.every(Number.isFinite)
      ) {
        interrupt(
          "Camera position unavailable. Stop and restart from the entrance."
        );
        return;
      }

      const route = routeRef.current;

      const point = {
        x: camera.position[0],
        z: camera.position[2],
      };

      const index = indexRef.current;

      if (classroom) {
        const height =
          camera.position[1] - floorRef.current;

        if (
          !Number.isFinite(height) ||
          Math.abs(height - heightRef.current) >
            MAX_HEIGHT_CHANGE
        ) {
          interrupt(
            "Possible height change. Stop and check the floor."
          );
          return;
        }

        const detected = getFloorHeight();

        if (floorReady && detected !== null) {
          if (
            !Number.isFinite(detected) ||
            Math.abs(detected - floorRef.current) >
              MAX_FLOOR_CHANGE
          ) {
            interrupt(
              "Floor height changed. Stop and check the route."
            );
            return;
          }

          lastFloorFix.current = {
            time: Date.now(),
            point,
          };
        } else {
          const last = lastFloorFix.current;

          if (
            !last ||
            Date.now() - last.time > MAX_FLOOR_GAP_MS ||
            Math.hypot(
              point.x - last.point.x,
              point.z - last.point.z
            ) > MAX_FLOOR_GAP_METERS
          ) {
            interrupt(
              "Floor estimate no longer reliable. Stop and return to the entrance."
            );
            return;
          }
        }

        if (
          projectOntoSegment(
            point,
            route[index - 1],
            route[index]
          ).distance > MAX_OFF_ROUTE_METERS
        ) {
          interrupt(
            "Off recorded route. Stop and check your location."
          );
          return;
        }
      }

      const progress = calculateProgress(
        route,
        camera,
        index,
        classroom ? 0.6 : 0.4
      );

      setDistanceToNext(progress.distanceToNext);
      setRemainingDistance(progress.remainingDistance);

      if (progress.arrived) {
        activeRef.current = false;

        setActive(false);
        setArrived(true);

        setInstruction(
          classroom
            ? "Recorded endpoint reached — verify room 1570"
            : "You have arrived!"
        );

        setHeading(0);

        hideArrows();
        return;
      }

      indexRef.current = progress.nextWaypointIndex;

      const target = route[indexRef.current];

      if (!target) return;

      if (classroom) {
        const start = route[indexRef.current - 1];

        const projection = projectOntoSegment(
          point,
          start,
          target
        );

        const last = lastRendered.current;

        // Refresh the multi-segment preview when the user
        // moves sufficiently or advances to another waypoint.
        if (
          !last ||
          last.index !== indexRef.current ||
          Math.abs(last.along - projection.along) >=
            AR_REFRESH_DISTANCE_METERS
        ) {
          setActiveARRoute({
            points: upcomingRoute(
              route,
              indexRef.current,
              projection.along,
              AR_LOOK_AHEAD_METERS,
              AR_START_OFFSET_METERS
            ),
            floorY: floorRef.current,
            nextWaypointIndex: 1,
          });

          lastRendered.current = {
            index: indexRef.current,
            along: projection.along,
          };
        }
      } else if (indexRef.current !== index) {
        setActiveARRoute({
          points: route,
          floorY: floorRef.current,
          nextWaypointIndex: indexRef.current,
        });
      }

      const angle = getRelativeHeading(
        camera,
        target
      );

      setHeading(angle);

      setInstruction(
        getNavigationInstruction(angle)
      );
    }, 200);

    return () => clearInterval(timer);
  }, [tracking, floorReady]);

  useEffect(
    () => () => {
      activeRef.current = false;
      setActiveARRoute(null);
    },
    []
  );

  return {
    active,
    arrived,
    interrupted,
    instruction,
    heading,
    distanceToNext,
    remainingDistance,
    totalDistance,
    destinationDoor,
    navigationMode,
    startTestNavigation,
    startClassroomNavigation,
    stopNavigation,
  };
}
