# Email verification & branded auth email setup

The app ships a 6-digit OTP verification flow at `/verify-email` plus a branded
Supabase Auth confirmation template. Supabase still sends the email, so the
branded sender name and template must be configured in the Supabase Dashboard
once; repository code cannot change Supabase's sender address.

## App flow

1. `/register` creates the account through the existing `signUpWithPassword`
   server action (`lib/auth/actions.ts`, kept unchanged).
2. After a successful sign-up the form redirects to
   `/verify-email?email=…&sent=1`.
3. `/verify-email` accepts the 4-6 digit email OTP and calls
   `supabase.auth.verifyOtp({ email, token, type: "email" })` (falling back to
   `type: "signup"` for older projects). A successful check sets the session
   cookies and redirects to `/account`.
4. "Send a new code" calls `supabase.auth.resend({ type: "signup" })`.
5. The existing `/auth/confirm` route still handles one-click confirmation
   links (`code` or `token_hash` + `type`).

## Supabase Dashboard setup

1. **Confirm signup template**
   - Go to **Authentication → Email Templates → Confirm signup**.
   - Subject suggestion: `Your JUMP GRAPHICS verification code` (or include
     `{{ .Token }}` if your project's template editor supports it in the
     subject).
   - Paste the HTML from
     `supabase/email-templates/confirm-signup.html` (plain-text version:
     `supabase/email-templates/confirm-signup.txt`).
   - Save. The template uses `{{ .Token }}` for the 6-digit OTP and
     `{{ .ConfirmationURL }}` for the one-click link.

2. **OTP settings**
   - **Authentication → Providers → Email**: keep Email enabled and Email
     confirmations enabled.
   - Set **OTP length** to `6` and **OTP expiry** to `3600` seconds (or your
     preferred window). The app accepts 4-6 digits so a 6-digit config is
     recommended.
   - Make sure the email change/confirmation redirect URLs include your
     production and local URLs, e.g. `https://jump-graphics.vercel.app/auth/confirm`
     and `http://localhost:3000/auth/confirm`.

3. **Branded sender (custom SMTP)**
   - Supabase's default sender is a Supabase address
     (`noreply@mail.app.supabase.io`); this cannot be changed by app code.
   - To make mail appear from JUMP GRAPHICS, configure **Authentication →
     Emails → SMTP Settings** with a domain-verified provider (Resend,
     SendGrid, Postmark, Mailgun, Amazon SES, etc.).
   - Set the **Sender name** to `JUMP GRAPHICS` and the **Sender email** to an
     address on a domain you have verified with SPF/DKIM (for example
     `hello@your-verified-domain`). If you only have a Gmail SMTP account, the
     From address will still visibly contain the Gmail address; a verified
     custom domain is required for a fully branded sender.
   - Send a test signup after saving to confirm the email shows the JUMP
     GRAPHICS template, logo, 6-digit code and button.

## Notes

- The HTML template references the production logo at
  `https://jump-graphics.vercel.app/brand/logo.png`; update the URL if the
  production domain changes.
- Rate limits for sign-up, resend and OTP verification are controlled by
  Supabase Auth settings; the UI surfaces friendly messages for 429 responses.
- The OTP code is verified server-side in `lib/verification/actions.ts`; no
  OTP is stored in the browser or logs.
