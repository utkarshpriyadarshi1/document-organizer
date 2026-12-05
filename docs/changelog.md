# Changelog

All notable changes to the **Document Organizer** project will be documented in this file.

---

## [1.0.24] - 2026-12-05

### Added
- **Application Health Metrics & Dashboard**:
  - Added `spring-boot-starter-actuator` (`/actuator/health`, `/actuator/health/liveness`, `/actuator/health/readiness`, `/actuator/metrics`) plus `RequestMetricsFilter`, `HealthMetricsService`, and `HealthMetricsController` (`/api/health`, `/api/metrics/dashboard`).
  - Added `HealthMetricsDashboard.jsx` under System Management with live JVM heap gauges, thread/CPU telemetry, SQLite ping latency, HTTP request/error counters, storage breakdown, and auto-refresh intervals.
- **Welcome Pages (Frontend & Backend)**:
  - Added `WelcomeController` serving an HTML welcome/status landing page at `GET /` and JSON service directory at `GET /api`.
  - Added `WelcomePage.jsx` in the React client with quick-launch cards, live connection/tier badges, and workspace KPIs.
- **Pricing & Subscription Tiers (`Freemium`, `Basic`, `Pro`, `Max`)**:
  - Added `SubscriptionTier` model and `TierController` (`/api/tiers`, `/api/tiers/current`, `/api/tiers/select`) persisted via `PreferenceService`.
  - Added `PricingTiers.jsx` with monthly/annual billing toggle, quota tracking, and plan switching.
- **Optional Deployments (`deployments/`)**:
  - **Docker**: Multi-stage `Dockerfile.backend`, `Dockerfile.frontend`, `nginx.conf`, and `docker-compose.yml`.
  - **Kubernetes**: `namespace`, `configmap`, `pvc`, `backend-deployment`, `frontend-deployment`, `ingress`, and `kustomization.yaml`.
  - **Cloud Server**: `cloud-init.yaml`, `document-organizer.service`, `nginx-reverse-proxy.conf`, `.env.production.example`, and `deploy.sh`.
  - **Serverless**: `Dockerfile.lambda`, AWS SAM `template.yaml`, `serverless.yml`, and `vercel.json`.
  - **WinUI 3 Native Windows Client**: Separate Windows App SDK (.NET 8 / C# / XAML) project under `deployments/winui3/`.
  - **Android Native Client (Kotlin)**: Jetpack Compose + Material 3 project under `deployments/android-kotlin/`.
- **Git Ignore Cleanup**: Deduplicated and updated `.gitignore` for build artifacts, crash dumps, local DBs/uploads, certificates, `.NET/WinUI3`, `Android/Gradle`, and `Serverless` outputs.

### Fixed & Stabilized
- **Workstation Explorer Crash Fix**: Resolved a fatal `TypeError: Cannot convert undefined or null to object` and missing `renderTreeNodes` reference when switching to the "Browse Workspace" tab. Implemented an explicit, recursive directory tree builder in `WorkstationExplorer.jsx` supporting nested folder traversal, leaf file listings, and Expand/Collapse All controls.
- **React Error Boundary**: Implemented `<ErrorBoundary>` in `frontend/src/components/common/ErrorBoundary.jsx` and wrapped both root and view containers to prevent application-wide white-screen crashes on uncaught render failures, providing a clean recovery fallback.
- **Windows File Descriptor Leak**: Resolved unclosed directory stream leaks in `BackupService.java` by wrapping `Files.walk(source)` in a try-with-resources statement, preventing Windows file lock exceptions.
- **JVM Heap Out-Of-Memory Prevention**: Refactored `generateFileHash` in `FileService.java` from `Files.readAllBytes(path)` into an 8KB streaming buffer (`InputStream`) computation, ensuring $O(1)$ constant heap footprint regardless of document size.

### Refactored & Modularized
- **Decomposed Monolithic Frontend**: Refactored the monolithic 2,241-line `App.jsx` into a modular, high-performance component hierarchy under `frontend/src/components/`:
  - `components/common/`: `ErrorBoundary.jsx`, `Toast.jsx`
  - `components/layout/`: `Header.jsx`, `Sidebar.jsx`
  - `components/search/`: `SearchRegistry.jsx`, `WorkstationExplorer.jsx`
  - `components/ingest/`: `IngestDocument.jsx`
  - `components/system/`: `WorkstationMonitor.jsx`, `CategoryMaster.jsx`, `BackupSync.jsx`, `WorkstationPreferences.jsx`
  - `components/modals/`: `HelpModal.jsx`, `LogsModal.jsx`
  - `context/`: `ToastContext.jsx`
  - `hooks/`: `useDebounce.js`
  - `utils/`: `translations.js`, `formatters.js`
- **Centralized Internationalization**: Extracted bilingual English and Hindi translation dictionaries to `utils/translations.js` with an interpolation helper function `translate(lang, key, params)`.

### Performance & User Experience Enhancements
- **Debounced Live Search**: Added `useDebounce` hook (300ms) with `AbortController` cancellation to eliminate keystroke request spam and network race conditions during live search queries.
- **Offline Mock Search**: Added client-side multi-filter evaluation in `SearchRegistry.jsx` when running in Mock Sandbox Mode (`backendConnected === false`), allowing seamless offline filtering.
- **Double-Submit Prevention & Loading Feedback**: Added disabled states and loading spinners to the Ingest form submit button, Clear Cache button, and Explorer file launch triggers.
- **Interactive Drag & Drop**: Enhanced document dropzone in `IngestDocument.jsx` with active drag-over visual feedback and file size previews.
- **Non-Blocking Toasts**: Replaced disruptive native blocking dialogs with a smooth floating `ToastContainer` delivering contextual success, warning, and error feedback.
- **Automated Verification Suite**: Added `frontend/test-verification.mjs` and npm script (`npm test`) verifying formatters, i18n interpolation, and directory tree hierarchy construction.

---

## [1.0.21] - 2026-06-23

### Refactored
- **Application Renaming**: Renamed application to **Document Organizer** across config files, build files, and docs.
- **Backend Relocation**: Relocated package structure from `org.sanchaya` to `in.updev` and updated all Java files.
- **Main Entry Class**: Replaced class `SanchayaApplication` with `DocumentOrganizerApplication`.
- **Database Directory Migration**: Standardized SQLite database path to `${user.home}/.documentorganizer/file_metadata.db` with auto-migration.
- **Theme Preferences Standardisation**: Unified theme `localStorage` persistence key namespaces to `document_organizer_theme`.

### Added
- **Developer Onboarding Automation**: Added one-click script utilities `setup.bat` and `setup.sh`.
- **Progress WebSocket Tracking**: Live terminal stream channel setup to monitor active backup operations directly in UI dashboard consoles.

### UI & Styling Updates
- **Premium Compact Sidebar**: Refactored dashboard sidebar layout to a narrow, high-density icon-only navigation scheme (`w-18`).
- **Iconography Standardisation**: Cleaned up layout buttons utilizing Font Awesome Free icons.
- **Telemetry Indicators**: Integrated real-time loopback API connection telemetry in the sidebar displaying status lights and service diagnostic tools.
- **Localization Expansion**: Fully bound dashboard sections, subtitles, search parameters, and category forms to dual English and Hindi locale translation mapping (`t(...)`).

### Fixed
- **Builder Cache OOM**: Resolved undefined `frontendDir` references in `builder/build.js`.
- **Version Bump Syncer**: Corrected `builder/increment_version.py` script.
