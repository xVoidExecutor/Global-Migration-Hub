"use client"

import { useEffect, useState } from "react"
import { FileText, Home, IdCard, Plane, User, X } from "lucide-react"
import { EmployerCard } from "@/components/employer-card"
import { formatCountry } from "@/lib/countries"
import { officialVisaName } from "@/lib/visa-official-names"
import { effectiveStage, type Application, type AppDocument } from "@/lib/admin/types"

type Tab = "profile" | "details" | "documents"

const STEPS = ["Submitted", "In review", "Documents verified", "Decision"]
const CARD = "rounded-3xl bg-white shadow-[0_8px_24px_rgba(0,38,100,0.08)]"

const fmtDate = (v?: string) =>
  v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""

const isPdf = (url: string) => url.startsWith("data:application/pdf") || /\.pdf(\?.*)?$/i.test(url)

export function ApplicantProfile({ app }: { app: Application }) {
  const [tab, setTab] = useState<Tab>("profile")
  const [sheet, setSheet] = useState<"card" | "employer" | null>(null)
  const [doc, setDoc] = useState<{ doc: AppDocument; title: string } | null>(null)
  const [origin, setOrigin] = useState("https://globalmigrationhub.com")
  useEffect(() => setOrigin(window.location.origin), [])
  useEffect(() => { window.scrollTo(0, 0) }, [tab])

  const stage = effectiveStage(app)
  const rejected = stage === "rejected"
  const index = stage === "rejected" ? 3 : stage
  const badge = rejected ? "Rejected" : index === 3 ? "Approved" : STEPS[index]
  const badgeTone = rejected ? "bg-red-100 text-red-800" : index === 3 ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"

  const memberId = `GMH-${app.id.replace(/\D/g, "").slice(-6).padStart(6, "0")}`
  const initials = app.fullName.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("")
  const visa = officialVisaName(app.destinationCountry, app.visaType || "") || "Visa application"
  const destination = app.destinationCountry ? formatCountry(app.destinationCountry) : "Destination"
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=0&data=${encodeURIComponent(app.memberCode ? `${origin}/member/${app.memberCode}` : `${origin}/track`)}`

  const form = app.formDetails ?? {}
  const address = [form.addressLine1, form.addressLine2, form.addressLine3, form.postcode].filter(Boolean).join(", ")
  const passport = app.passportNumber
    ? `•••• ${app.passportNumber.slice(-4)}${form.passportExpiryDate ? ` · expires ${fmtDate(form.passportExpiryDate)}` : ""}`
    : ""
  const extra = app.profileExtra ?? {}

  const docs = app.documents.map((d, i) => {
    const base = d.groupName?.trim() || d.name || "Document"
    const same = app.documents.filter((x) => (x.groupName?.trim() || x.name || "Document") === base)
    const title = same.length > 1 ? `${base} ${app.documents.slice(0, i + 1).filter((x) => same.includes(x)).length}` : base
    return { doc: d, title }
  })
  const available = docs.filter((d) => d.doc.dataUrl).length

  const avatar = (
    <div className="mx-auto flex size-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#dbe5f7] text-2xl font-bold text-[#002664]">
      {app.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={app.photoUrl} alt={app.fullName} className="size-full object-cover" />
      ) : (
        initials
      )}
    </div>
  )

  const rows = (items: [string, string | undefined][]) => (
    <dl className={`${CARD} divide-y divide-[#e8ecf3] px-6 py-2`}>
      {items.map(([label, value]) => (
        <div key={label} className="py-3">
          <dt className="font-semibold">{label}</dt>
          <dd className="break-words text-sm text-[#5b6475]">{value || "Not provided"}</dd>
        </div>
      ))}
    </dl>
  )

  const tile = (icon: React.ReactNode, title: string, sub: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className={`${CARD} min-w-0 p-5 text-left active:scale-[0.98]`}>
      <span className="text-[#002664]">{icon}</span>
      <span className="mt-4 block font-semibold">{title}</span>
      <span className="block truncate text-sm text-[#5b6475]">{sub}</span>
    </button>
  )

  const nav: [Tab, string, typeof Home][] = [
    ["profile", "Profile", Home],
    ["details", "Details", User],
    ["documents", "Documents", FileText],
  ]

  return (
    <div className="min-h-screen bg-[#eef2fa] pb-32 text-[#161b2b]">
      <header className="rounded-b-[2rem] bg-[#002664] px-6 pb-16 pt-9 text-center text-white">
        <div className="mx-auto max-w-md">
          {tab === "documents" ? (
            <>
              <h1 className="text-2xl font-bold">My documents</h1>
              <p className="mt-1 text-sm">Shared with you by our team</p>
            </>
          ) : (
            <>
              {avatar}
              <h1 className="mt-4 break-words text-2xl font-bold">{app.fullName}</h1>
              {tab === "details" ? (
                <p className="mt-1 break-words text-sm">{[app.email, app.phone].filter(Boolean).join(" · ")}</p>
              ) : (
                <div className="mt-3 rounded-2xl border border-dashed border-white/40 px-5 py-3 text-sm">
                  <div className="flex items-center gap-3 font-semibold">
                    <span>{app.nationality || "Home country"}</span>
                    <span className="flex-1 border-t border-dashed border-white/40" />
                    <Plane className="size-4 shrink-0 rotate-45" aria-hidden="true" />
                    <span className="flex-1 border-t border-dashed border-white/40" />
                    <span>{destination}</span>
                  </div>
                  <div className="mt-1 flex justify-between gap-3 text-xs text-white/75">
                    <span className="text-left">{visa}</span>
                    <span className="shrink-0">ID {memberId}</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </header>

      <main className="relative mx-auto -mt-10 max-w-md space-y-4 px-5">
        {tab === "profile" && (
          <>
            <section className={`${CARD} p-6`}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Application status</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeTone}`}>{badge}</span>
              </div>
              <ol className="mt-3">
                {STEPS.map((step, i) => (
                  <li key={step} className="relative flex items-center gap-3.5 py-2.5">
                    {i < 3 && <span className="absolute left-[7px] top-1/2 h-full w-0.5 bg-[#d6dce8]" />}
                    <span className={`relative size-4 rounded-full ${i <= index ? (rejected && i === 3 ? "bg-red-700" : "bg-[#002664]") : "bg-[#d6dce8]"}`} />
                    <span className={i === index ? "font-semibold" : ""}>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-1 text-sm text-[#5b6475]">{extra.updatedOn ? `Updated by our team: ${fmtDate(extra.updatedOn)}` : `Submitted on ${fmtDate(app.submittedAt)}`}</p>
              {app.statusNote && (
                <p className="mt-3 whitespace-pre-line rounded-2xl bg-[#eef2fa] p-3 text-sm">{app.statusNote}</p>
              )}
            </section>
            <div className="grid grid-cols-2 gap-4">
              {tile(<User />, "My details", "Passport, contact", () => setTab("details"))}
              {tile(<FileText />, "My documents", `${available} available`, () => setTab("documents"))}
              {tile(<IdCard />, "Member card", memberId, () => setSheet("card"))}
              {tile(<User />, "Employer", app.employerName || "Not assigned", () => app.employerName && setSheet("employer"))}
            </div>
          </>
        )}

        {tab === "details" && (
          <>
            {rows([
              ["Date of birth", fmtDate(app.dateOfBirth)],
              ["Nationality", app.nationality],
              ["Passport", passport],
              ["Address", address],
              ["Emergency contact", extra.emergencyContact],
            ])}
            {rows([
              ["Education", extra.education],
              ["Work experience", extra.workExperience],
              ["Language test", extra.languageTest],
            ])}
            <p className={`${CARD} px-6 py-5 text-sm text-[#5b6475]`}>To correct a detail, contact our team.</p>
          </>
        )}

        {tab === "documents" && (
          <>
            {docs.length > 0 && (
              <div className="grid grid-cols-2 gap-4">
                {docs.map(({ doc: d, title }) => (
                  <article key={d.id} className={`${CARD} flex min-w-0 flex-col p-3.5`}>
                    <div className="flex h-28 items-center justify-center rounded-2xl bg-[#eef2fa] text-[#002664]">
                      <FileText className="size-8" />
                    </div>
                    <h2 className="mt-3 break-words font-semibold leading-snug">{title}</h2>
                    <p className="mb-3 text-sm text-[#5b6475]">
                      {d.dataUrl ? (isPdf(d.dataUrl) ? "PDF" : "File") : "Pending"} · {fmtDate(d.addedAt)}
                    </p>
                    <button
                      type="button"
                      disabled={!d.dataUrl}
                      onClick={() => setDoc({ doc: d, title })}
                      className="mt-auto rounded-2xl border border-[#cfd5e2] py-3.5 text-sm font-semibold text-[#002664] disabled:opacity-40"
                    >
                      View / Download
                    </button>
                  </article>
                ))}
              </div>
            )}
            <p className={`${CARD} px-6 py-5 text-sm text-[#5b6475]`}>Something missing or wrong? Contact our team.</p>
          </>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className={`${CARD} mx-auto grid max-w-md grid-cols-3 gap-2 p-2`}>
          {nav.map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-xs font-semibold ${tab === id ? "bg-[#002664] text-white" : "text-[#5b6475]"}`}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </div>
      </nav>

      {(sheet || doc) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => { setSheet(null); setDoc(null) }}
        >
          <div className="max-h-[90vh] w-full max-w-sm overflow-auto rounded-3xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label="Close" onClick={() => { setSheet(null); setDoc(null) }} className="mb-2 ml-auto block p-1">
              <X className="size-5" />
            </button>

            {sheet === "card" && (
              <div className="overflow-hidden rounded-3xl bg-[#002664] text-center text-white">
                <div className="p-5">
                  <p className="font-bold">Global Migration Hub</p>
                  <p className="mb-4 text-xs text-white/70">Digital member card</p>
                  {avatar}
                  <p className="mt-3 break-words text-xl font-bold">{app.fullName}</p>
                  <p className="text-sm text-white/75">{memberId}</p>
                  <p className="mt-2 text-sm">{app.nationality} to {destination}</p>
                </div>
                <div className="border-t border-dashed border-white/40 bg-white p-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qr} alt="Member QR code" width={150} height={150} className="mx-auto" />
                  <p className="mt-2 text-xs text-[#5b6475]">Scan to view member details</p>
                </div>
              </div>
            )}

            {sheet === "employer" && app.employerName && (
              <EmployerCard name={app.employerName} logoUrl={app.employerLogoUrl} info={app.employerInfo ?? {}} />
            )}

            {doc?.doc.dataUrl && (
              <>
                <h2 className="mb-2 font-semibold">{doc.title}</h2>
                {isPdf(doc.doc.dataUrl) ? (
                  <embed src={doc.doc.dataUrl} type="application/pdf" className="h-[55vh] w-full" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={doc.doc.dataUrl} alt={doc.title} className="mx-auto max-h-[55vh] object-contain" />
                )}
                <a
                  href={doc.doc.dataUrl}
                  download={doc.title}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 block rounded-2xl bg-[#002664] py-3.5 text-center text-sm font-semibold text-white"
                >
                  Download
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
