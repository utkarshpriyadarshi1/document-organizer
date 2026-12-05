package in.updev.controller;

import in.updev.model.SubscriptionTier;
import in.updev.repository.FileMetadataRepository;
import in.updev.repository.FileRepository;
import in.updev.service.PreferenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller managing subscription pricing tiers (Freemium, Basic, Pro, Max)
 * and active workstation tier selection/quota reporting.
 */
@RestController
@RequestMapping("/api/tiers")
@RequiredArgsConstructor
public class TierController {

    private static final long GB = 1024L * 1024L * 1024L;

    public static final List<SubscriptionTier> TIER_CATALOG = List.of(
        new SubscriptionTier(
            "freemium",
            "Freemium",
            "Local-first personal document archiving",
            0,
            0,
            500L,
            2L * GB,
            false,
            List.of(
                "Up to 500 indexed documents",
                "2 GB local archive storage",
                "SHA-256 content deduplication",
                "Standard folder layout & bilingual UI (EN/HI)",
                "Standalone desktop (Tauri) + Mock Sandbox"
            )
        ),
        new SubscriptionTier(
            "basic",
            "Basic",
            "Power users with expanding personal libraries",
            9,
            90,
            5000L,
            25L * GB,
            false,
            List.of(
                "Up to 5,000 indexed documents",
                "25 GB local or LAN storage quota",
                "Custom folder layouts (Category & Chronological)",
                "Cold backup snapshots with WebSocket telemetry",
                "Priority community & email support"
            )
        ),
        new SubscriptionTier(
            "pro",
            "Pro",
            "Workstations, teams, and automated telemetry",
            29,
            290,
            50000L,
            250L * GB,
            true,
            List.of(
                "Up to 50,000 indexed documents",
                "250 GB local, LAN, or cloud volume storage",
                "Automated scheduled cold backups",
                "Real-time Health & Metrics Dashboard + Actuator",
                "Docker & Cloud Server deployment templates"
            )
        ),
        new SubscriptionTier(
            "max",
            "Max",
            "Unlimited enterprise scale across all platforms",
            79,
            790,
            -1L,
            -1L,
            false,
            List.of(
                "Unlimited indexed documents & storage",
                "Kubernetes multi-pod & Serverless Lambda adapters",
                "WinUI 3 native Windows & Kotlin Android clients",
                "Full execution audit log exports & PostgreSQL scale",
                "Dedicated SLA & enterprise configuration"
            )
        )
    );

    private final PreferenceService preferenceService;
    private final FileRepository fileRepository;
    private final FileMetadataRepository fileMetadataRepository;

    /**
     * Lists all available pricing tiers.
     */
    @GetMapping
    public ResponseEntity<List<SubscriptionTier>> getAllTiers() {
        return ResponseEntity.ok(TIER_CATALOG);
    }

    /**
     * Returns the currently selected tier along with live usage metrics against tier limits.
     */
    @GetMapping("/current")
    public ResponseEntity<Map<String, Object>> getCurrentTierStatus() {
        String activeTierId = PreferenceService.getSubscriptionTier();
        SubscriptionTier activeTier = TIER_CATALOG.stream()
            .filter(t -> t.getId().equalsIgnoreCase(activeTierId))
            .findFirst()
            .orElse(TIER_CATALOG.get(0));

        long documentsUsed = fileRepository.getAllFiles().size();
        long storageUsedBytes = fileMetadataRepository.findAll().stream()
            .mapToLong(in.updev.model.FileMetadata::getFileSize)
            .sum();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("activeTierId", activeTier.getId());
        response.put("activeTier", activeTier);
        response.put("documentsUsed", documentsUsed);
        response.put("storageUsedBytes", storageUsedBytes);
        response.put("tiers", TIER_CATALOG);
        return ResponseEntity.ok(response);
    }

    /**
     * Updates the active subscription tier in workstation preferences.
     */
    @PostMapping("/select")
    public ResponseEntity<?> selectTier(@RequestBody Map<String, String> payload) {
        String tierId = payload.get("tierId");
        if (tierId == null || tierId.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "tierId is required"));
        }

        SubscriptionTier matched = TIER_CATALOG.stream()
            .filter(t -> t.getId().equalsIgnoreCase(tierId.trim()))
            .findFirst()
            .orElse(null);

        if (matched == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Unknown subscription tier: " + tierId));
        }

        preferenceService.savePreferences(Map.of("subscriptionTier", matched.getId()));
        return ResponseEntity.ok(Map.of(
            "message", "Active tier updated to " + matched.getName(),
            "activeTierId", matched.getId(),
            "activeTier", matched
        ));
    }
}
