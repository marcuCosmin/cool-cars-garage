import { councils } from "@/globals/constants"
import type { CheckDoc } from "@/globals/firestore/firestore.model"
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

const checksQueryConfig: QueryConfig<GetChecksQuery, CheckDoc> = {
  council: { type: "select", field: "council", options: councils },
  carId: { type: "select", field: "carId" },
  driverId: { type: "select", field: "driverId" },
  from: { type: "date", field: "creationTimestamp", operator: ">=" },
  to: { type: "date", field: "creationTimestamp", operator: "<=" },
  hasFaults: { type: "toggle", filter: ["faultsCount", ">", 0] },
  hasUnresolvedFaults: {
    type: "toggle",
    filter: ["hasUnresolvedFaults", "==", true]
  },
  hasIncidents: { type: "toggle", filter: ["incidentsCount", ">", 0] },
  hasUnresolvedIncidents: {
    type: "toggle",
    filter: ["hasUnresolvedIncidents", "==", true]
  }
}

type ReqQuery = Partial<Record<keyof GetChecksQuery, unknown>>

export const handleChecksGet = async (
  req: Request<undefined, GetChecksResponse, unknown, ReqQuery>,
  res: Response<GetChecksResponse>
) => {
  const { error, filters, cursor } = getQueryValidationResult({
    query: req.query,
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
