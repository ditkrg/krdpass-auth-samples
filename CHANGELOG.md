# Changelog

## [1.6.1] - 2026-12-30

### Changed

- **The reference server needs `KRD_ENVIRONMENT`** (`development` or `production`) and does not
  start without it. A request that names the other environment gets a 400.
- `expiresIn` from `/oauth/par` is how long the server still accepts that `state`.
- A refresh scope that shares nothing with the granted scope is rejected without calling CAS.
- All samples use the 1.6.1 SDKs.

### Fixed

- The server loads the signing keys before it spends a refresh token, and revokes tokens it
  refuses to deliver.
- A refresh or user info response that arrives after sign-out no longer signs the user back in.
- The Flutter sample installs again. Its lockfile named a commit that no longer exists.
- A script error in the Postman collection.

## [1.6.0] - 2026-08-18

Initial release.
