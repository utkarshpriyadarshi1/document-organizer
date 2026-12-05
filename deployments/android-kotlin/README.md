# Native Android App (Kotlin + Jetpack Compose) — Document Organizer

Native Material 3 Android client written in Kotlin + Jetpack Compose targeting Document Organizer's Spring Boot REST API.

## Prerequisites
- Android Studio Jellyfish / Koala (or Gradle 8.5+ with JDK 17)
- Android SDK 34 (`minSdk = 26`, Android 8.0+)

## Build Native Android Executable (`.apk` / `.aab`)

From `deployments/android-kotlin/`:

```bash
# Build debug APK (for emulator or USB device)
./gradlew assembleDebug

# Build release APK
./gradlew assembleRelease

# Build Google Play Android App Bundle (.aab)
./gradlew bundleRelease
```

Output locations:
- Debug APK: `app/build/outputs/apk/debug/app-debug.apk`
- Release APK: `app/build/outputs/apk/release/app-release-unsigned.apk`
- Release AAB: `app/build/outputs/bundle/release/app-release.aab`

## Connectivity
- Configured with `network_security_config.xml` allowing cleartext HTTP on `10.0.2.2:8080` (Android Emulator host loopback) and `localhost`.
- For physical Android devices on your LAN, update `ApiClient(baseUrl = "http://<YOUR_LAN_IP>:8080")`.
