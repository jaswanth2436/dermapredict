# DermaPredict

AI-Based Autoimmune Skin Disease Spread Prediction Application

This is a research/educational decision-support prototype (NOT a medical device).

Tech stack:
- React + Vite + TypeScript
- Express API backend with JWT auth, upload support, and SQLite persistence
- Tailwind CSS
- PWA support via vite-plugin-pwa
- React Router
- Recharts for charts
- Lucide React for icons
- Capacitor Android wrapper for native app packaging

Quick start:

1. Install dependencies

```bash
npm install
```

2. Run the backend API

```bash
npm run server
```

3. Run the frontend dev server

```bash
npm run dev
```

4. Or start both together

```bash
npm run start:all
```

PWA / mobile:
- The app is configured with `vite-plugin-pwa` and a mobile-friendly standalone manifest.
- Use `npm run dev` or `npm run start:all` and open the app on your phone on the same network, or install it from the browser as an app.
- Vite is bound to `0.0.0.0` to make it reachable from mobile devices.
- Android app wrapper is available via Capacitor: `npm run android:sync` and `npm run android`.

Backend API:
- Auth endpoints: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`
- Scan endpoints: `/api/analyze`, `/api/scans`, `/api/scans/:id`, `/api/reports/:id`, `/api/reports/latest`, `/api/dashboard`, `/api/compare`
- Uploads are saved under `server/uploads` and persistent auth/scan data is stored in `server/data/dermapredict.db`.

Android build notes:
- The project includes a Capacitor Android app shell under `android/`.
- To generate an APK/AAB, install Android Studio + JDK and run `npm run android:sync` followed by the Android Gradle build.
- The app is configured for local HTTP testing on Android emulators/devices via `usesCleartextTraffic` and a runtime API URL resolver.

Privacy & Security (prototype):
- This prototype stores minimal session state in `sessionStorage` only for demo.
- Do NOT use this prototype with identifiable patient data.

Folder structure: src/components, pages, layouts, services, hooks, types, data, assets.

License: Academic prototype.
