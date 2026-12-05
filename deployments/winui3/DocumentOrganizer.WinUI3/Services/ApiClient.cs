using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using DocumentOrganizer.WinUI3.Models;

namespace DocumentOrganizer.WinUI3.Services;

/// <summary>
/// HTTP client communicating with the local Spring Boot backend (localhost:8080).
/// </summary>
public sealed class ApiClient
{
    private readonly HttpClient _http;

    public ApiClient(string baseUrl = "http://localhost:8080")
    {
        _http = new HttpClient
        {
            BaseAddress = new Uri(baseUrl),
            Timeout = TimeSpan.FromSeconds(5)
        };
    }

    public async Task<HealthDashboardDto?> GetDashboardMetricsAsync()
    {
        return await _http.GetFromJsonAsync<HealthDashboardDto>("/api/metrics/dashboard");
    }

    public async Task<List<FileInfoDto>> SearchFilesAsync(string query)
    {
        var encoded = Uri.EscapeDataString(query ?? string.Empty);
        var url = string.IsNullOrWhiteSpace(encoded)
            ? "/api/files/all"
            : $"/api/files/search?query={encoded}";
        return await _http.GetFromJsonAsync<List<FileInfoDto>>(url) ?? new List<FileInfoDto>();
    }

    public async Task<List<SubscriptionTierDto>> GetTiersAsync()
    {
        return await _http.GetFromJsonAsync<List<SubscriptionTierDto>>("/api/tiers")
               ?? new List<SubscriptionTierDto>();
    }

    public async Task<bool> SelectTierAsync(string tierId)
    {
        var json = JsonSerializer.Serialize(new { tierId });
        using var content = new StringContent(json, Encoding.UTF8, "application/json");
        var res = await _http.PostAsync("/api/tiers/select", content);
        return res.IsSuccessStatusCode;
    }
}
