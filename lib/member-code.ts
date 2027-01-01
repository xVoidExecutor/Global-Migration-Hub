// Server-only: unguessable code for the public member page opened by the card's QR.
import crypto from "crypto"

function sign(id: string) {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() || process.env.ADMIN_PASSWORD?.trim()
  if (!secret) return ""
  return crypto.createHmac("sha256", secret).update(`member:${id}`).digest("hex").slice(0, 24)
}

export function memberCode(id: string) {
  const sig = sign(id)
  return sig ? `${id}.${sig}` : undefined
}

export function memberIdFromCode(code: string) {
  const id = code.slice(0, code.lastIndexOf("."))
  return id && memberCode(id) === code ? id : null
}
