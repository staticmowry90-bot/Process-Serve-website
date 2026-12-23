# Security Specification — SouthernMaineProcessServe.com Analytics

## Phase 0: Data Invariants & Access Model

### Collections
1. `/page_views/{viewId}`
   - **Purpose**: Anonymous, append-only webpage visit log (zero PII: no IP addresses, names, emails, or user agents).
   - **Create**: Allowed for public website visitors so real page views are recorded without forcing visitors to sign in. Strictly enforced schema (`hasAll` + `hasOnly`), tight field lengths, regex-validated IDs and `dateKey`, enum-constrained `deviceType` & `screenBucket`, and mandatory server timestamp `createdAt == request.time`.
   - **Read (`get`, `list`)**: Restricted exclusively to verified site owner (`isAdmin()`). Public visitors and non-admin authenticated users cannot read or list any analytics records.
   - **Update**: Denied (`false`) — events are strictly immutable.
   - **Delete**: Restricted exclusively to verified site owner (`isAdmin()`).

2. `/admins/{adminId}`
   - **Purpose**: Optional secondary RBAC roster alongside verified bootstrapped owner email (`staticmowry90@gmail.com`).
   - **Get**: Allowed only for an authenticated user checking their own document (`request.auth.uid == adminId`) or an existing verified admin.
   - **List / Create / Update / Delete**: Denied (`false`) from client SDKs to prevent privilege escalation or user enumeration.

3. Catch-All (`/{document=**}`)
   - Default deny (`allow read, write: if false;`).

## Dirty Dozen Adversarial Payloads (Red Team Verification)
1. **Unauthenticated read of `/page_views`**: Must DENY (`isAdmin()` fails).
2. **Non-admin authenticated user listing `/page_views`**: Must DENY (`email.lower() != 'staticmowry90@gmail.com'` and no `/admins/{uid}` doc).
3. **Unverified email spoofing admin**: Must DENY (`email_verified == true` required).
4. **Updating an existing `/page_views/{id}` doc**: Must DENY (`allow update: if false`).
5. **Injecting arbitrary extra fields (e.g., `role: 'admin'`, `ip: '...'`) on create**: Must DENY (`hasOnly` rejects extra keys).
6. **Oversized string payload (`path` > 200 chars or `referrer` > 120 chars)**: Must DENY (`.size()` checks reject).
7. **Timestamp forgery (`createdAt` set to past/future client timestamp)**: Must DENY (`createdAt == request.time` required).
8. **Invalid `deviceType` or `screenBucket` enum value**: Must DENY (`in [...]` rejects).
9. **Malformed `dateKey` (e.g., `"2026-99-999"` or `"today"`)**: Must DENY (`size() == 10` and regex `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`).
10. **Path traversal or malformed `viewId` (e.g., `"../admins/x"` or 2-char ID)**: Must DENY (`isValidId(viewId)`).
11. **Self-promotion by writing to `/admins/{uid}`**: Must DENY (`allow create, update, delete: if false`).
12. **Reading or writing arbitrary undeclared collection `/test/connection` or `/users/123`**: Must DENY (catch-all rule).
