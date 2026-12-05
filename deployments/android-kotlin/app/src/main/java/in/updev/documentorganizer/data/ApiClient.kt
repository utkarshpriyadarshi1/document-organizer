package in.updev.documentorganizer.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/**
 * Lightweight zero-dependency REST client targeting the Spring Boot backend.
 * Uses 10.0.2.2:8080 by default for Android Emulator -> host loopback mapping.
 */
class ApiClient(private val baseUrl: String = "http://10.0.2.2:8080") {

    suspend fun fetchDashboardHealth(): HealthSummary = withContext(Dispatchers.IO) {
        val root = JSONObject(getJson("/api/metrics/dashboard"))
        val health = root.getJSONObject("health")
        val db = health.getJSONObject("database")
        val jvm = root.getJSONObject("jvm")
        val http = root.getJSONObject("http")

        HealthSummary(
            status = health.optString("status", "UP"),
            version = health.optString("version", "1.0.24"),
            activeTier = root.optString("activeTier", "freemium"),
            dbStatus = db.optString("status", "UP"),
            dbLatencyMs = db.optLong("latencyMs", 0L),
            heapUsedMb = jvm.optLong("heapUsedBytes", 0L) / (1024 * 1024),
            heapMaxMb = jvm.optLong("heapMaxBytes", 1L) / (1024 * 1024),
            totalRequests = http.optLong("totalRequests", 0L)
        )
    }

    suspend fun searchFiles(query: String): List<FileItem> = withContext(Dispatchers.IO) {
        val path = if (query.isBlank()) {
            "/api/files/all"
        } else {
            "/api/files/search?query=${URLEncoder.encode(query, "UTF-8")}"
        }
        val arr = JSONArray(getJson(path))
        List(arr.length()) { i ->
            val obj = arr.getJSONObject(i)
            FileItem(
                id = obj.optLong("id"),
                fileName = obj.optString("fileName"),
                fileType = obj.optString("fileType", "unknown"),
                fileSize = obj.optLong("fileSize", 0L),
                category = obj.optString("category", "General"),
                subCategory = obj.optString("subCategory", "General"),
                description = obj.optString("description", "")
            )
        }
    }

    suspend fun fetchTiers(): List<PricingTier> = withContext(Dispatchers.IO) {
        val arr = JSONArray(getJson("/api/tiers"))
        List(arr.length()) { i ->
            val obj = arr.getJSONObject(i)
            val maxDocs = obj.optLong("maxDocuments", -1L)
            val maxBytes = obj.optLong("maxStorageBytes", -1L)
            val quota = if (maxDocs < 0) "Unlimited docs & storage" else "$maxDocs docs / ${maxBytes / (1024 * 1024 * 1024)} GB"
            PricingTier(
                id = obj.getString("id"),
                name = obj.getString("name"),
                tagline = obj.getString("tagline"),
                monthlyPriceUsd = obj.getInt("monthlyPriceUsd"),
                annualPriceUsd = obj.getInt("annualPriceUsd"),
                quotaLabel = quota
            )
        }
    }

    suspend fun selectTier(tierId: String): Boolean = withContext(Dispatchers.IO) {
        val conn = (URL("$baseUrl/api/tiers/select").openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            setRequestProperty("Content-Type", "application/json")
            doOutput = true
            connectTimeout = 4000
            readTimeout = 4000
        }
        OutputStreamWriter(conn.outputStream).use {
            it.write("""{"tierId":"$tierId"}""")
        }
        conn.responseCode in 200..299
    }

    private fun getJson(path: String): String {
        val conn = (URL("$baseUrl$path").openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 4000
            readTimeout = 4000
        }
        return conn.inputStream.bufferedReader().use { it.readText() }
    }
}
