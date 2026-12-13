# AppTravelGuideFront

React frontend of the TravelGuide web app (travelguide.merab.pvt.ge, merabza/TravelGuide#2), built like
AppErrataGeFront: Vite + React 19 + TypeScript + Redux Toolkit / RTK Query + react-bootstrap + react-router 7. It talks
to the AppTravelGuide API at the relative `/api/v1` (`VITE_REACT_APP_API_URI`): in development Vite proxies `/api` to
the backend on 5070, in production the host serves the SPA from its `wwwroot`. Users sign in with appcarcass' Local
mode (the default; no `VITE_AUTH_MODE`): the app's own login and registration pages against BackendCarcass.

## Repository layout

Cloned into the workspace `D:\1WorkDotnet\AppTravelGuide`, next to the backend repository `AppTravelGuide/`.

| Path | Content |
|---|---|
| `apptravelguidefrontend/` | the Vite project (`apptravelguidefrontend.esproj`; `dotnet publish` of the host builds it into `wwwroot`) |
| `apptravelguidefrontend/src/appcarcass/` | ReactAppCarcass (login, layout, menu, master data `/mdList`, rights `/Rights`), a separate repository, git-ignored here: `git clone git@github.com:merabza/ReactAppCarcass.git apptravelguidefrontend/src/appcarcass` |

appcarcass imports these host files at fixed paths: `src/redux/store.ts`, `src/TopNavMenu.tsx`,
`src/AppParameters.ts` and `src/Layout_Parameters.css`.

## Commands

Inside `apptravelguidefrontend` (Node 23 / npm 11): `npm install`, then

```bash
npm run dev
```

(Vite on http://localhost:5176, a fixed port), `npx tsc -b --noEmit` (0 errors), `npm run lint` (clean;
`src/appcarcass` is excluded), `npm test` (Vitest + React Testing Library, jsdom) and `npm run build`
(`tsc -b && vite build`).

Issues live in [merabza/TravelGuide](https://github.com/merabza/TravelGuide/issues) (#2: the web version).
