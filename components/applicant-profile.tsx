"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Check, Download, FileText, Home, Plane, User, X } from "lucide-react"
import { BrandLogo } from "@/components/brand-logo"
import { PaymentSection, type PaymentCredentials } from "@/components/payment-section"
import { EmployerCard } from "@/components/employer-card"
import { formatCountry } from "@/lib/countries"
import { officialVisaName } from "@/lib/visa-official-names"
import { effectiveStage, type Application, type AppDocument } from "@/lib/admin/types"

type Tab = "profile" | "details" | "documents"

const STEPS = ["Submitted", "In review", "Documents verified", "Decision"]
const CARD = "rounded-3xl bg-white shadow-[0_8px_24px_rgba(0,38,100,0.08)]"

const fmtDate = (v?: string) =>
  v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""

const Icon = ({ name, className = "size-6" }: { name: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/images/icons/${name}.svg`} alt="" aria-hidden="true" className={`${className} shrink-0 object-contain`} />
)

const isImage = (url: string) => url.startsWith("data:image/") || /\.(png|jpe?g|gif|webp|avif|svg)(\?.*)?$/i.test(url)

const isPdf = (url: string) => url.startsWith("data:application/pdf") || /\.pdf(\?.*)?$/i.test(url)

export function ApplicantProfile({ app, credentials }: { app: Application; credentials: PaymentCredentials }) {
  const [note, setNote] = useState(false)
  const [unread, setUnread] = useState(false)
  const seenKey = `gmh_seen_note_${app.id}`
  useEffect(() => {
    if (!app.statusNote) return
    try { setUnread(localStorage.getItem(seenKey) !== app.statusNote) } catch { setUnread(true) }
  }, [app.statusNote, seenKey])
  const openNote = () => {
    setNote(true)
    setUnread(false)
    try { localStorage.setItem(seenKey, app.statusNote ?? "") } catch {}
  }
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
    ? `${app.passportNumber}${form.passportExpiryDate ? ` · expires ${fmtDate(form.passportExpiryDate)}` : ""}`
    : ""
  const extra = app.profileExtra ?? {}

  const groups = new Map<string, AppDocument[]>()
  for (const d of app.documents) {
    const key = d.groupName?.trim() || "Other"
    groups.set(key, [...(groups.get(key) ?? []), d])
  }
  const available = app.documents.filter((d) => d.dataUrl).length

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

  const rows = (items: [string, string | undefined, string][]) => (
    <dl className={`${CARD} divide-y divide-[#e8ecf3] px-6 py-2`}>
      {items.map(([label, value, icon]) => (
        <div key={label} className="flex items-center gap-3.5 py-3">
          <Icon name={icon} className="size-9" />
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#5b6475]">{label}</dt>
            <dd className="break-words font-semibold">{value || "Not provided"}</dd>
          </div>
        </div>
      ))}
    </dl>
  )

  const tile = (icon: React.ReactNode, title: string, sub: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className={`${CARD} min-w-0 p-5 text-left active:scale-[0.98]`}>
      {icon}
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
      <div className="border-b-4 border-[#00698f] bg-[#002664] px-4 py-3">
        <Link href="/" aria-label="Global Migration Hub home" className="mx-auto flex max-w-md">
          <BrandLogo tone="light" size="md" />
        </Link>
      </div>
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
              {!rejected && index >= 2 && (
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#1f7a3d]">
                  <Icon name="shield" className="size-4" /> Documents verified
                </span>
              )}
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
                    {i < 3 && <span className={`absolute left-[15px] top-1/2 h-full w-0.5 ${i < index ? "bg-[#1f7a3d]" : "bg-[#d6dce8]"}`} />}
                    <span className={`relative flex size-8 items-center justify-center rounded-full text-xs font-bold text-white ${rejected && i === 3 ? "bg-red-700" : i < index || index === 3 ? "bg-[#1f7a3d]" : i === index ? "bg-[#002664]" : "bg-[#b9c2d3]"}`}>
                      {i === index && index < 3 && <span className="absolute inset-0 animate-ping rounded-full bg-[#00698f]/50" />}
                      {rejected && i === 3 ? <X className="size-4" /> : i < index || index === 3 ? <Check className="size-4" /> : i + 1}
                    </span>
                    <span className={`flex-1 ${i === index ? "font-semibold" : ""}`}>{rejected && i === 3 ? "Rejected" : step}</span>
                    <span className="text-xs text-[#5b6475]">{rejected && i === 3 ? "Not approved" : i < index || index === 3 ? "Completed" : i === index ? "In progress" : "Not started"}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-1 text-sm text-[#5b6475]">{extra.updatedOn ? `Updated by our team: ${fmtDate(extra.updatedOn)}` : `Submitted on ${fmtDate(app.submittedAt)}`}</p>
              {app.statusNote && (
                <p className="mt-3 whitespace-pre-line rounded-2xl bg-[#eef2fa] p-3 text-sm">{app.statusNote}</p>
              )}
            </section>
            <div className="grid grid-cols-2 gap-4">
              {tile(<Icon name="user" className="size-10 animate-float" />, "My details", "Passport, contact", () => setTab("details"))}
              {tile(<Icon name="document" className="size-10 animate-float" />, "My documents", `${available} available`, () => setTab("documents"))}
              {tile(<Icon name="id" className="size-10 animate-float" />, "Member card", memberId, () => setSheet("card"))}
              {tile(<Icon name="building" className="size-10 animate-float" />, "Employer", app.employerName || "Not assigned", () => app.employerName && setSheet("employer"))}
            </div>
            {app.employerName && <EmployerCard name={app.employerName} logoUrl={app.employerLogoUrl} info={app.employerInfo ?? {}} />}
            <PaymentSection app={app} credentials={credentials} />
          </>
        )}

        {tab === "details" && (
          <>
            {rows([
              ["Passport No.", passport, "passport"],
              ["Passport type", app.passportType, "passport"],
              ["National ID", app.nationalId, "id"],
              ["Date of birth", fmtDate(app.dateOfBirth), "calendar"],
              ["Nationality", app.nationality, "globe"],
              ["Phone", app.phone, "phone"],
              ["Email", app.email, "mail"],
              ["Address", address, "building"],
              ["Emergency contact", extra.emergencyContact, "phone"],
            ])}
            {rows([
              ["Visa type", visa, "document"],
              ["Destination", destination, "plane"],
              ["App. ID", memberId, "id"],
              ["Submitted", fmtDate(app.submittedAt), "clock"],
              ...(app.travelDate ? [["Travel date", fmtDate(app.travelDate), "calendar"] as [string, string, string]] : []),
              ...(app.applyingMethod === "agency"
                ? ([["Agency name", app.agencyName, "building"], ["Agency ref. no.", app.agencyReferenceNo, "id"]] as [string, string, string][])
                : []),
            ])}
            {rows([
              ["Education", extra.education, "document"],
              ["Work experience", extra.workExperience, "building"],
              ["Language test", extra.languageTest, "chat"],
            ])}
            <p className={`${CARD} px-6 py-5 text-sm text-[#5b6475]`}>To correct a detail, contact our team.</p>
          </>
        )}

        {tab === "documents" && (
          <>
            {[...groups.entries()].map(([name, docs]) => (
              <section key={name} className={`${CARD} p-4`}>
                <h2 className="mb-3 flex items-center gap-2.5 font-bold text-[#002664]">
                  <Icon name="document" />
                  <span className="min-w-0 flex-1 break-words">{name}</span>
                  <span className="rounded-full bg-[#eef2fa] px-2.5 py-0.5 text-xs">{docs.length}</span>
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {docs.map((d, i) => {
                    const title = `Folio ${i + 1}`
                    return (
                      <button
                        key={d.id}
                        type="button"
                        disabled={!d.dataUrl}
                        onClick={() => setDoc({ doc: d, title: `${name} · ${title}` })}
                        className="flex aspect-[3/4] min-w-0 flex-col overflow-hidden rounded-2xl border border-[#dbe3ec] text-left active:scale-[0.98]"
                      >
                        <span className="relative flex w-full flex-1 items-center justify-center overflow-hidden bg-[#f3f6fa]">
                          {d.dataUrl && isImage(d.dataUrl) ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={d.dataUrl} alt={title} className="absolute inset-0 size-full object-cover" />
                          ) : (
                            <Icon name={d.dataUrl ? "document" : "pending"} className="size-14" />
                          )}
                        </span>
                        <span className="px-3 py-2 text-sm font-semibold">{title}</span>
                        <span className="px-3 pb-2 text-xs text-[#5b6475]">
                          {d.dataUrl ? (isPdf(d.dataUrl) ? "PDF · " : "") + fmtDate(d.addedAt) : "Pending upload"}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
            {app.documents.length === 0 && <p className={`${CARD} p-6 text-center text-sm`}>No documents have been added yet.</p>}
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

      <button
        type="button"
        onClick={openNote}
        aria-label="Message from your consultant"
        className="animate-float fixed bottom-28 right-4 z-40 flex size-14 items-center justify-center rounded-full bg-white shadow-xl ring-2 ring-[#002664]"
      >
        <Icon name="chat" className="size-8" />
        {unread && (
          <span className="absolute -right-0.5 -top-0.5 size-4">
            <span className="absolute inset-0 animate-ping rounded-full bg-red-500" />
            <span className="absolute inset-0.5 rounded-full bg-red-600" />
          </span>
        )}
      </button>

      {note && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/60" onClick={() => setNote(false)}>
          <div className="animate-pop-in mx-auto w-full max-w-md rounded-t-3xl bg-white p-6 pb-10">
            <p className="mb-3 flex items-center gap-2 font-bold"><Icon name="chat" /> Message from your consultant</p>
            <p className="whitespace-pre-line text-sm">{app.statusNote || "No messages yet."}</p>
          </div>
        </div>
      )}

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
                  <div className="flex flex-col items-center gap-2 py-10 text-sm text-[#5b6475]">
                    <Icon name="document" className="size-20" />
                    PDF file — download to view
                  </div>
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
                  <Download className="mr-2 inline size-4" />Download
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
