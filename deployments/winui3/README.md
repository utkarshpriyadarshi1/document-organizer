# WinUI 3 Native Windows Desktop Executable (Separate from Tauri)

This directory contains a dedicated **Windows App SDK (WinUI 3)** desktop client written in C# / XAML for Windows 10/11, separate from the cross-platform Tauri shell in `frontend/src-tauri/`.

## Prerequisites
- Windows 10 (1809+) or Windows 11
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) with the **Windows App SDK / Desktop Development** workload
- Visual Studio 2022 (optional, for XAML designer)

## Build Standalone `.exe` Executable

From `deployments/winui3/DocumentOrganizer.WinUI3/`:

```powershell
# x64 self-contained standalone executable
dotnet publish -c Release -r win-x64 -p:PublishSingleFile=true --self-contained true

# ARM64 self-contained standalone executable
dotnet publish -c Release -r win-arm64 -p:PublishSingleFile=true --self-contained true
```

The generated executable will be output at:
`bin/Release/net8.0-windows10.0.19041.0/win-x64/publish/DocumentOrganizer.WinUI3.exe`

## Architecture
- **Mica System Backdrop** native Windows 11 styling
- **NavigationView** covering Welcome, Search Index, Health & Metrics, and Pricing Tiers
- Connects to the local Spring Boot API at `http://localhost:8080`
