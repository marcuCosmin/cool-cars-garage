import { Router } from "express"
import cors from "cors"

import { handleFilesPost } from "./files.post"
import { handleFilesGet } from "./files.get"

export const filesRouter = Router()

filesRouter.options("/", cors({ origin: process.env.ALLOWED_ORIGIN }))
filesRouter.post(
  "/",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleFilesPost
)
filesRouter.get(
  "/",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleFilesGet
)
