import type { GetUsersMeResponse } from "@/globals/requests/requests.model"

import type { Request, Response } from "@/models"

export const handleUsersMeGet = (
  req: Request,
  res: Response<GetUsersMeResponse>
) => {
  const { authorizedUser } = req

  if (!authorizedUser) {
    res.status(403).json({ error: "Unauthorized" })

    return
  }

  const { uid, email, firstName, lastName, role } = authorizedUser

  res.status(200).json({ uid, email, firstName, lastName, role })
}
