import "server-only"

import { X509Certificate } from "node:crypto"
import { checkServerIdentity } from "node:tls"

import { Agent, fetch, type RequestInit } from "undici"

/**
 * The one way to the backend: every call from this server goes through
 * `fetchBackend`. It uses Undici, the library behind Node's own `fetch`, because
 * only there can a call be told which certificate to trust.
 */

/** Something is wrong with our own settings. Its message is for the log. */
export class SettingsError extends Error {}

/** Throws when the backend can't be reached safely, before anything is sent. */
export async function fetchBackend(path: string, init: RequestInit) {
  const { address, certificate } = readSettings()
  const answer = await fetch(address + path, {
    ...init,
    // The backend never redirects. Following one could take a password elsewhere.
    redirect: "manual",
    dispatcher: agentFor(certificate),
  })
  // The same as the usual Response. Only Undici's own types are a little different.
  return answer as unknown as Response
}

function readSettings() {
  const address = process.env.BACKEND_URL?.trim().replace(/\/+$/, "")
  if (!address) throw new SettingsError("BACKEND_URL is not set.")

  const url = URL.canParse(address) ? new URL(address) : undefined
  if (url?.protocol !== "https:" && url?.protocol !== "http:") {
    throw new SettingsError("BACKEND_URL must start with https:// or http://.")
  }

  const certificate = readCertificate()
  if (url.protocol === "http:") {
    if (certificate) {
      throw new SettingsError(
        "BACKEND_CERT is set, so BACKEND_URL must start with https://."
      )
    }
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
    if (process.env.NODE_ENV === "production" && !local) {
      throw new SettingsError(
        "Refused to send passwords unencrypted: BACKEND_URL must start with https://."
      )
    }
  }
  return { address, certificate }
}

/** Undefined when BACKEND_CERT is not set. Accepts line breaks written as \n. */
function readCertificate() {
  const pem = process.env.BACKEND_CERT?.replaceAll("\\n", "\n")
    .replaceAll(/\\r|\r/g, "")
    .trim()
  if (!pem) return undefined

  const one =
    /^-----BEGIN CERTIFICATE-----\n[\w+/=\n]+\n-----END CERTIFICATE-----$/
  try {
    if (one.test(pem)) return new X509Certificate(pem)
  } catch {
    // Looks right, but can't be read.
  }
  throw new SettingsError(
    "BACKEND_CERT must be exactly one certificate as PEM text, from BEGIN CERTIFICATE to END CERTIFICATE."
  )
}

/** Kept between calls, so that they can share a connection. */
let current: { fingerprint?: string; agent: Agent } | undefined

function agentFor(certificate?: X509Certificate) {
  const fingerprint = certificate?.fingerprint256
  if (!current || current.fingerprint !== fingerprint) {
    current = {
      fingerprint,
      agent: new Agent({
        // Said outright, so that no setting of the machine can turn it off.
        connect: { rejectUnauthorized: true, ...only(certificate) },
      }),
    }
  }
  return current.agent
}

/** Trusts this certificate instead of the usual authorities, not next to them. */
function only(certificate?: X509Certificate) {
  if (!certificate) return {}
  return {
    ca: certificate.toString(),
    checkServerIdentity(...[host, shown]: Parameters<typeof checkServerIdentity>) {
      const wrongAddress = checkServerIdentity(host, shown)
      if (wrongAddress) return wrongAddress
      // Not even one that ours has signed.
      if (shown.raw.equals(certificate.raw)) return undefined
      return Object.assign(new Error("Not our certificate"), {
        code: "OTHER_CERTIFICATE",
      })
    },
  }
}
