import { Router } from "express"
import cors from "cors"

import { handleReportsConfigCategoryGet } from "./[category]/reports-config.category.get"

export const reportsConfigRouter = Router()

reportsConfigRouter.options("/:category", cors())
reportsConfigRouter.get("/:category", cors(), handleReportsConfigCategoryGet)
