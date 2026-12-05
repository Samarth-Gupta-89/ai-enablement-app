# AI Enablement app

Next.js 16 + NextAuth (v4, Google provider) + Tailwind. Sign in with Google → 5-question AI proficiency quiz → Beginner / Medium / Advanced → game (placeholder).

## 1. Create the Google OAuth client (one-time, ~5 min)

1. Go to https://console.cloud.google.com/ and create (or pick) a project, e.g. "AI Enablement".
2. **Google Auth Platform → Branding** (older UI: "OAuth consent screen"): fill in app name, support email, developer email. Save.
3. **Audience**: choose **Internal** if everyone signs in with the organisation's Google Workspace (only org accounts can sign in, no Google review needed). Choose **External** only if outside Gmail users must sign in; while "Testing", add their emails as test users.
4. **Clients → Create client** (older UI: APIs & Services → Credentials → Create credentials → OAuth client ID):
   - Application type: **Web application**
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
   - When deployed, add the live URL too, e.g. `https://your-domain/api/auth/callback/google`.
5. Copy the **Client ID** and **Client secret**. Keep the secret private (don't paste it into chats or commit it).

## 2. Run it locally

```bash
npm install
cp .env.example .env.local      # then fill in the values
openssl rand -base64 32         # paste output as NEXTAUTH_SECRET
npm run dev                     # open http://localhost:3000
```

`.env.local` values:

| Key | Value |
|---|---|
| GOOGLE_CLIENT_ID | from step 1.5 |
| GOOGLE_CLIENT_SECRET | from step 1.5 |
| NEXTAUTH_SECRET | random string |
| NEXTAUTH_URL | `http://localhost:3000` (or the live URL) |
| ALLOWED_EMAIL_DOMAIN | optional, e.g. `sadhguru.org` to block other accounts |

## Where things are

- `src/lib/auth.ts`: Google sign-in config and domain restriction
- `src/lib/quiz.ts`: the 5 questions and scoring (0–5 Beginner, 6–10 Medium, 11–15 Advanced)
- `src/app/quiz`, `src/app/result`, `src/app/game`: pages (all require sign-in)
- `src/app/globals.css`: colours (purple, blue, red, yellow on white) and fonts (Times New Roman headings, Tahoma/Arial body)

## Known gaps

- Quiz results are stored only in the user's browser. No database yet, so admins can't see results.
- Questions are placeholders. Game is a placeholder.
