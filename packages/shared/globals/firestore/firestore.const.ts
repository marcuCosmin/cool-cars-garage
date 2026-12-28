import type { DefectType } from "./firestore.model"

export const firestoreDisjunctionsLimit = 30

export const taxiCouncils = ["Cornwall", "Wolverhampton", "Portsmouth"] as const

export const councils = ["PSV", ...taxiCouncils, "Other"] as const

export const reportsQuestionsCategories = [
  "psv-questions",
  "non-psv-questions",
  "rental-questions"
] as const

export const reportsQuestionsSections = [
  "interior",
  "exterior",
  "driver"
] as const

export const reportsNotificationTypes = [
  "check",
  "fault",
  "fault-resolved",
  "incident",
  "incident-resolved"
] as const

type DefectTypeLabel = {
  singular: string
  plural: string
}

export const defectTypeLabels: Record<DefectType, DefectTypeLabel> = {
  faults: { singular: "Fault", plural: "Faults" },
  incidents: { singular: "Incident", plural: "Incidents" }
}
