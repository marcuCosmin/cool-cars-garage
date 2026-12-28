import { councils } from "../firestore/firestore.const"
import type { FileEntityType, FiltersSchema } from "./requests.model"

export const fileUploadFieldName = "file" as const

export const exportWarningsHeader = "X-Export-Warnings"

export const fileEntityTypes: readonly FileEntityType[] = ["faults", "incidents"]

export const checksFilters = {
  council: { type: "select", options: councils },
  carId: { type: "select" },
  driverId: { type: "select" },
  from: { type: "date" },
  to: { type: "date" },
  hasFaults: { type: "toggle" },
  hasUnresolvedFaults: { type: "toggle" },
  hasIncidents: { type: "toggle" },
  hasUnresolvedIncidents: { type: "toggle" }
} satisfies FiltersSchema
