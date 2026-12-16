# Security Specification (Phase 0)

## 1. Data Invariants
1. **Gift Ownership & Approval**: A gift document in `/gifts/{giftId}` can only be created by an email-verified signed-in user with `customerUid == request.auth.uid` and `status == 'pending'`. Only a verified Admin (`wakilzzman@gmail.com` or an existing `/admins/{uid}` member) may transition `status` to `'approved'` or `'rejected'`.
2. **PII Isolation**: `/gifts/{giftId}` must never store PII (`bkashSender`, `trxId`, `whatsapp`, `customerEmail`). Those payment and contact fields live exclusively in `/orders/{orderId}`, which can only be read (`get`/`list`) by the order owner (`customerUid == request.auth.uid`) or an Admin.
3. **Atomic Gift + Order Link**: An `/orders/{orderId}` document cannot be created unless its referenced `/gifts/{giftId}` exists or is created atomically in the same batch (`existsAfter`).
4. **Immutable Audit Fields & Server Timestamps**: `customerUid`, `giftId`, and `createdAt` are immutable after creation, and `createdAt`/`updatedAt` must equal `request.time`.
5. **No Blanket List Scraping**: Non-admin users can only `list` `/gifts` and `/orders` where `resource.data.customerUid == request.auth.uid`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated create on `/gifts/g1`.
2. Verified user creating `/gifts/g1` with `customerUid` spoofed to another user's UID.
3. Verified user creating `/gifts/g1` with `status: 'approved'` directly (bypassing payment review).
4. Verified user creating `/gifts/g1` with an extra shadow field `isVerified: true` (rejected by `hasOnly`).
5. Verified user updating `/gifts/g1` to set `status: 'approved'` after creation.
6. Non-admin reading `/orders/o1` owned by a different user (`PII` protection).
7. Non-admin running an unscoped `list` query on `/orders` without `where('customerUid', '==', uid)`.
8. Verified user creating `/orders/o1` referencing a non-existent `giftId` (`existsAfter` check fails).
9. Verified user creating `/gifts/invalid..id` or a 500-char ID (rejected by `isValidId`).
10. Verified user creating `/gifts/g1` with client-forged timestamp instead of `serverTimestamp()` (`request.time`).
11. Unverified-email user (`email_verified: false`) attempting admin access or write.
12. Non-admin trying to create `/admins/{myUid}` to self-escalate privileges.
