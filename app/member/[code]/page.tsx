import type { Metadata } from "next"
import Link from "next/link"
import { getRedis } from "@/lib/admin/redis"
import { memberIdFromCode } from "@/lib/member-code"
import { effectiveStage, STAGE_LABELS, type Application } from "@/lib/admin/types"
import { formatCountry } from "@/lib/countries"
import { officialVisaName } from "@/lib/visa-official-names"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Member details | Global Migration Hub", robots: { index: false, follow: false } }

const SITE = "https://globalmigrationhub.com"

export default async function MemberPage({ params }: { params: Promise<{ code: string }> }) {
  const id = memberIdFromCode(decodeURIComponent((await params).code))
  let app: Application | undefined
  if (id) {
    const raw = await (await getRedis()).get("gmh:applications")
    app = (raw ? (JSON.parse(raw) as Application[]) : []).find((a) => a.id === id)
  }
  const stage = app ? effectiveStage(app) : null

  return (
    <main className="min-h-screen bg-[#eef2fa] px-5 py-8 text-[#161b2b]">
      <div className="mx-auto max-w-sm overflow-hidden rounded-3xl bg-white shadow-lg">
        <div className="bg-[#002664] p-6 text-center text-white">
          <p className="text-lg font-bold">Global Migration Hub</p>
          <h1 className="mt-3 break-words text-2xl font-bold">{app ? app.fullName : "Member not found"}</h1>
        </div>
        {app && (
          <dl className="divide-y divide-[#e8ecf3] px-6 py-2">
            {[
              ["Member ID", `GMH-${app.id.replace(/\D/g, "").slice(-6).padStart(6, "0")}`],
              ["Nationality", app.nationality],
              ["Destination", app.destinationCountry && formatCountry(app.destinationCountry)],
              ["Visa type", officialVisaName(app.destinationCountry, app.visaType || "")],
              ["Employer", app.employerName],
              ["Status", stage === "rejected" ? "Rejected" : STAGE_LABELS[stage as number]],
            ].map(([label, value]) => (
              <div key={label} className="py-3">
                <dt className="text-sm text-[#5b6475]">{label}</dt>
                <dd className="break-words font-semibold">{value || "Not provided"}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="border-t border-[#e8ecf3] p-5 text-center">
          <Link href={SITE} className="font-semibold text-[#002664] underline">globalmigrationhub.com</Link>
        </div>
      </div>
    </main>
  )
}
