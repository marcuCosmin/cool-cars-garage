import { getFirestoreDocs } from "@/backend/firebase/utils"
import type { CheckDoc } from "@/globals/firestore/firestore.model"

import type { Request, Response } from "@/models"

type GetChecksLatestOdoQuery = Pick<CheckDoc, "carId">

type GetChecksLatestOdoResponse = {
  odoReading: CheckDoc["odoReading"] | null
}

export const handleChecksLatestOdoGet = async (
  req: Request<
    undefined,
    GetChecksLatestOdoResponse,
    unknown,
    GetChecksLatestOdoQuery
  >,
  res: Response<GetChecksLatestOdoResponse>
) => {
  const { carId } = req.query

  if (typeof carId !== "string" || !carId) {
    res.status(400).json({ error: "Invalid carId" })

    return
  }

  const [latestCheck] = await getFirestoreDocs({
    collection: "checks",
    queries: [["carId", "==", carId]],
    orderBy: { field: "creationTimestamp", direction: "desc" },
    limit: 1
  })

  res.status(200).json({ odoReading: latestCheck?.odoReading ?? null })
}
