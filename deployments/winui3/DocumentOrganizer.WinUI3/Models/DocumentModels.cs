using System.Text.Json.Serialization;

namespace DocumentOrganizer.WinUI3.Models;

public sealed class FileInfoDto
{
    [JsonPropertyName("id")]
    public long Id { get; set; }

    [JsonPropertyName("fileName")]
    public string FileName { get; set; } = string.Empty;

    [JsonPropertyName("fileType")]
    public string FileType { get; set; } = string.Empty;

    [JsonPropertyName("fileSize")]
    public long FileSize { get; set; }

    [JsonPropertyName("category")]
    public string Category { get; set; } = "General";

    [JsonPropertyName("subCategory")]
    public string SubCategory { get; set; } = "General";

    [JsonPropertyName("description")]
    public string? Description { get; set; }
}

public sealed class SubscriptionTierDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = "freemium";

    [JsonPropertyName("name")]
    public string Name { get; set; } = "Freemium";

    [JsonPropertyName("tagline")]
    public string Tagline { get; set; } = string.Empty;

    [JsonPropertyName("monthlyPriceUsd")]
    public int MonthlyPriceUsd { get; set; }

    [JsonPropertyName("annualPriceUsd")]
    public int AnnualPriceUsd { get; set; }

    [JsonPropertyName("maxDocuments")]
    public long MaxDocuments { get; set; }

    [JsonPropertyName("features")]
    public List<string> Features { get; set; } = new();
}

public sealed class HealthDashboardDto
{
    [JsonPropertyName("health")]
    public HealthSummaryDto? Health { get; set; }

    [JsonPropertyName("jvm")]
    public JvmMetricsDto? Jvm { get; set; }

    [JsonPropertyName("http")]
    public HttpMetricsDto? Http { get; set; }

    [JsonPropertyName("activeTier")]
    public string ActiveTier { get; set; } = "freemium";
}

public sealed class HealthSummaryDto
{
    [JsonPropertyName("status")]
    public string Status { get; set; } = "UNKNOWN";

    [JsonPropertyName("version")]
    public string Version { get; set; } = "1.0.24";

    [JsonPropertyName("uptimeMs")]
    public long UptimeMs { get; set; }
}

public sealed class JvmMetricsDto
{
    [JsonPropertyName("heapUsedBytes")]
    public long HeapUsedBytes { get; set; }

    [JsonPropertyName("heapMaxBytes")]
    public long HeapMaxBytes { get; set; }

    [JsonPropertyName("heapUtilizationPercent")]
    public double HeapUtilizationPercent { get; set; }

    [JsonPropertyName("activeThreads")]
    public int ActiveThreads { get; set; }
}

public sealed class HttpMetricsDto
{
    [JsonPropertyName("totalRequests")]
    public long TotalRequests { get; set; }

    [JsonPropertyName("errorRequests")]
    public long ErrorRequests { get; set; }

    [JsonPropertyName("averageLatencyMs")]
    public double AverageLatencyMs { get; set; }
}
