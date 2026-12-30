# KRDPASS Android Sample App

Reference Android app for **Sign in with KRDPASS**.

## Prerequisites

- A recent Android Studio (AGP 9 requires a 2025-or-newer release)
- JDK 21
- KRDPASS app on device/emulator
- Running backend (recommended: `server`)

See [`docs/BUILDING.md`](../docs/BUILDING.md#toolchain-pins) for toolchain pins.

## Step-by-Step Setup

1. Open this folder in Android Studio (or use Gradle from the CLI). The sample
   resolves `krd.pass:krdpass-auth:1.6.1` from Maven Central (pinned in
   `gradle/libs.versions.toml`). To build against a local SDK clone instead, use
   the Gradle composite-build override in `settings.gradle.kts`.

2. From this folder, create config file:

```bash
cp config.properties.example config.properties
```

   Edit `config.properties`:

```properties
backendUrl=https://your-backend.example.com
redirectUri=https://your-backend.example.com/_krdpass/oauth/callback
clientId=your-client-id
environment=development
```

   `environment` must be `development` or `production`; anything else fails the build.
   The `your-...example.com` placeholders build, but the app refuses to start with them.

3. For the server-mediated flow, run the reference backend: see `../server`.

   Set `DEMO_UNAUTHENTICATED_TOKEN_ROUTES=true` in the server's `.env` if you want
   the Refresh and Revoke buttons and the revoke half of Sign Out to work. Those
   routes are off by default and return 404, deliberately: they attach the server's
   `CLIENT_SECRET` to whatever token a caller posts. See `../server/README.md`.

   The app sets `usesCleartextTraffic="false"`, so a plain `http://10.0.2.2:3000`
   backend URL is blocked by the platform before the request leaves the app. Put the
   local backend behind HTTPS instead: an HTTPS dev tunnel is the shortest route, and
   `adb reverse tcp:3000 tcp:3000` lets a device reach a host-side listener once it
   serves HTTPS. Leave the flag off. A demo that ships cleartext is the wrong thing
   to copy into a production app.

4. Signing (required for sign-in to succeed):

```bash
cp key.properties.example key.properties   # then point it at the registered keystore
```

KRDPASS validates the calling app's signing certificate, so this app must be signed
with a keystore whose SHA-256 fingerprint is registered against the client. If
`key.properties` is missing the build uses the default debug keystore, which is **not**
registered, so sign-in then fails with `invalid_client`. See `key.properties.example`.

5. Run from Android Studio or Gradle:

```bash
./gradlew :app:assembleDebug
```

## Notes

- For cross-platform deployments, keep `redirectUri` host aligned with the app's registered Universal Link domain.
- Android completes callback through Intent result, but OAuth policy still requires `redirectUri`.

## Related Docs

- Android SDK README: https://github.com/ditkrg/krdpass-auth-sdk-android#readme
- Integration guide: `../docs/INTEGRATION.md`
- Toolchain pins: `../docs/BUILDING.md#toolchain-pins`
- Server reference: `../server/README.md`
