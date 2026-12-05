package in.updev.controller;

import in.updev.service.HealthMetricsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * REST Controller exposing application health probes and real-time
 * JVM / HTTP / storage telemetry metrics.
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class HealthMetricsController {

    private final HealthMetricsService healthMetricsService;

    /**
     * Lightweight health endpoint for UI heartbeat checks and container probes.
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> getHealth() {
        Map<String, Object> health = healthMetricsService.getHealthSummary();
        int statusCode = "DOWN".equals(health.get("status")) ? 503 : 200;
        return ResponseEntity.status(statusCode).body(health);
    }

    /**
     * Full telemetry payload powering the Health & Metrics Dashboard.
     */
    @GetMapping("/metrics/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardMetrics() {
        return ResponseEntity.ok(healthMetricsService.getDashboardMetrics());
    }
}
