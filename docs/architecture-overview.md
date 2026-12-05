# Architecture Overview

This document outlines the architecture, data components, system topologies, storage layouts, and API interfaces for **Document Organizer**.

---

## High-Level Component Topology

Document Organizer is built on a hybrid desktop client-server architecture where both layers run locally on the user workstation:

```
┌───────────────────────────────────────┐
│        Desktop Tauri GUI (React)      │
└───────────────────┬───────────────────┘
                    │ REST API / WebSockets (localhost:8080)
                    ▼
┌───────────────────────────────────────┐
│     Local Spring Boot Backend (JVM)    │
└─────────┬───────────────────┬─────────┘
          │                   │
          ▼ SQL               ▼ IO
┌───────────────────┐   ┌───────────────────────┐
│   SQLite File     │   │ Organized Files Dir   │
│ (file_metadata.db)│   │ (organized/type/year) │
└───────────────────┘   └───────────────────────┘
```

1. **Frontend Client (Tauri + React + Tailwind CSS):**
   - Renders the desktop GUI shell using Tauri (Rust-based web container).
   - Structured into modular functional subcomponents:
     - **Header & Sidebar**: Persistent window titlebar, status pills, and compact icon-rail navigation.
     - **Search & Browse**:
       - `SearchRegistry`: Debounced (300ms) multi-criteria queries with AbortController cancellation and offline Mock Mode fallback.
       - `WorkstationExplorer`: Recursive tree navigation with expand/collapse all, file inspection, and direct OS launcher integration.
     - **Ingest Document**: Interactive drag-and-drop dropzone with size badges and double-submit protection.
     - **System Management**: Diagnostics (`WorkstationMonitor`), classification taxonomies (`CategoryMaster`), cold backups with live WebSocket telemetry (`BackupSync`), and physical path/cache management (`WorkstationPreferences`).
     - **Common Foundations**: Root and view `<ErrorBoundary>` guards, `<ToastProvider>` non-blocking alerts, and bilingual i18n (`utils/translations.js`).
   - Operates in an interactive **Mock Sandbox Mode** if the local JVM backend is unreachable.

2. **Backend Service (Spring Boot 3 + SQLite):**
   - Runs a lightweight JVM-based REST and WebSocket service locally on port `8080`.
   - Manages physical directory structures, metadata indexation, and memory-safe SHA-256 deduplication using 8KB buffered streaming.
   - Resource-safe recursive backups with try-with-resources stream closure for Windows compatibility.

---

## Frontend Architecture & Component Hierarchy

```text
frontend/src/
├── components/
│   ├── common/
│   │   ├── ErrorBoundary.jsx       # Catches exceptions with a clean reload fallback
│   │   └── Toast.jsx               # Floating toast notifications (success, warning, error)
│   ├── layout/
│   │   ├── Header.jsx              # Titlebar, theme toggle, language toggle, status pill
│   │   └── Sidebar.jsx             # Left navigation icon rail & backend pulse dot
│   ├── search/
│   │   ├── SearchRegistry.jsx      # Debounced search, filters, results list
│   │   └── WorkstationExplorer.jsx # Directory tree, node toggle, metadata viewer
│   ├── ingest/
│   │   └── IngestDocument.jsx      # Drag-and-drop zone, validation, loading button state
│   ├── system/
│   │   ├── WorkstationMonitor.jsx  # Disk space metrics, directory sizing, recent files
│   │   ├── CategoryMaster.jsx      # Category & Subcategory CRUD with inline confirmation
│   │   ├── BackupSync.jsx          # WebSocket cold backup pack with terminal stream
│   │   └── WorkstationPreferences.jsx # Storage paths, deduplication, auto-backup intervals
│   └── modals/
│       ├── HelpModal.jsx           # Cached Markdown guide viewer
│       └── LogsModal.jsx           # Filterable application execution logs
├── context/
│   └── ToastContext.jsx            # Global toast notifications context & hook
├── hooks/
│   └── useDebounce.js              # Generic debouncing hook for inputs
├── utils/
│   ├── translations.js             # English and Hindi i18n dictionaries
│   └── formatters.js               # Byte sizes, relative dates, file icon resolvers
├── App.jsx                         # Lean orchestrator component (< 450 lines)
├── main.jsx                        # Wrapped with ErrorBoundary & ToastProvider
└── index.css                       # Preserves all existing styles, animations & theme rules
```

---

## Operating Modes

Document Organizer operates in one of two modes based on loopback connectivity:

### 1. Live Local Mode
- **Condition:** Spring Boot server running on `http://localhost:8080`.
- **Capabilities:** Direct physical file ingestion, SHA-256 payload deduplication checks, database querying, and live workstation cold-backup tracking.

### 2. Mock Sandbox Mode
- **Condition:** Frontend client is open but local Spring Boot backend is offline.
- **Capabilities:** Automatic client-side fallback utilizing browser `localStorage` state. Allows visual interface testing, category taxonomy creation, mock file uploads, debounced search filtering across mock records, and simulated backup workflows without requiring a Java runtime.

---

## System Storage Layouts

