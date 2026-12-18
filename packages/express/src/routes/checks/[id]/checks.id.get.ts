import { getFirestoreDoc } from "@/backend/firebase/utils"
import type {
  ChecksIdParams,
  GetCheckResponse
} from "@/globals/requests/requests.model"

import type { Request, Response } from "@/models"
import { buildFullCheck } from "@/utils/build-full-check"
import { hasOwnership } from "@/utils/has-ownership"

export const handleChecksIdGet = async (
  req: Request<ChecksIdParams>,
  res: Response<GetCheckResponse>
) => {
  const { id } = req.params

  if (id.includes("/")) {
    res.status(404).json({ error: "Check not found" })

    return
  }

  const check = await getFirestoreDoc({ collection: "checks", docId: id })

  if (!check) {
    res.status(404).json({ error: "Check not found" })

    return
  }

  const { authorizedUser } = req

  if (
    !authorizedUser ||
    !hasOwnership({
      resource: check,
      user: authorizedUser,
      ownerField: "driverId"
    })
  ) {
    res.status(403).json({ error: "You can't access this check" })

    return
  }

  const fullCheck = await buildFullCheck(check)

  res.status(200).json(fullCheck)
}
