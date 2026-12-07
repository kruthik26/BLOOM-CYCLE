# Bloom Cycle — REST API Reference

Base URL: `/api`

## Health
- `GET /api/health` — Service health check.

## Authentication
- `POST /api/auth/register` — Register customer account (bcrypt hashed password).
- `POST /api/auth/login` — Authenticate and receive JWT.
- `POST /api/auth/forgot-password` — Generate password reset token.
- `GET /api/auth/me` — Get current authenticated user (`Authorization: Bearer <token>`).

## Catalogue
- `GET /api/catalog/products` — List products from PostgreSQL.
- `GET /api/catalog/events` — List event categories & decoration designs.
- `GET /api/catalog/impact` — List environmental impact records.
- `GET /api/catalog/portfolio` — List previous work portfolio items.

## Orders & Razorpay Payments
- `POST /api/orders/checkout` — Create order in `PENDING_PAYMENT` state and initialize Razorpay order.
- `POST /api/orders/verify-payment` — Verify Razorpay HMAC SHA-256 signature and mark order `PAID`.
- `POST /api/orders/webhook/razorpay` — Razorpay webhook handler (`x-razorpay-signature`).

## Bookings & Enquiries
- `POST /api/bookings` — Submit event decoration booking & quotation request.
- `POST /api/enquiries` — Submit customer contact enquiry.

## Bloom AI Studio
- `POST /api/ai/design` — Generate structured sustainable decoration plan via Gemini API (backend-only key).

## Admin (Requires `ADMIN` role JWT)
- `GET /api/admin/overview` — Dashboard KPIs.
- `GET /api/admin/orders` — List all orders & payment statuses.
- `PATCH /api/admin/orders/:id/status` — Update order status.
- `GET /api/admin/bookings` — List event booking requests.
- `POST /api/admin/bookings/:id/quotation` — Issue quotation for a booking.
- `POST /api/admin/impact` — Record verified monthly flower collection/reuse metrics.
- `POST /api/admin/portfolio` — Publish completed decoration project.
