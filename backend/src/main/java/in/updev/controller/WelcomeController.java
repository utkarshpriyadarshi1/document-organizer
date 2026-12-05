package in.updev.controller;

import in.updev.config.AppConfigLoader;
import in.updev.service.HealthMetricsService;
import in.updev.service.PreferenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Serves the backend welcome landing page at '/' (HTML) and API index at '/api'.
 */
@RestController
@RequiredArgsConstructor
public class WelcomeController {

    private final HealthMetricsService healthMetricsService;

    /**
     * Root HTML Welcome Page for the Spring Boot service.
     */
    @GetMapping(value = "/", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> welcomeHtml() {
        Map<String, Object> health = healthMetricsService.getHealthSummary();
        String status = String.valueOf(health.getOrDefault("status", "UP"));
        String tier = PreferenceService.getSubscriptionTier().toUpperCase();
        String appName = escapeHtml(AppConfigLoader.getAppName());
        String subtitle = escapeHtml(AppConfigLoader.getSubtitle());
        String goal = escapeHtml(AppConfigLoader.getGoal());
        String version = escapeHtml(AppConfigLoader.getVersion());
        String statusColor = "UP".equals(status) ? "#10b981" : ("DEGRADED".equals(status) ? "#f59e0b" : "#f43f5e");

        String html = """
            <!DOCTYPE html>
            <html lang="en">
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <title>%s - Backend Service</title>
              <style>
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body {
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                  background: #020617;
                  color: #e2e8f0;
                  min-height: 100vh;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  padding: 24px;
                }
                .card {
                  max-width: 780px;
                  width: 100%%;
                  background: rgba(15, 23, 42, 0.85);
                  border: 1px solid #1e293b;
                  border-radius: 20px;
                  padding: 36px;
                  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
                }
                .badge-row { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 18px; }
                .badge {
                  font-size: 11px;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 0.06em;
                  padding: 4px 10px;
                  border-radius: 9999px;
                  background: rgba(99, 102, 241, 0.15);
                  color: #818cf8;
                  border: 1px solid rgba(99, 102, 241, 0.3);
                }
                .status-badge {
                  background: rgba(16, 185, 129, 0.12);
                  color: %s;
                  border-color: rgba(16, 185, 129, 0.3);
                }
                h1 {
                  font-size: 2rem;
                  font-weight: 800;
                  background: linear-gradient(to right, #ffffff, #94a3b8);
                  -webkit-background-clip: text;
                  -webkit-text-fill-color: transparent;
                  margin-bottom: 6px;
                }
                .subtitle { color: #818cf8; font-weight: 600; font-size: 0.95rem; margin-bottom: 12px; }
                .goal { color: #94a3b8; font-size: 0.9rem; line-height: 1.5; margin-bottom: 24px; }
                .grid {
                  display: grid;
                  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
                  gap: 12px;
                  margin-bottom: 24px;
                }
                .endpoint {
                  display: block;
                  text-decoration: none;
                  background: #0f172a;
                  border: 1px solid #1e293b;
                  border-radius: 12px;
                  padding: 14px;
                  transition: border-color 0.2s, transform 0.2s;
                }
                .endpoint:hover { border-color: #6366f1; transform: translateY(-2px); }
                .endpoint .path { font-family: monospace; color: #818cf8; font-size: 0.85rem; font-weight: 700; }
                .endpoint .desc { color: #94a3b8; font-size: 0.78rem; margin-top: 4px; }
                .footer {
                  border-top: 1px solid #1e293b;
                  padding-top: 16px;
                  display: flex;
                  justify-content: space-between;
                  font-size: 12px;
                  color: #64748b;
                }
              </style>
            </head>
            <body>
              <main class="card">
                <div class="badge-row">
                  <span class="badge status-badge">SERVICE %s</span>
                  <span class="badge">v%s</span>
                  <span class="badge">PLAN: %s</span>
                </div>
                <h1>%s Backend</h1>
                <p class="subtitle">%s</p>
                <p class="goal">%s</p>
                <div class="grid">
                  <a class="endpoint" href="/api">
                    <div class="path">GET /api</div>
                    <div class="desc">JSON Service Directory & Metadata</div>
                  </a>
                  <a class="endpoint" href="/api/health">
                    <div class="path">GET /api/health</div>
                    <div class="desc">Application & Database Health Probe</div>
                  </a>
                  <a class="endpoint" href="/api/metrics/dashboard">
                    <div class="path">GET /api/metrics/dashboard</div>
                    <div class="desc">Live JVM, HTTP & Storage Telemetry</div>
                  </a>
                  <a class="endpoint" href="/actuator/health">
                    <div class="path">GET /actuator/health</div>
                    <div class="desc">Spring Boot Actuator Probes</div>
                  </a>
                  <a class="endpoint" href="/api/tiers">
                    <div class="path">GET /api/tiers</div>
                    <div class="desc">Freemium / Basic / Pro / Max Tiers</div>
                  </a>
                  <a class="endpoint" href="/api/files/all">
                    <div class="path">GET /api/files/all</div>
                    <div class="desc">Indexed Document Registry</div>
                  </a>
                </div>
                <div class="footer">
                  <span>Spring Boot 3 + SQLite Local-First API</span>
                  <span>WebSocket Tunnel: ws://localhost:8080/progress</span>
                </div>
              </main>
            </body>
            </html>
            """.formatted(
                appName, statusColor, status, version, tier,
                appName, subtitle, goal
            );

        return ResponseEntity.ok(html);
    }

    /**
     * JSON Welcome & Service Directory endpoint at '/api'.
     */
    @GetMapping(value = "/api", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> welcomeJson() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("appName", AppConfigLoader.getAppName());
        body.put("heading", AppConfigLoader.getHeading());
        body.put("subtitle", AppConfigLoader.getSubtitle());
        body.put("goal", AppConfigLoader.getGoal());
        body.put("version", AppConfigLoader.getVersion());
        body.put("activeTier", PreferenceService.getSubscriptionTier());
        body.put("health", healthMetricsService.getHealthSummary());
        body.put("endpoints", Map.of(
            "health", "/api/health",
            "metricsDashboard", "/api/metrics/dashboard",
            "actuatorHealth", "/actuator/health",
            "tiers", "/api/tiers",
            "files", "/api/files/all",
            "categories", "/api/categories",
            "backup", "/api/backup/history"
        ));
        return ResponseEntity.ok(body);
    }

    private static String escapeHtml(String input) {
        if (input == null) return "";
        return input
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;");
    }
}
