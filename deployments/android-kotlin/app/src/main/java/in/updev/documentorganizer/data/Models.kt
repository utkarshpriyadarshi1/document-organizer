package in.updev.documentorganizer.data

data class FileItem(
    val id: Long,
    val fileName: String,
    val fileType: String,
    val fileSize: Long,
    val category: String,
    val subCategory: String,
    val description: String? = null
)

data class HealthSummary(
    val status: String,
    val version: String,
    val activeTier: String,
    val dbStatus: String,
    val dbLatencyMs: Long,
    val heapUsedMb: Long,
    val heapMaxMb: Long,
    val totalRequests: Long
)

data class PricingTier(
    val id: String,
    val name: String,
    val tagline: String,
    val monthlyPriceUsd: Int,
    val annualPriceUsd: Int,
    val quotaLabel: String
)
