import { reportsNotificationTypes } from "@/globals/firestore/firestore.const"
import type {
  DocWithID,
  ReportsNotificationDoc
} from "@/globals/firestore/firestore.model"
import type {
  FiltersQuery,
  FiltersSchema
} from "@/globals/requests/requests.model"

import type { Request, Response } from "@/models"
import { getFirestoreDocsPage } from "@/utils/get-firestore-docs-page"
import {
  getQueryValidationResult,
  type QueryConfig
} from "@/utils/get-query-validation-result"

const notificationsPageSize = 20

const notificationsFilters = {
  carId: { type: "select" },
  type: { type: "select", options: reportsNotificationTypes },
  from: { type: "date" },
  to: { type: "date" }
} satisfies FiltersSchema

const notificationsQueryConfig: QueryConfig<
  typeof notificationsFilters,
  ReportsNotificationDoc
> = {
  carId: { field: "carId" },
  type: { field: "type" },
  from: { field: "creationTimestamp", operator: ">=" },
  to: { field: "creationTimestamp", operator: "<=" }
}

type GetUsersMeNotificationsQuery = FiltersQuery<
  typeof notificationsFilters
> & {
  cursor?: ReportsNotificationDoc["creationTimestamp"]
}

type GetUsersMeNotificationsResponse = {
  data: DocWithID<ReportsNotificationDoc>[]
  nextCursor: ReportsNotificationDoc["creationTimestamp"] | null
}

export const handleUsersMeNotificationsGet = async (
  req: Request<
    undefined,
    GetUsersMeNotificationsResponse,
    unknown,
    GetUsersMeNotificationsQuery
  >,
  res: Response<GetUsersMeNotificationsResponse>
) => {
  const { error, filters, cursor } = getQueryValidationResult({
    query: req.query,
    schema: notificationsFilters,
    config: notificationsQueryConfig
  })

  if (error !== null) {
    res.status(400).json({ error })

    return
  }

  const uid = req.authorizedUser?.uid as string
  const { docs, nextCursor } = await getFirestoreDocsPage({
    collection: `users/${uid}/notifications`,
    filters,
    cursor,
    pageSize: notificationsPageSize
  })

  res.status(200).json({ data: docs, nextCursor })
}
