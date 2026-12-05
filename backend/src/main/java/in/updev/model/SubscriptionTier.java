package in.updev.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Represents a Document Organizer pricing and quota tier
 * (Freemium, Basic, Pro, or Max).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubscriptionTier {
    private String id;
    private String name;
    private String tagline;
    private int monthlyPriceUsd;
    private int annualPriceUsd;
    private long maxDocuments;
    private long maxStorageBytes;
    private boolean highlighted;
    private List<String> features;
}
