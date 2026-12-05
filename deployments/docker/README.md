# Docker Deployment — Document Organizer

Run the complete Spring Boot backend + React/Nginx web portal in isolated containers.

## Quick Start

From the repository root:

```bash
docker compose -f deployments/docker/docker-compose.yml up -d --build
```

- **Frontend Web Portal:** `http://localhost:3000`
- **Backend Welcome Page & API:** `http://localhost:8080`
- **Health Endpoint:** `http://localhost:8080/api/health`
- **Spring Actuator Probes:** `http://localhost:8080/actuator/health`

## Persistent Storage

SQLite metadata (`file_metadata.db`), `organized/`, `uploads/`, and `backups/` are stored in the named Docker volume `docorg_data` mounted at `/data/.documentorganizer`.

## Optional PostgreSQL Profile

To launch PostgreSQL alongside the stack for multi-user deployments:

```bash
docker compose -f deployments/docker/docker-compose.yml --profile postgres up -d
```

## Stop & Clean Up

```bash
docker compose -f deployments/docker/docker-compose.yml down
```
