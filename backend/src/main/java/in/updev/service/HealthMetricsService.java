package in.updev.service;

import in.updev.config.AppConfigLoader;
import in.updev.config.RequestMetricsFilter;
import in.updev.config.StorageConfig;
import in.updev.repository.BackupRepository;
import in.updev.repository.CategoryRepository;
import in.updev.repository.FileMetadataRepository;
import in.updev.repository.FileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.io.File;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.MemoryUsage;
import java.lang.management.OperatingSystemMXBean;
import java.lang.management.RuntimeMXBean;
import java.lang.management.ThreadMXBean;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Service collecting real-time application health checks, JVM resource utilization,
 * HTTP latency metrics, and database/storage diagnostics.
 */
@Service
@RequiredArgsConstructor
public class HealthMetricsService {

    private final JdbcTemplate jdbcTemplate;
    private final RequestMetricsFilter requestMetricsFilter;
    private final FileRepository fileRepository;
    private final FileMetadataRepository fileMetadataRepository;
    private final CategoryRepository categoryRepository;
    private final BackupRepository backupRepository;

    /**
     * Checks database connectivity and returns health summary.
     */
    public Map<String, Object> getHealthSummary() {
        Map<String, Object> dbHealth = checkDatabaseHealth();
        boolean dbUp = "UP".equals(dbHealth.get("status"));

        File appHome = new File(StorageConfig.getAppHomePath());
        long freeSpace = appHome.getFreeSpace();
        long totalSpace = appHome.getTotalSpace();
        boolean diskOk = totalSpace == 0 || ((double) freeSpace / totalSpace) > 0.02;

        String overallStatus = (dbUp && diskOk) ? "UP" : (dbUp ? "DEGRADED" : "DOWN");

        RuntimeMXBean runtimeMX = ManagementFactory.getRuntimeMXBean();

        Map<String, Object> health = new LinkedHashMap<>();
        health.put("status", overallStatus);
        health.put("appName", AppConfigLoader.getAppName());
        health.put("version", AppConfigLoader.getVersion());
        health.put("activeTier", PreferenceService.getSubscriptionTier());
        health.put("uptimeMs", runtimeMX.getUptime());
        health.put("timestamp", Instant.now().toString());
        health.put("database", dbHealth);
        health.put("storage", Map.of(
            "status", diskOk ? "UP" : "LOW_DISK",
            "freeSpaceBytes", freeSpace,
            "totalSpaceBytes", totalSpace,
            "organizedPath", StorageConfig.getOrganizedDir().toString(),
            "uploadsPath", StorageConfig.getUploadsDir().toString()
        ));
        return health;
    }

    /**
     * Collects comprehensive telemetry for the Health & Metrics Dashboard.
     */
    public Map<String, Object> getDashboardMetrics() {
        MemoryMXBean memoryMX = ManagementFactory.getMemoryMXBean();
        MemoryUsage heap = memoryMX.getHeapMemoryUsage();
        MemoryUsage nonHeap = memoryMX.getNonHeapMemoryUsage();
        ThreadMXBean threadMX = ManagementFactory.getThreadMXBean();
        RuntimeMXBean runtimeMX = ManagementFactory.getRuntimeMXBean();
        OperatingSystemMXBean osMX = ManagementFactory.getOperatingSystemMXBean();

        long heapUsed = heap.getUsed();
        long heapMax = heap.getMax() > 0 ? heap.getMax() : Runtime.getRuntime().maxMemory();
        double heapUtil = heapMax > 0 ? Math.round(((double) heapUsed / heapMax) * 10000.0) / 100.0 : 0.0;

        Map<String, Object> jvm = new LinkedHashMap<>();
        jvm.put("heapUsedBytes", heapUsed);
        jvm.put("heapMaxBytes", heapMax);
        jvm.put("heapUtilizationPercent", heapUtil);
        jvm.put("nonHeapUsedBytes", nonHeap.getUsed());
        jvm.put("uptimeMs", runtimeMX.getUptime());
        jvm.put("activeThreads", threadMX.getThreadCount());
        jvm.put("peakThreads", threadMX.getPeakThreadCount());
        jvm.put("availableProcessors", osMX.getAvailableProcessors());
        jvm.put("systemLoadAverage", osMX.getSystemLoadAverage());
        jvm.put("javaVersion", System.getProperty("java.version"));
        jvm.put("osName", System.getProperty("os.name"));

        Map<String, Object> http = new LinkedHashMap<>();
        http.put("totalRequests", requestMetricsFilter.getTotalRequests());
        http.put("errorRequests", requestMetricsFilter.getErrorRequests());
        http.put("averageLatencyMs", requestMetricsFilter.getAverageLatencyMs());
        http.put("maxLatencyMs", requestMetricsFilter.getMaxLatencyMs());

        File organizedDir = StorageConfig.getOrganizedDir().toFile();
        File uploadsDir = StorageConfig.getUploadsDir().toFile();
        File backupsDir = StorageConfig.getBackupsDir().toFile();
        File homeDir = new File(StorageConfig.getAppHomePath());

        Map<String, Object> storage = new LinkedHashMap<>();
        storage.put("totalSpaceBytes", homeDir.getTotalSpace());
        storage.put("freeSpaceBytes", homeDir.getFreeSpace());
        storage.put("organizedSizeBytes", getFolderSize(organizedDir));
        storage.put("uploadsSizeBytes", getFolderSize(uploadsDir));
        storage.put("backupsSizeBytes", getFolderSize(backupsDir));

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("documents", fileRepository.getAllFiles().size());
        counts.put("metadataRecords", fileMetadataRepository.count());
        counts.put("categories", categoryRepository.count());
        counts.put("backups", backupRepository.count());

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("health", getHealthSummary());
        payload.put("jvm", jvm);
        payload.put("http", http);
        payload.put("storage", storage);
        payload.put("counts", counts);
        payload.put("activeTier", PreferenceService.getSubscriptionTier());
        return payload;
    }

    private Map<String, Object> checkDatabaseHealth() {
        long start = System.currentTimeMillis();
        try {
            Integer result = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            long latency = System.currentTimeMillis() - start;
            return Map.of(
                "status", (result != null && result == 1) ? "UP" : "DEGRADED",
                "engine", "SQLite / JPA",
                "latencyMs", latency
            );
        } catch (Exception e) {
            return Map.of(
                "status", "DOWN",
                "error", e.getMessage() != null ? e.getMessage() : "Database unreachable"
            );
        }
    }

    private long getFolderSize(File folder) {
        if (folder == null || !folder.exists()) return 0L;
        if (folder.isFile()) return folder.length();
        File[] files = folder.listFiles();
        if (files == null) return 0L;
        long total = 0L;
        for (File f : files) {
            total += f.isFile() ? f.length() : getFolderSize(f);
        }
        return total;
    }
}
