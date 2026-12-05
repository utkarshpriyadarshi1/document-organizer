package in.updev.service;

import in.updev.model.BackupRecord;
import in.updev.repository.BackupRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import in.updev.config.StorageConfig;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Stream;

/**
 * Service managing physical storage cold backups and progress notification.
 */
@Service
@RequiredArgsConstructor
public class BackupService {

    private static final Logger log = LoggerFactory.getLogger(BackupService.class);

    private final BackupRepository backupRepository;
    private final BackupProgressHandler progressHandler;

    public List<BackupRecord> getAllBackups() {
        return backupRepository.findAll();
    }

    public String createBackup() {
        try {
            progressHandler.sendProgress("Backup started...");
            Path source = StorageConfig.getOrganizedDir();
            Path destination = StorageConfig.getBackupsDir().resolve("backup_" + System.currentTimeMillis());

            Files.createDirectories(destination);
            progressHandler.sendProgress("Created destination folder. Copying files...");
            copyFolder(source, destination);

            String backupRecordPath = "backups/" + destination.getFileName().toString();
            BackupRecord record = new BackupRecord(null, backupRecordPath, LocalDateTime.now(), "SUCCESS");
            backupRepository.save(record);

            progressHandler.sendProgress("Backup completed successfully.");
            return "Backup created at: " + backupRecordPath;
        } catch (Exception e) {
            log.error("Backup creation failed", e);
            progressHandler.sendProgress("Backup failed: " + e.getMessage());
            return "Backup failed: " + e.getMessage();
        }
    }

    /**
     * Recursively copy folder contents using try-with-resources to ensure
     * OS directory streams and file handles are safely closed on Windows.
     */
    private void copyFolder(Path source, Path destination) throws Exception {
        if (!Files.exists(source)) {
            return;
        }
        try (Stream<Path> stream = Files.walk(source)) {
            stream.forEach(file -> {
                try {
                    Path target = destination.resolve(source.relativize(file));
                    if (Files.isDirectory(file)) {
                        Files.createDirectories(target);
                    } else {
                        Files.copy(file, target, StandardCopyOption.REPLACE_EXISTING);
                    }
                } catch (Exception e) {
                    log.warn("Failed to copy file during backup: " + file, e);
                }
            });
        }
    }
}
