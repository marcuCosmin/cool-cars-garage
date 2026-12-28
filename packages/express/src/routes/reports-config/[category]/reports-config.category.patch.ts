import { getFirestoreDoc, updateFirestoreDoc } from "@/backend/firebase/utils"
import { reportsQuestionsCategories } from "@/globals/firestore/firestore.const"
import type { ReportsConfigCategoryParams } from "@/globals/requests/requests.model"

import type { Request, Response } from "@/models"

import { getQuestionsValidationResult } from "./reports-config.category.patch.utils"

export const handleReportsConfigCategoryPatch = async (
  req: Request<ReportsConfigCategoryParams>,
  res: Response
) => {
  const category = reportsQuestionsCategories.find(
    item => item === req.params.category
  )

  if (!category) {
    res.status(400).json({ error: "Invalid questions category" })

    return
  }

  const { error, questions } = getQuestionsValidationResult(req.body)

  if (error !== null) {
    res.status(400).json({ error })

    return
  }

  const reportsConfig = await getFirestoreDoc({
    collection: "reports-config",
    docId: category
  })

  if (!reportsConfig) {
    res.status(404).json({ error: "Questions config not found" })

    return
  }

  await updateFirestoreDoc({
    collection: "reports-config",
    docId: category,
    data: { questions }
  })

  res.status(200).json({ message: "Questions updated successfully" })
}
