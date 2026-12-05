using DocumentOrganizer.WinUI3.Models;
using DocumentOrganizer.WinUI3.Services;
using Microsoft.UI.Composition.SystemBackdrops;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace DocumentOrganizer.WinUI3;

public sealed partial class MainWindow : Window
{
    private readonly ApiClient _api = new();

    public MainWindow()
    {
        InitializeComponent();
        SystemBackdrop = new MicaBackdrop { Kind = MicaKind.BaseAlt };
        _ = RefreshAllAsync();
    }

    private void NavView_SelectionChanged(NavigationView sender, NavigationViewSelectionChangedEventArgs args)
    {
        if (args.SelectedItem is not NavigationViewItem item) return;
        var tag = item.Tag?.ToString() ?? "welcome";

        WelcomePanel.Visibility = tag == "welcome" ? Visibility.Visible : Visibility.Collapsed;
        SearchPanel.Visibility = tag == "search" ? Visibility.Visible : Visibility.Collapsed;
        HealthPanel.Visibility = tag == "health" ? Visibility.Visible : Visibility.Collapsed;
        PricingPanel.Visibility = tag == "pricing" ? Visibility.Visible : Visibility.Collapsed;
    }

    private async void SyncButton_Click(object sender, RoutedEventArgs e)
    {
        await RefreshAllAsync();
    }

    private async void SearchButton_Click(object sender, RoutedEventArgs e)
    {
        try
        {
            var results = await _api.SearchFilesAsync(SearchInput.Text);
            FilesListView.ItemsSource = results;
        }
        catch (Exception ex)
        {
            ConnectionStatusText.Text = $"Search error: {ex.Message}";
        }
    }

    private async Task RefreshAllAsync()
    {
        try
        {
            var metrics = await _api.GetDashboardMetricsAsync();
            var files = await _api.SearchFilesAsync(string.Empty);
            var tiers = await _api.GetTiersAsync();

            FilesListView.ItemsSource = files;
            TiersListView.ItemsSource = tiers;

            if (metrics?.Health != null && metrics.Jvm != null && metrics.Http != null)
            {
                ConnectionStatusText.Text = $"Connected ({metrics.Health.Status} | Plan: {metrics.ActiveTier.ToUpperInvariant()})";
                HealthSummaryText.Text =
                    $"Status: {metrics.Health.Status} (v{metrics.Health.Version})\n" +
                    $"JVM Heap: {metrics.Jvm.HeapUsedBytes / 1024 / 1024} MB / {metrics.Jvm.HeapMaxBytes / 1024 / 1024} MB ({metrics.Jvm.HeapUtilizationPercent}%)\n" +
                    $"Active Threads: {metrics.Jvm.ActiveThreads}\n" +
                    $"HTTP Requests: {metrics.Http.TotalRequests} (Avg: {metrics.Http.AverageLatencyMs} ms, Errors: {metrics.Http.ErrorRequests})";
            }
        }
        catch
        {
            ConnectionStatusText.Text = "Backend Offline (Start Spring Boot on port 8080)";
            HealthSummaryText.Text = "Backend offline. Start Spring Boot service to inspect live JVM & SQLite telemetry.";
            TiersListView.ItemsSource = new List<SubscriptionTierDto>
            {
                new() { Id = "freemium", Name = "Freemium", Tagline = "Local-first personal archiving", MonthlyPriceUsd = 0 },
                new() { Id = "basic", Name = "Basic", Tagline = "Power users (25 GB quota)", MonthlyPriceUsd = 9 },
                new() { Id = "pro", Name = "Pro", Tagline = "Workstations & Health Telemetry", MonthlyPriceUsd = 29 },
                new() { Id = "max", Name = "Max", Tagline = "Unlimited Enterprise & Native Clients", MonthlyPriceUsd = 79 }
            };
        }
    }
}
