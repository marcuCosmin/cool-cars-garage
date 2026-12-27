import { getFirestoreDocs } from "@/backend/firebase/utils"

import type { Request, Response } from "@/models"

type GetUsersMeNotificationsUnreadCountResponse = {
  count: number
}

export const handleUsersMeNotificationsUnreadCountGet = async (
  req: Request,
  res: Response<GetUsersMeNotificationsUnreadCountResponse>
) => {
  const uid = req.authorizedUser?.uid as string
  const unreadNotifications = await getFirestoreDocs({
    collection: `users/${uid}/notifications`,
    queries: [["viewed", "==", false]]
  })

  res.status(200).json({ count: unreadNotifications.length })
}
