#!/usr/bin/env bash
set -euo pipefail

# Build & Deploy Script for Cloud Linux VMs
APP_DIR="/opt/document-organizer"
WEB_DIR="/var/www/document-organizer"

echo "[1/4] Building Spring Boot JAR..."
mvn -f backend/pom.xml clean package -DskipTests

echo "[2/4] Building Frontend Static Assets..."
(cd frontend && npm ci && npm run build)

echo "[3/4] Installing artifacts to ${APP_DIR} and ${WEB_DIR}..."
sudo mkdir -p "${APP_DIR}" "${WEB_DIR}"
sudo cp backend/target/document-organizer-*.jar "${APP_DIR}/app.jar"
sudo cp app.config.json "${APP_DIR}/app.config.json"
sudo cp -r frontend/dist/* "${WEB_DIR}/"
sudo cp deployments/cloud-server/document-organizer.service /etc/systemd/system/
sudo cp deployments/cloud-server/nginx-reverse-proxy.conf /etc/nginx/sites-available/document-organizer
sudo ln -sf /etc/nginx/sites-available/document-organizer /etc/nginx/sites-enabled/document-organizer

echo "[4/4] Restarting services..."
sudo systemctl daemon-reload
sudo systemctl enable --now document-organizer
sudo nginx -t && sudo systemctl reload nginx

echo "Cloud server deployment complete! Check health: curl -s http://127.0.0.1:8080/api/health"
