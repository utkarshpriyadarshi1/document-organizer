package in.updev.documentorganizer

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import in.updev.documentorganizer.data.*
import in.updev.documentorganizer.ui.theme.DocumentOrganizerTheme
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    private val apiClient = ApiClient()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            DocumentOrganizerTheme {
                DocumentOrganizerApp(apiClient)
            }
        }
    }
}

@Composable
fun DocumentOrganizerApp(apiClient: ApiClient) {
    var selectedTab by remember { mutableStateOf(0) }
    var health by remember { mutableStateOf<HealthSummary?>(null) }
    var files by remember { mutableStateOf<List<FileItem>>(emptyList()) }
    var tiers by remember {
        mutableStateOf(
            listOf(
                PricingTier("freemium", "Freemium", "Local-first archiving", 0, 0, "500 docs / 2 GB"),
                PricingTier("basic", "Basic", "Power users", 9, 90, "5,000 docs / 25 GB"),
                PricingTier("pro", "Pro", "Workstations & Telemetry", 29, 290, "50,000 docs / 250 GB"),
                PricingTier("max", "Max", "Unlimited Enterprise", 79, 790, "Unlimited docs & storage")
            )
        )
    }
    var activeTier by remember { mutableStateOf("freemium") }
    var searchQuery by remember { mutableStateOf("") }
    var offlineMode by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    fun refreshAll() {
        scope.launch {
            try {
                health = apiClient.fetchDashboardHealth()
                activeTier = health?.activeTier ?: "freemium"
                files = apiClient.searchFiles(searchQuery)
                tiers = apiClient.fetchTiers()
                offlineMode = false
            } catch (_: Exception) {
                offlineMode = true
            }
        }
    }

    LaunchedEffect(Unit) { refreshAll() }

    Scaffold(
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    icon = { Icon(Icons.Default.Home, contentDescription = "Welcome") },
                    label = { Text("Welcome") }
                )
                NavigationBarItem(
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    icon = { Icon(Icons.Default.Search, contentDescription = "Search") },
                    label = { Text("Search") }
                )
                NavigationBarItem(
                    selected = selectedTab == 2,
                    onClick = { selectedTab = 2 },
                    icon = { Icon(Icons.Default.Favorite, contentDescription = "Health") },
                    label = { Text("Health") }
                )
                NavigationBarItem(
                    selected = selectedTab == 3,
                    onClick = { selectedTab = 3 },
                    icon = { Icon(Icons.Default.Star, contentDescription = "Plans") },
                    label = { Text("Plans") }
                )
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .padding(padding)
                .padding(16.dp)
                .fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            when (selectedTab) {
                0 -> {
                    Text("Document Organizer", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                    Text("Store once, find anytime", color = MaterialTheme.colorScheme.primary)
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Connection: ${if (offlineMode) "Offline (Mock)" else "Live Backend"}")
                            Text("Active Tier: ${activeTier.uppercase()}")
                            Text("Indexed Files: ${files.size}")
                            Button(onClick = { refreshAll() }) { Text("Sync Now") }
                        }
                    }
                }
                1 -> {
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = {
                            searchQuery = it
                            refreshAll()
                        },
                        label = { Text("Search documents") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(files) { file ->
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Column(Modifier.padding(12.dp)) {
                                    Text(file.fileName, fontWeight = FontWeight.Bold)
                                    Text("${file.category} / ${file.subCategory}", style = MaterialTheme.typography.bodySmall)
                                }
                            }
                        }
                    }
                }
                2 -> {
                    Text("Health & Metrics", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Service Status: ${health?.status ?: "OFFLINE"}")
                            Text("Database: ${health?.dbStatus ?: "-"} (${health?.dbLatencyMs ?: 0} ms)")
                            Text("JVM Heap: ${health?.heapUsedMb ?: 0} / ${health?.heapMaxMb ?: 0} MB")
                            Text("Total HTTP Requests: ${health?.totalRequests ?: 0}")
                        }
                    }
                }
                3 -> {
                    Text("Plans & Pricing Tiers", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(tiers) { tier ->
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text("${tier.name} — $${tier.monthlyPriceUsd}/mo", fontWeight = FontWeight.Bold)
                                    Text(tier.tagline, style = MaterialTheme.typography.bodySmall)
                                    Text(tier.quotaLabel, color = MaterialTheme.colorScheme.primary)
                                    Button(
                                        enabled = tier.id != activeTier,
                                        onClick = {
                                            scope.launch {
                                                if (!offlineMode) apiClient.selectTier(tier.id)
                                                activeTier = tier.id
                                            }
                                        }
                                    ) {
                                        Text(if (tier.id == activeTier) "Current Plan" else "Select ${tier.name}")
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
