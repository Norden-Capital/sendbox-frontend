# sendbox-frontend
The web interface for managing email templates, content and image generation, campaigns, email sending, mailbox warm-up, bounce checking, and deliverability monitoring.

## Running it locally

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values described below.
3. Start the app: `npm run dev`, then open http://localhost:3000

In development, http://localhost:3000/preview links to every page and state, and shows whether the backend is connected. It does not exist in production.

## Settings

| Name | What it is |
| --- | --- |
| `BACKEND_URL` | The address of the backend. In production it must start with `https://`, except on localhost. |
| `BACKEND_CERT` | The backend's own certificate, for a backend without a domain. See below. Leave it empty for `http` on localhost. |
| `PROXY_SECRET` | Proves to the backend that a request comes from this app. The same value as in the backend, at least 32 random characters. Only needed on Vercel. |

All of them are used on the server only. Never give them the `NEXT_PUBLIC_` prefix, and never commit their real values. On Vercel, set them under the project's environment variables and redeploy.

### The backend's certificate

A backend without a domain makes its own certificate. Paste it into `BACKEND_CERT` as PEM text, from `-----BEGIN CERTIFICATE-----` to `-----END CERTIFICATE-----`, with real line breaks or with `\n` written out. Never paste the private key.

The app then connects only if the backend shows exactly that certificate, it hasn't expired, and it names the address in `BACKEND_URL`. For an IP address, the certificate needs that address as a "subject alternative name" of type IP. When the backend gets a new certificate, change `BACKEND_CERT` as well and redeploy.

If the app can't connect, visitors see that SENDBOX isn't responding. The server's log says why:

| In the log | What is wrong |
| --- | --- |
| `DEPTH_ZERO_SELF_SIGNED_CERT` | The backend shows another certificate, or `BACKEND_CERT` is not set. |
| `ERR_TLS_CERT_ALTNAME_INVALID` | The certificate doesn't name the address in `BACKEND_URL`. |
| `CERT_HAS_EXPIRED` | The certificate is too old. |
| `ECONNREFUSED`, `UND_ERR_CONNECT_TIMEOUT` | The backend is off, or a firewall is in the way. |

## Talking to the backend

The browser only calls this app. `app/api` passes the calls it knows on to the backend, together with the visitor's address and cookies, and refuses everything else. Every call goes through `fetchBackend` in `lib/backendFetch.ts`, the only place that knows the address and the certificate.

- In the browser: `getApi`, `postApi` and the others from `lib/callApi.ts`. The signed-in pages use `api` and `useApi` from `components/app`, which also notice that a session ended.
- On the server: `apiFetch` from `lib/api.ts`
- On a page that needs a sign-in: put it in `app/(app)` and wrap it in `SignedInPage` from `components/app`
