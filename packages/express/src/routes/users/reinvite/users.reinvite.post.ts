import { type Request } from "express"

import { getFirestoreDocs } from "@/backend/firebase/utils"
import { firestore } from "@/backend/firebase/config"
import type { ReiniviteUserPayload } from "@/globals/requests/requests.model"

import type { Response } from "@/models"

import { inviteUser } from "../users.utils"

export const handleUsersReinvitePost = async (
  req: Request<undefined, undefined, ReiniviteUserPayload>,
  res: Response
) => {
  const { uid } = req.body

  const [invitation] = await getFirestoreDocs({
    collection: "invitations",
    queries: [["uid", "==", uid]]
  })

  // eslint-disable-next-line eqeqeq
  if (invitation?.isActive == null) {
    res.status(400).json({
      error: "Invalid uid"
    })
    return
  }

  await firestore.collection("invitations").doc(invitation.id).delete()
  await inviteUser(invitation)

  res.status(200).json({
    message: "Invitation resent successfully"
  })
}
