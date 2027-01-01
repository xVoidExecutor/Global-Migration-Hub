"use client"

import { Suspense, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { EnquireModal } from "@/components/enquire-modal"
import { BrandLogo } from "@/components/brand-logo"
import { ApplicantProfile } from "@/components/applicant-profile"
import type { Application } from "@/lib/admin/types"

type IconName =
  | "globe" | "passport" | "mail" | "phone" | "id" | "clock" | "calendar" | "building"
  | "plane" | "check" | "rejected" | "pending" | "shield" | "user" | "document" | "chat" | "alert"

// Realistic image icons live in /public/images/icons/<name>.svg
function Icon3D({ name, className = "size-full" }: { name: IconName; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/icons/${name}.svg`}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`${className} select-none object-contain`}
    />
  )
}

function TrackPageContent() {
  const searchParams = useSearchParams()
  const expectedCountry = searchParams.get("country") || ""
  const tokenParam = searchParams.get("token") || ""
  const passportParam = searchParams.get("passport") || ""
  const nationalIdParam = searchParams.get("nationalId") || ""
  const dobParam = searchParams.get("dob") || ""
  // Whichever identifier the user searched with (passport or national ID)
  const identifierParam = passportParam || nationalIdParam
  const identifierLabel = passportParam ? "passport number" : "national ID number"
  // A tracking-link token (admin-generated, shared directly with the applicant) grants
  // access on its own — no passport/NID or date of birth needed when it's present.
  // Without a token, both the identifier AND date of birth are required as before.
  const canSearch = !!tokenParam || (!!identifierParam && !!dobParam)

  const [result, setResult] = useState<Application | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (!canSearch) return
    let cancelled = false

    async function run() {
      setLoading(true)
      setError("")
      setHasSearched(false)
      try {
        const params = tokenParam
          ? new URLSearchParams({ token: tokenParam })
          : new URLSearchParams(passportParam ? { passport: passportParam } : { nationalId: nationalIdParam })
        if (!tokenParam) {
          params.set("dob", dobParam)
          if (expectedCountry) params.set("country", expectedCountry)
        }
        const res = await fetch(`/api/visa-status?${params.toString()}`)
        if (cancelled) return
        if (res.ok) {
          const app = (await res.json()) as Application
          setResult(app)
          // Fire-and-forget: lets the admin dashboard bell know this applicant is
          // viewing their status right now. Never blocks or affects the UI.
          fetch("/api/notifications/visit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ applicationId: app.id }),
          }).catch(() => {})
        } else {
          const body = await res.json().catch(() => null)
          setResult(null)
          if (res.status === 429) {
            setError("Too many attempts. Please wait a few minutes and try again.")
          } else if (tokenParam) {
            setError("This tracking link is invalid or has been revoked. Please ask your consultant for a new link.")
          } else if (body?.error === "country_mismatch" && expectedCountry) {
            setError(
              `No ${expectedCountry} application was found for that ${identifierLabel} and date of birth. Please check the country you applied for and try again.`,
            )
          } else {
            setError(`No record found for that ${identifierLabel} and date of birth. Please check and try again.`)
          }
        }
      } catch {
        if (!cancelled) {
          setResult(null)
          setError("Something went wrong. Please try again.")
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
          setHasSearched(true)
        }
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [canSearch, tokenParam, passportParam, nationalIdParam, dobParam, expectedCountry, identifierLabel])

  return (
    <main className={`relative min-h-screen overflow-x-hidden ${result ? "bg-white" : "bg-secondary"}`}>
      {/* Portal watermark — shown on the search / loading / not-found screens only.
          Hidden on the applicant profile (result) so that page is plain white. */}
      {!result && (
        <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <Image
            src="/images/track-watermark.webp"
            alt=""
            fill
            sizes="1280px"
            quality={60}
            className="object-cover opacity-[0.22]"
          />
          <div className="absolute inset-0 bg-secondary/80" />
        </div>
      )}

      {/* Header: dark navy bar, logo + full site name (Home Affairs style) */}
      {!result && (
      <header className="border-b-4 border-[#00698f] bg-[#002664] text-white">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3" aria-label="Global Migration Hub home">
            <BrandLogo tone="light" size="md" />
          </Link>
        </div>
      </header>
      )}

      {loading ? (
        <div className="mx-auto flex min-h-[calc(100vh-76px)] max-w-md animate-in flex-col items-center justify-center px-4 py-14 text-center fade-in-0 duration-500">
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
          <p className="mt-4 text-sm text-muted-foreground">
            Checking your {expectedCountry ? `${expectedCountry} ` : ""}application status…
          </p>
        </div>
      ) : result ? (
        <ApplicantProfile app={result} credentials={{ passport: passportParam || undefined, nationalId: nationalIdParam || undefined, dob: dobParam }} />
      ) : canSearch && hasSearched ? (
        <div className="mx-auto flex min-h-[calc(100vh-76px)] max-w-md animate-in flex-col items-center justify-center px-4 py-14 text-center fade-in-0 slide-in-from-bottom-4 duration-700 sm:px-6">
          <div className="flex size-16 items-center justify-center">
            <Icon3D name="alert" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-[#002664]">No application found</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-6 flex h-12 w-full items-center justify-center rounded-sm bg-[#002664] px-7 text-base font-semibold text-white transition hover:bg-[#00698f] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#00698f]"
          >
            Try Again
          </button>
        </div>
      ) : (
        <div className="mx-auto flex min-h-[calc(100vh-76px)] max-w-md animate-in flex-col items-center justify-center px-4 py-14 text-center fade-in-0 slide-in-from-bottom-4 duration-700 sm:px-6">
          <div className="flex size-16 items-center justify-center">
            <Icon3D name="shield" />
          </div>
          <h1 className="mt-5 text-3xl font-bold text-[#002664]">Track your application</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {expectedCountry
              ? `Check your ${expectedCountry} application status using your passport/national ID and date of birth.`
              : "Enter the passport number or national ID number used on your application, along with your date of birth, to view real-time status updates."}
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-8 flex h-12 w-full items-center justify-center rounded-sm bg-[#002664] px-7 text-base font-semibold text-white transition hover:bg-[#00698f] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#00698f]"
          >
            Check My Status
          </button>
          <p className="mt-5 flex items-start justify-center gap-2 text-center text-xs text-muted-foreground">
            <Icon3D name="shield" className="mt-0.5 size-5 shrink-0" />
            Bank-grade encryption on every lookup.
          </p>
        </div>
      )}

      <EnquireModal
        country={expectedCountry || undefined}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </main>
  )
}

export default function TrackPage() {
  return (
    <Suspense fallback={null}>
      <TrackPageContent />
    </Suspense>
  )
}
