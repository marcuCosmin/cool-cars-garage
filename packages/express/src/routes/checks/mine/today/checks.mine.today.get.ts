import { getFirestoreDocs } from "@/backend/firebase/utils"
import type { CheckDoc } from "@/globals/firestore/firestore.model"
import { getTimestampDayTimeRange } from "@/globals/utils/getDateTimeRange"

import type { Request, Response } from "@/models"

type GetChecksMineTodayQuery = Pick<CheckDoc, "carId">

type GetChecksMineTodayResponse = {
  checkId: string | null
}

export const handleChecksMineTodayGet = async (
  req: Request<
    undefined,
    GetChecksMineTodayResponse,
    unknown,
    GetChecksMineTodayQuery
  >,
  res: Response<GetChecksMineTodayResponse>
) => {
  const { carId } = req.query

  if (typeof carId !== "string" || !carId) {
    res.status(400).json({ error: "Invalid carId" })

    return
  }

  const driverId = req.authorizedUser?.uid as string

  const { startTimestamp, endTimestamp } = getTimestampDayTimeRange()

  const [check] = await getFirestoreDocs({
    collection: "checks",
    queries: [
      ["carId", "==", carId],
      ["driverId", "==", driverId],
      ["creationTimestamp", ">=", startTimestamp],
      ["creationTimestamp", "<=", endTimestamp]
    ]
  })

  res.status(200).json({ checkId: check?.id ?? null })
}
