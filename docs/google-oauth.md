# Google OAuth setup

Google sign-in is optional. Email/password authentication continues to work when the Google credentials are absent.

## 1. Create Google OAuth credentials

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Select or create a project.
3. Configure the OAuth consent screen / Google Auth Platform branding and audience.
4. Create an OAuth client ID with application type **Web application**.
5. Add the local authorized JavaScript origin: `http://localhost:3000`.
6. Add the authorized redirect URI: `http://localhost:3000/api/auth/callback/google`.
7. For production, add the production origin and exact callback URI, for example `https://app.example.com/api/auth/callback/google`.

Google may require the consent screen to be configured and the app published or test users added before sign-in is available to everyone.

## 2. Configure Nextbase

Set these values in the local `.env` file:

```env
AUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

Restart the Next.js development server after changing environment variables. The Google sign-in button appears only when both Google variables are present. Keep the client secret server-side and never prefix it with `NEXT_PUBLIC_`.

## 3. Verify

-   Visit `/login` and `/register`.
-   Select **Continue with Google**.
-   Complete Google's consent flow and verify that the browser returns to `/dashboard`.
-   Confirm that the user and OAuth account are persisted in PostgreSQL.
-   Test an existing email/password account with the same Google email. Account linking is deliberately not enabled automatically; Auth.js may require the user to authenticate through the original method first. Do not enable dangerous email-based account linking just to bypass this protection.

The provider is configured with the standard Auth.js Google provider and uses the existing Prisma adapter. Sessions remain JWT-based because Credentials authentication is still enabled.
