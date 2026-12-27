import { getFirestoreDoc, updateFirestoreDoc } from "@/backend/firebase/utils"

import type { Request, Response } from "@/models"

type UsersMeNotificationsIdParams = {
  id: string
}

type ReqBody = Partial<Record<"viewed", unknown>> | undefined

export const handleUsersMeNotificationsIdPatch = async (
  req: Request<UsersMeNotificationsIdParams, unknown, ReqBody>,
  res: Response
) => {
  if (req.body?.viewed !== true) {
    res.status(400).json({ error: "Invalid viewed argument" })

    return
  }

  const uid = req.authorizedUser?.uid as string
  const { id: docId } = req.params
  const collection = `users/${uid}/notifications` as const
  const notification = await getFirestoreDoc({ collection, docId })

  if (!notification) {
    res.status(404).json({ error: "Notification not found" })

    return
  }

  await updateFirestoreDoc({ collection, docId, data: { viewed: true } })

  res.status(200).json({ message: "Notification marked as viewed" })
}
