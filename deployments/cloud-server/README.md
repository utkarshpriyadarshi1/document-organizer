# Cloud Server Deployment — Document Organizer

Provision and run Document Organizer on any Linux cloud VM (AWS EC2, GCP Compute Engine, Azure VM, DigitalOcean Droplet, Hetzner).

## Included Files
- `cloud-init.yaml`: Automated VM setup (Java 17 JRE, Nginx, Certbot, UFW firewall).
- `document-organizer.service`: `systemd` service daemon with restart policies and path hardening.
- `nginx-reverse-proxy.conf`: Nginx configuration serving the React SPA and proxying `/api/`, `/actuator/`, and `/progress` WebSockets.
- `.env.production.example`: Environment template for SQLite or managed PostgreSQL.
- `deploy.sh`: Automated build-and-deploy script.

## Quick Setup

1. Copy `.env.production.example` to `/opt/document-organizer/.env.production` and customize database settings.
2. Run `./deployments/cloud-server/deploy.sh` on the target server (or copy build artifacts from CI).
3. Enable HTTPS TLS via Let's Encrypt:
   ```bash
   sudo certbot --nginx -d documents.example.com
   ```
4. Verify live health & metrics:
   ```bash
   curl https://documents.example.com/api/health
   ```
