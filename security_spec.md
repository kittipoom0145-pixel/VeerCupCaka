# Veer CupCaka Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Product Catalog (`/products/{productId}`)**: Non-PII menu items are readable by storefront visitors; only verified admins (`isAdmin()`) may create, update, or delete menu items. Prices must be positive numbers (`price > 0 && price <= 100000`), and `ingredients` is strictly bounded (`<= 8` items).
2. **Customer Orders (`/orders/{orderId}`)**: Contains customer PII (`customerName`, `phone`, `notes`).
   - Only signed-in, email-verified owners (`resource.data.customerUid == request.auth.uid`) or verified admins (`isAdmin()`) may read (`get` / `list`) orders.
   - New orders created on the storefront must start in `status == 'pending'`, match strict schema and size bounds, and enforce `createdAt == request.time` and `updatedAt == request.time`.
   - Updates are restricted to verified admins (`isAdmin()`), or cancelled by the authenticated order owner while still `pending`. Terminal states (`completed`, `cancelled`) cannot be altered except by `isAdmin()`.
3. **Contact Inquiries (`/inquiries/{inquiryId}`)**: Contains customer PII (`senderName`, `senderContact`, `messageText`). Only `isAdmin()` may read, update (`status`), or delete inquiries.
4. **Admin Registry (`/admins/{adminUid}`)**: Only `isAdmin()` may read/write admin records; users can never self-assign admin roles.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated `list` on `/orders` (PII scraping).
2. Signed-in non-admin `get` on another user's `/orders/{orderId}`.
3. Unverified email (`email_verified: false`) attempting admin actions even with admin email string.
4. Shadow field injection on `/orders` create (e.g. adding `"isPaid": true`).
5. Status shortcutting on `/orders` create (e.g. submitting `status: "completed"` instead of `"pending"`).
6. Timestamp spoofing on `/orders` create (sending client `createdAt` instead of `request.time`).
7. Quantity/price tampering (`quantity: -5` or `quantity: 9999`, or `totalPrice: 0`).
8. ID poisoning on document create (`orderId` > 128 chars or containing invalid symbols).
9. Self-escalation: non-admin creating `/admins/{myUid}` with `role: "owner"`.
10. Unbounded array injection on `/products` (`ingredients` > 8 items or non-string first element).
11. Modifying immutable `createdAt` or `customerUid` during an `/orders` update.
12. Non-admin deleting `/products/{productId}` or reading `/inquiries/{inquiryId}`.
