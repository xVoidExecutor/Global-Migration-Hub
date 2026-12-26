// [work, student, visitor, extra categories]
type Extra = Partial<Record<"business" | "graduate" | "seasonal" | "holiday" | "transit", string>>
const NAMES: Record<string, [string, string, string, Extra?]> = {
  "United States": ["H-1B Specialty Occupation Visa", "F-1 Student Visa", "B-2 Visitor Visa", { business: "B-1 Business Visitor Visa", transit: "C-1 Transit Visa", seasonal: "H-2A / H-2B Temporary Worker Visa" }],
  "United Kingdom": ["Skilled Worker Visa", "Student Visa", "Standard Visitor Visa", { graduate: "Graduate Visa", seasonal: "Seasonal Worker Visa" }],
  "Canada": ["Work Permit", "Study Permit", "Visitor Visa (Temporary Resident Visa)", { graduate: "Post-Graduation Work Permit (PGWP)" }],
  "Australia": ["Skills in Demand Visa (subclass 482)", "Student Visa (subclass 500)", "Visitor Visa (subclass 600)", { graduate: "Temporary Graduate Visa (subclass 485)", holiday: "Working Holiday (417) / Work and Holiday (462)" }],
  "Germany": ["Work Visa for Qualified Professionals / EU Blue Card", "Student Visa", "Schengen Visa (Type C)"],
  "France": ["Long-Stay Work Visa", "Long-Stay Student Visa (VLS-TS)", "Schengen Short-Stay Visa (Type C)"],
  "Italy": ["National Visa (Type D) - Employment", "National Visa (Type D) - Study", "Schengen Visa (Type C)"],
  "Spain": ["Work and Residence Visa", "Student Visa", "Schengen Visa (Type C)"],
  "Netherlands": ["Highly Skilled Migrant Residence Permit", "Residence Permit for Study", "Schengen Visa (Type C)"],
  "Sweden": ["Work Permit", "Residence Permit for Higher Education", "Schengen Visa (Type C)"],
  "Portugal": ["Residence Visa for Work (D1)", "Residence Visa for Study (D4)", "Schengen Visa (Type C)"],
  "Ireland": ["Employment Permit (Critical Skills / General)", "Study Visa (Stamp 2)", "Short Stay 'C' Visit Visa"],
  "New Zealand": ["Accredited Employer Work Visa (AEWV)", "Fee Paying Student Visa", "Visitor Visa", { graduate: "Post Study Work Visa" }],
  "Japan": ["Engineer / Specialist in Humanities / International Services", "Student Visa", "Temporary Visitor Visa"],
  "South Korea": ["E-7 (Specially Designated Activities) Visa", "D-2 Student Visa", "C-3 Short-Term Visit Visa"],
  "Singapore": ["Employment Pass", "Student's Pass", "Visit Visa"],
  "United Arab Emirates": ["Employment Residence Visa", "Student Residence Visa", "Tourist Visa"],
  "Qatar": ["Work Visa", "Study Visa", "Tourist Visa"],
  "Saudi Arabia": ["Work Visa", "Education Visa", "Tourist eVisa", { business: "Business Visit Visa", transit: "Transit Visa" }],
  "Malaysia": ["Employment Pass", "Student Pass", "Social Visit Pass"],
  "Romania": ["Long-Stay Employment Visa (D/AM)", "Long-Stay Study Visa (D/SD)", "Schengen Visa (Type C)"],
  "Bulgaria": ["Long-Stay Visa (Type D) - Employment", "Long-Stay Visa (Type D) - Study", "Schengen Visa (Type C)"],
  "Croatia": ["Stay and Work Permit", "Temporary Stay for Study", "Schengen Visa (Type C)"],
}

// Stored values do not change. Both the old and new category names are matched.
const KEYS: Record<string, string> = {
  "Global Work Permit Visa": "work", "Work Visa": "work",
  "International Student Visa": "student", "Student Visa": "student",
  "Tourist & Visitor Visa": "visitor", "Visitor Visa": "visitor",
  "Business & Trade Visa": "business", "Business Visa": "business",
  "Post-Study Work Visa": "graduate",
  "Seasonal & Agricultural Worker Visa": "seasonal", "Seasonal Worker Visa": "seasonal",
  "Working Holiday Visa": "holiday",
  "Airport Transit Visa": "transit", "Transit Visa": "transit",
}

// Shown when the selected country has no specific name for a category
const SHORT: Record<string, string> = {
  "Global Work Permit Visa": "Work Visa",
  "International Student Visa": "Student Visa",
  "Tourist & Visitor Visa": "Visitor Visa",
  "Business & Trade Visa": "Business Visa",
  "Airport Transit Visa": "Transit Visa",
  "Permanent Residency (PR) Visa": "Permanent Resident Visa",
  "Diplomatic & Official Visa": "Diplomatic / Official Visa",
  "Employer Sponsored Visa": "Employer Sponsored Work Visa",
  "Seasonal & Agricultural Worker Visa": "Seasonal Worker Visa",
  "Investor & Entrepreneur Visa": "Investor / Entrepreneur Visa",
  "Dependent & Parent Visa": "Dependant Visa",
  "Hajj & Umrah Pilgrimage Visa": "Hajj / Umrah Visa",
}

export function officialVisaName(country: string | null | undefined, visaType: string): string {
  const entry = NAMES[country ?? ""]
  const key = KEYS[visaType]
  const fallback = SHORT[visaType] ?? visaType
  if (!entry || !key) return fallback
  const [work, student, visitor, extra] = entry
  const all: Record<string, string | undefined> = { work, student, visitor, ...extra }
  return all[key] ?? fallback
}

export function officialVisaOptions<T extends { value: string; label: string }>(country: string, options: T[]): T[] {
  return options.map((o) => {
    const name = officialVisaName(country, o.value)
    return name === o.value ? o : { ...o, label: name }
  })
}
