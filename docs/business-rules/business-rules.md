# Business Rules

These rules are product and security constraints for JUMP GRAPHICS. Feature work must preserve them.

## Payments

- **EFT is the first payment method.**
- **Proof of payment is not verified payment.** Uploading or submitting proof of payment only records a claim. It never marks an order as paid.
- **Only a user with `payments.verify` may verify payment.** Payment verification is admin-only. Customer and designer roles must not be able to verify payments.
- **No card data is stored in the platform.** The platform must not persist card numbers, CVV values, or other cardholder data.

## Orders and revisions

- **Two revision rounds are included for eligible standard orders.** Eligibility and scope must be checked per order; this rule does not grant unlimited revisions.

## Data protection and access

- **Customer information must be protected.** Access is limited by role, ownership/assignment, and RLS; customer data must not be exposed to other customers or unrestricted designer accounts.
- **Designer access is role-restricted.** Designers only access the work and data explicitly assigned to them, and they do not receive administrative management permissions.

## QR and catalogue

- **There is no hosted QR menu product.** Do not build or offer a hosted digital menu.
- **The static QR code points to `/rate-card`.** The QR code must not be used to expose a hosted menu.
- **The Restaurant Menu Package is removed from the catalogue.** It must not appear in services, pricing, checkout, or marketing as an available package.
