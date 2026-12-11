import { firebaseAuth } from "@/backend/firebase/config"
import { getFirestoreDocs } from "@/backend/firebase/utils"

import type { Request, Response } from "@/models"

import type { GetUsersResponse } from "@/globals/requests/requests.model"
import type {
  AuthUser,
  InvitationDoc,
  MechanicUser,
  User
} from "@/globals/firestore/firestore.model"

export const handleGetRequest = async (
  req: Request,
  res: Response<GetUsersResponse>
) => {
  const uid = req.authorizedUser?.uid as string

  const [{ users: authUsers }, usersDocs] = await Promise.all([
    firebaseAuth.listUsers(),
    getFirestoreDocs({
      collection: "users",
      queries: [["__name__", "!=", uid]]
    })
  ])

  const filteredAuthUsers = authUsers.filter(user => user.uid !== uid)

  if (!filteredAuthUsers.length) {
    res.status(200).json({
      users: [],
      error: "No users found"
    })

    return
  }

  if (!usersDocs.length) {
    res.status(404).json({
      users: [],
      error: "Users metadata not found"
    })

    return
  }

  const pendingInvitationUsers = usersDocs.filter(
    ({ id }) => !filteredAuthUsers.some(({ uid }) => uid === id)
  )
  const pendingInvitationsUsersIds = pendingInvitationUsers.map(({ id }) => id)

  let invitations: InvitationDoc[] = []

  if (pendingInvitationsUsersIds.length) {
    invitations = await getFirestoreDocs({
      collection: "invitations",
      queries: [["uid", "in", pendingInvitationsUsersIds]]
    })
  }

  const users: User[] = usersDocs.map(({ id, ...userDoc }) => {
    if (userDoc.role === "mechanic") {
      return { ...userDoc, uid: id, isActive: true } as MechanicUser
    }

    const authData = filteredAuthUsers.find(({ uid }) => uid === id)
    const invitationData = invitations.find(({ uid }) => uid === id)
    const isActive = authData ? !authData.disabled : !!invitationData?.isActive

    const user: AuthUser = {
      ...userDoc,
      uid: id,
      isActive,
      email: authData?.email || invitationData?.email || ""
    }

    if (invitationData) {
      user.invitationPending = true
    }

    return user
  })

  res.status(200).json({ users })
}
