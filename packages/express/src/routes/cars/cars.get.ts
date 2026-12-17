import { getFirestoreDocs } from "@/backend/firebase/utils"
import type { GetCarsResponse } from "@/globals/requests/requests.model"

import type { Request, Response } from "@/models"

export const handleCarsGet = async (
  _req: Request,
  res: Response<GetCarsResponse>
) => {
  const cars = await getFirestoreDocs({ collection: "cars" })

  res.status(200).json(cars)
}
