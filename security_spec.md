# Security Spec — Kretek Mahkota Bekasi Visitor Analytics

## Data Invariants
1. Zero PII is stored anywhere in Firestore (no names, phone numbers, addresses, emails, IP addresses, or user agents).
2. `/stats/summary` is the only allowed document ID inside `/stats`.
3. Every counter field is a non-negative integer (`>= 0`) and may only initialize at `0` or `1` and increment by at most `+1` per write.
4. `startedAt` (on `/stats/summary`) and `date` (on `/stats_daily/{dateKey}`) are immutable after creation and must match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`.
5. `updatedAt` must always equal server `request.time`.
6. Shadow/extra fields are strictly forbidden on both `create` and `update`.
7. Deletion of analytics records is always denied from clients.
8. Listing `/stats` is forbidden; listing `/stats_daily` explicitly checks `resource.data.date` format in the rule.

## Dirty Dozen Malicious Payloads (Must All Be Denied)
1. **Arbitrary Doc ID Poisoning**: Creating `/stats/evil_id_123456` instead of `/stats/summary`.
2. **Oversized ID Injection**: Writing to `/stats_daily/` with a 1KB string ID.
3. **Counter Spike Attack (Create)**: Creating `/stats/summary` with `totalVisits: 999999`.
4. **Counter Spike Attack (Update)**: Updating `/stats/summary` from `10` to `500`.
5. **Counter Decrement / Reset**: Updating `/stats/summary` `totalVisits` from `10` to `0`.
6. **Shadow / Ghost Field**: Adding `isAdmin: true` or `note: "hacked"` on create or update.
7. **Mutating Immutable Date**: Changing `startedAt` on `/stats/summary` or `date` on `/stats_daily/2026-12-20`.
8. **Spoofed Timestamp**: Sending a client-crafted `updatedAt` timestamp instead of `request.time`.
9. **Wrong Field Type**: Sending `totalVisits: "100"` (string) instead of integer.
10. **Date Key Mismatch**: Writing `date: "2020-01-01"` into `/stats_daily/2026-12-20`.
11. **Delete Analytics**: Attempting `deleteDoc` on `/stats/summary` or `/stats_daily/2026-12-20`.
12. **List `/stats` Scraping**: Attempting `getDocs(collection(db, "stats"))`.
