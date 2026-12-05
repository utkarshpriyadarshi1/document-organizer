# Optional Deployment Targets — Document Organizer

Document Organizer supports **6 optional deployment topologies** under `deployments/` in addition to the default Tauri desktop shell (`frontend/src-tauri/`):

| # | Target | Location | Entry / Key Files |
|---|--------|----------|-------------------|
| 1 | **Docker Container** | [deployments/docker/](docker/) | `Dockerfile.backend`, `Dockerfile.frontend`, `docker-compose.yml` |
| 2 | **Kubernetes Pod** | [deployments/kubernetes/](kubernetes/) | `kustomization.yaml`, `backend-deployment.yaml`, `ingress.yaml`, `pvc.yaml` |
| 3 | **Cloud Server (VM)** | [deployments/cloud-server/](cloud-server/) | `cloud-init.yaml`, `document-organizer.service`, `nginx-reverse-proxy.conf`, `deploy.sh` |
| 4 | **Serverless** | [deployments/serverless/](serverless/) | `Dockerfile.lambda`, `template.yaml`, `serverless.yml`, `vercel.json` |
| 5 | **Native Desktop (Tauri + WinUI 3)** | [frontend/src-tauri/](../frontend/src-tauri/) & [deployments/winui3/](winui3/) | Existing Tauri v1.5 + separate Windows App SDK WinUI 3 C# project |
| 6 | **Native Android (Kotlin)** | [deployments/android-kotlin/](android-kotlin/) | Jetpack Compose + Material 3 Gradle project (`MainActivity.kt`) |