### 1. Unified Local File Storage
All ingested documents are copied and structured inside a unified repository directory:
```text
organized/{file_extension}/{year}/{month}/{filename}
```
- The file type subdirectory (e.g., `pdf`, `png`) is derived using standard MIME inspection.
- Target year and month groups are determined using the file's last-modified timestamp.
- Path identifiers are stored **relatively** in the relational database, ensuring database portability across absolute workstation directories.

### 2. Streaming SHA-256 Content Deduplication
Before registering any file in disk storage, the backend executes the following:
1. Streams the file contents through an 8KB buffer into `MessageDigest.getInstance("SHA-256")`, keeping memory consumption at $O(1)$ constant overhead regardless of file size.
2. Queries the `file_metadata` database table for matching SHA-256 content signatures.
3. If matching records exist, it rejects the duplicate ingest, cleans up copied artifacts, and informs the client.

---

## API Reference Manual

The Tauri frontend communicates with the backend on `localhost:8080` using loopback REST API endpoints and WebSocket channels:

### 1. File Management API (`/api/files`)

* **Ingest a Document (Upload)**
  - **POST** `/api/files/upload`
  - **Request Content Type:** `multipart/form-data`
  - **Payload:**
    - `file` (MultipartFile): Document payload
    - `description` (String): Search description text
    - `category` (String): Classification category
    - `subCategory` (String): Classification subcategory
  - **Response:** `200 OK` on success, `500 Internal Server Error` on duplication or write failure.

* **Store Local File directly**
  - **POST** `/api/files/store-local`
  - **Parameters:** `filePath` (String)
  - **Response:** `200 OK` with target write path.

* **Retrieve All Ingested Files**
  - **GET** `/api/files/all`
  - **Response:** `200 OK` returning `List<FileInfo>` array.

* **Retrieve Recent Ingests**
  - **GET** `/api/files/recent`
  - **Response:** `200 OK` returning top 10 `List<FileInfo>` entries.

* **Search Indexed Files**
  - **GET** `/api/files/search`
  - **Parameters:**
    - `query` (String): Matches file names or descriptions
    - `category` (String, optional): Category filter
    - `subCategory` (String, optional): Subcategory filter
    - `fileType` (String, optional): Extension filter
    - `dateFrom` (Date, optional) / `dateTo` (Date, optional): Upload timeline boundaries
  - **Response:** `200 OK` returning filtered `List<FileInfo>` array.

* **Inspect Storage Telemetry**
  - **GET** `/api/files/storage-stats`
  - **Response:** `200 OK` with workspace storage byte sizes and path locations.

* **Clear Temporary Ingest Cache**
  - **POST** `/api/files/clear-cache`
  - **Response:** `200 OK` with deleted file count.

* **Open File Location on Desktop**
  - **POST** `/api/files/metadata/{id}/open-location`
  - **Response:** `200 OK` (opens the system file explorer highlighted on the file).

* **Launch / Run Local File**
  - **POST** `/api/files/metadata/{id}/run`
  - **Response:** `200 OK` (spawns the file in the operating system default handler).

### 2. Category Master API (`/api/categories`)

* **List Categories & Subcategories**
  - **GET** `/api/categories`
  - **Response:** `List<Category>` with nested `subCategories`.

* **Create Category**
  - **POST** `/api/categories`
  - **Parameters:** `name` (String)

* **Update Category**
  - **PUT** `/api/categories/{id}`
  - **Parameters:** `name` (String)

* **Delete Category**
  - **DELETE** `/api/categories/{id}`

* **Create Subcategory**
  - **POST** `/api/categories/{id}/subcategories`
  - **Parameters:** `name` (String)

* **Update Subcategory**
  - **PUT** `/api/categories/subcategories/{id}`
  - **Parameters:** `name` (String)

* **Delete Subcategory**
  - **DELETE** `/api/categories/subcategories/{id}`

### 3. System Backup API (`/api/backup`)

* **Retrieve Backup History**
  - **GET** `/api/backup/history`
  - **Response:** `200 OK` with JSON list of past `BackupRecord` items.

* **Start Cold Backup**
  - **POST** `/api/backup/create`
  - **Response:** `200 OK` returning backup target location.

* **WebSocket Progress Tunnel**
  - **Protocol:** WebSocket (`ws://localhost:8080/progress`)
  - **Payload:** Raw strings containing progress statuses streamed down from the file copier to the UI terminal shell.

### 4. Welcome, Health Metrics & Pricing Tiers API

* **Backend Welcome Landing & Service Directory**
  - **GET** `/` — HTML Welcome & Status Landing Page (`text/html`)
  - **GET** `/api` — JSON Service Directory & Metadata

* **Application Health & Telemetry**
  - **GET** `/api/health` — Database & Disk health probe (`200 OK` or `503 Service Unavailable`)
  - **GET** `/api/metrics/dashboard` — Live JVM heap/threads, HTTP request/latency, storage, and entity counts
  - **GET** `/actuator/health`, `/actuator/health/liveness`, `/actuator/health/readiness`, `/actuator/metrics` — Spring Boot Actuator endpoints

* **Subscription Tiers (`/api/tiers`)**
  - **GET** `/api/tiers` — Lists `Freemium`, `Basic`, `Pro`, and `Max` tiers
  - **GET** `/api/tiers/current` — Active tier and workspace usage vs quotas
  - **POST** `/api/tiers/select` — Switches active tier (`{ "tierId": "pro" }`)
