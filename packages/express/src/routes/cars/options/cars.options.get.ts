import { getFirestoreDocs } from "@/backend/firebase/utils"
import type { GetCarsOptionsResponse } from "@/globals/requests/requests.model"

import type { Request, Response } from "@/models"

export const handleCarsOptionsGet = async (
  _req: Request,
  res: Response<GetCarsOptionsResponse>
) => {
  const cars = await getFirestoreDocs({ collection: "cars" })

  const carsOptions = cars.map(({ id, council, isRental }) => ({
    id,
    council,
    isRental
  }))

  res.status(200).json(carsOptions)
}
