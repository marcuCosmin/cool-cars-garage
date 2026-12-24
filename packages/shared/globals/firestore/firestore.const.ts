import type { DefectType } from "./firestore.model"

export const firestoreDisjunctionsLimit = 30

type DefectTypeLabel = {
  singular: string
  plural: string
}

export const defectTypeLabels: Record<DefectType, DefectTypeLabel> = {
  faults: { singular: "Fault", plural: "Faults" },
  incidents: { singular: "Incident", plural: "Incidents" }
}
