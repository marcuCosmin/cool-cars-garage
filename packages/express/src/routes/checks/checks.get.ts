import type { CheckDoc } from "@/globals/firestore/firestore.model"
import { checksFilters } from "@/globals/requests/requests.const"
import type {
  GetChecksQuery,
  GetChecksResponse
} from "@/globals/requests/requests.model"

import type { Request, Response } from "@/models"
import { getFirestoreDocsPage } from "@/utils/get-firestore-docs-page"
import {
  getQueryValidationResult,
  type QueryConfig
} from "@/utils/get-query-validation-result"
import { removePropsFromObject } from "@/utils/remove-props-from-object"

const checksPageSize = 30

const checksQueryConfig: QueryConfig<typeof checksFilters, CheckDoc> = {
  council: { field: "council" },
  carId: { field: "carId" },
  driverId: { field: "driverId" },
  from: { field: "creationTimestamp", operator: ">=" },
  to: { field: "creationTimestamp", operator: "<=" },
  hasFaults: { filter: ["faultsCount", ">", 0] },
  hasUnresolvedFaults: { filter: ["hasUnresolvedFaults", "==", true] },
  hasIncidents: { filter: ["incidentsCount", ">", 0] },
  hasUnresolvedIncidents: { filter: ["hasUnresolvedIncidents", "==", true] }
}

type ReqQuery = Partial<Record<keyof GetChecksQuery, unknown>>

export const handleChecksGet = async (
  req: Request<undefined, GetChecksResponse, unknown, ReqQuery>,
  res: Response<GetChecksResponse>
) => {
  const { error, filters, cursor } = getQueryValidationResult({
    query: req.query,
    schema: checksFilters,
    config: checksQueryConfig
  })

  if (error !== null) {
    res.status(400).json({ error })

    return
  }

  const { docs, nextCursor } = await getFirestoreDocsPage({
    collection: "checks",
    filters,
    cursor,
    pageSize: checksPageSize
  })

  const data = docs.map(check =>
    removePropsFromObject({ object: check, props: ["answers"] })
  )

  res.status(200).json({ data, nextCursor })
}
