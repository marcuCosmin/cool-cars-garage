import { getFirestoreDocs } from "@/backend/firebase/utils"
import type { UserDoc } from "@/globals/firestore/firestore.model"
import type { GetUsersOptionsResponse } from "@/globals/requests/requests.model"

import type { Request, Response } from "@/models"

import { hasValidOptionalUserRole } from "./users.options.get.utils"

type UsersOptionsQuery = {
  role?: UserDoc["role"]
}

export const handleUsersOptionsGet = async (
  req: Request<undefined, GetUsersOptionsResponse, unknown, UsersOptionsQuery>,
  res: Response<GetUsersOptionsResponse>
) => {
  const { role } = req.query

  if (!hasValidOptionalUserRole(role)) {
    res.status(400).json({ error: "Invalid role" })

    return
  }

  const users = await getFirestoreDocs({
    collection: "users",
    queries: role ? [["role", "==", role]] : []
  })

  const usersOptions = users.map(({ id, firstName, lastName }) => ({
    id,
    firstName,
    lastName
  }))

  res.status(200).json(usersOptions)
}
