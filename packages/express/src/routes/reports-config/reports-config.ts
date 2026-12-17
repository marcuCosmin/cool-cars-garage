import { Router } from "express"
import cors from "cors"

import { handleReportsConfigCategoryGet } from "./[category]/reports-config.category.get"
import { handleReportsConfigCategoryPatch } from "./[category]/reports-config.category.patch"

export const reportsConfigRouter = Router()

reportsConfigRouter.options("/:category", cors())
reportsConfigRouter.get("/:category", cors(), handleReportsConfigCategoryGet)
reportsConfigRouter.patch(
  "/:category",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleReportsConfigCategoryPatch
)
