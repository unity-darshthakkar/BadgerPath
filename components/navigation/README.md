/* Generated with the assistance of Codex */

# Navigation UI

`NavigationView.tsx` lets users choose between 2D campus map navigation and 3D AR navigation.

- `navigation2d/` contains the 2D navigation experience.
  - `Navigation2DView.tsx` renders the map, the next-turn card, and the time/distance summary. It has no navigation logic.
  - `Navigation2DViewModel.ts` holds the screen state (location, route, current step, status, and campus/floor-plan view) and turns it into the text the view shows.
  - `Navigation2DModel.ts` reads location, fetches the walking route (`api/directions.ts`, Google Routes API), and holds the navigation rules: arrival within 20 m of the entrance, re-route when more than 40 m off the route, and current-step tracking.
  - `CampusMap.tsx` draws the route and entrance marker (`CampusMap.web.tsx` is a web placeholder).
  - `IndoorFloorPlanModel.ts`, `IndoorFloorPlanViewModel.ts`, and `IndoorFloorPlanView.tsx` load and draw the Morgridge Hall floor plans. Down and up controls switch among the available floors; add each new floor to the floor metadata and image map as its blueprint is added. The room number in a Schedule destination selects a matching polygon on the first floor. After outdoor arrival, users can confirm they are inside to switch to this floor-plan view.
  - Supported buildings: Morgridge Hall and Grainger Hall. Add more in `data/buildings.ts`.
  - Requires `EXPO_PUBLIC_GOOGLE_ROUTES_API_KEY` in `.env` (see `.env.example`).
- `navigation3d/` contains the 3D navigation camera view, view model, and permission model.

The 3D view requests camera access and shows the back-camera preview. AR route guidance is not implemented yet.
