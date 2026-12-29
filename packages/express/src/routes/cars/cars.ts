import { Router } from "express"
import cors from "cors"

import { handleCarsGet } from "./cars.get"
import { handleCarsOptionsGet } from "./options/cars.options.get"

export const carsRouter = Router()

carsRouter.options("/options", cors())
carsRouter.get("/options", cors(), handleCarsOptionsGet)

carsRouter.options("/", cors({ origin: process.env.ALLOWED_ORIGIN }))
carsRouter.get("/", cors({ origin: process.env.ALLOWED_ORIGIN }), handleCarsGet)
