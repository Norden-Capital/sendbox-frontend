# sendbox-frontend
The web interface for managing email templates, content and image generation, campaigns, email sending, mailbox warm-up, bounce checking, and deliverability monitoring.

## Running it locally

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env.local` and set `BACKEND_URL` to the address of the backend.
3. Start the app: `npm run dev`, then open http://localhost:3000

The home page shows whether the backend is connected.

`BACKEND_URL` is used on the server only. Never give it the `NEXT_PUBLIC_` prefix, and never commit its real value. On Vercel, set it under the project's environment variables and redeploy.
