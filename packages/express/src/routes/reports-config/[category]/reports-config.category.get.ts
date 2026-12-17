import { getFirestoreDoc } from "@/backend/firebase/utils"
import { reportsQuestionsCategories } from "@/globals/constants"
import type { GetReportsConfigResponse } from "@/globals/requests/requests.model"

import type { Request, Response } from "@/models"

type ReportsConfigCategoryParams = {
  category: string
}

export const handleReportsConfigCategoryGet = async (
  req: Request<ReportsConfigCategoryParams>,
  res: Response<GetReportsConfigResponse>
) => {
  const category = reportsQuestionsCategories.find(
    item => item === req.params.category
  )

  if (!category) {
    res.status(400).json({ error: "Invalid questions category" })

    return
  }

  const reportsConfig = await getFirestoreDoc({
    collection: "reports-config",
    docId: category,
    includeId: false
  })

  if (!reportsConfig) {
    res.status(404).json({ error: "Questions config not found" })

    return
  }

  res.status(200).json(reportsConfig)
}
