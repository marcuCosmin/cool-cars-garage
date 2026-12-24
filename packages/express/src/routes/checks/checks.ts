import { Router } from "express"
import cors from "cors"

import { handleChecksGet } from "./checks.get"
import { handleChecksPost } from "./checks.post"
import { handleChecksIdGet } from "./[id]/checks.id.get"

export const checksRouter = Router()

checksRouter.options("/", cors())
checksRouter.get(
  "/",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleChecksGet
)
checksRouter.post("/", cors(), handleChecksPost)

checksRouter.options("/:id", cors())
checksRouter.get("/:id", cors(), handleChecksIdGet)
