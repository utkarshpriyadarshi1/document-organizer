# Scalability & Deployment Guide

This document describes how to package, deploy, and scale **Document Organizer** across native desktop platforms, mobile devices, containers, Kubernetes, cloud VMs, and serverless infrastructure.

---

## 1. Existing Native Desktop Packaging (Tauri v1.5)

Document Organizer utilizes a multi-step builder script to bundle the Java service and Tauri client:

1. **Verify Prerequisites:** Java JDK 17+, Maven 3.6+, Node.js 18+, and Rust/Cargo must be installed.
2. **Execute build runner:**
   - **Cross-Platform (Node.js):** `node builder/build.js`
   - **Windows:** `.\build.bat` (calls `builder/build.bat`)
   - **macOS/Linux:** `./build.sh` (calls `builder/build.sh`)
3. **Code Signing (Windows):**
   Run `PowerShell -ExecutionPolicy Bypass -File .\builder\setup-cert.ps1` to generate a local self-signed certificate and update `frontend/src-tauri/tauri.conf.json`.

---

## 2. Optional Deployment Topologies (`deployments/`)

### A. Docker Container (`deployments/docker/`)
- Multi-stage `Dockerfile.backend` (Maven + Temurin JRE 17 Alpine, non-root user, `/api/health` check).
- Multi-stage `Dockerfile.frontend` (Node 18 build -> Nginx Alpine with `/api/`, `/actuator/`, and `/progress` WebSocket reverse proxy).
- Run locally:
  ```bash
  docker compose -f deployments/docker/docker-compose.yml up -d --build
  ```

### B. Kubernetes Pod (`deployments/kubernetes/`)
- Includes `namespace.yaml`, `configmap.yaml`, `pvc.yaml`, `backend-deployment.yaml` (with `/actuator/health/liveness` & `/actuator/health/readiness` probes), `frontend-deployment.yaml`, `ingress.yaml`, and `kustomization.yaml`.
- Apply with:
  ```bash
  kubectl apply -k deployments/kubernetes/
  ```

### C. Cloud Server (`deployments/cloud-server/`)
- Automated Linux VM provisioning via `cloud-init.yaml`, `document-organizer.service` (systemd), `nginx-reverse-proxy.conf` (HTTPS/WebSocket), `.env.production.example`, and `deploy.sh`.

### D. Serverless (`deployments/serverless/`)
- `Dockerfile.lambda` packages Spring Boot 3 with AWS Lambda Web Adapter (`AWS_LWA_READINESS_CHECK_PATH=/api/health`).
- `template.yaml` (AWS SAM), `serverless.yml`, and `vercel.json` (edge SPA frontend).

### E. Separate WinUI 3 Native Desktop App (`deployments/winui3/`)
- Dedicated Windows App SDK (WinUI 3, .NET 8, C# / XAML) client with Mica backdrop, separate from Tauri.
- Publish standalone `.exe`:
  ```powershell
  dotnet publish deployments/winui3/DocumentOrganizer.WinUI3/DocumentOrganizer.WinUI3.csproj -c Release -r win-x64 -p:PublishSingleFile=true --self-contained true
  ```

### F. Native Android App in Kotlin (`deployments/android-kotlin/`)
- Jetpack Compose + Material 3 Android application targeting API 26–34 (`minSdk = 26`).
- Build APK / AAB:
  ```bash
  cd deployments/android-kotlin && ./gradlew assembleRelease
  ```

---

## 3. Database Scaling Guidelines
- **Standalone / Single-Pod:** SQLite (`file_metadata.db`) requires zero external database setup.
- **Multi-Replica / Cloud Scale:** Set `SPRING_DATASOURCE_URL` (and `SPRING_DATASOURCE_USERNAME` / `PASSWORD`) to a managed PostgreSQL instance; `DocumentOrganizerApplication` respects externally supplied datasource properties automatically.
