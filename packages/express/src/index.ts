import express from "express"

import { usersRouter } from "@/routes/users/users"
import { carsRouter } from "@/routes/cars/cars"
import { reportsConfigRouter } from "@/routes/reports-config/reports-config"
import { checksRouter } from "@/routes/checks/checks"
import { faultsRouter } from "@/routes/faults/faults"
import { incidentsRouter } from "@/routes/incidents/incidents"
import { filesRouter } from "@/routes/files/files"
import { wappWebhook } from "@/routes/wapp-webhook"
import { exportsRouter } from "@/routes/exports/exports"

import { pathSegmentsMiddleware } from "@/middlewares/path-segments-middleware"
import { authorizationMiddleware } from "@/middlewares/authorization-middleware"
import { errorMiddleware } from "@/middlewares/error-middleware"

const app = express()
const port = process.env.PORT
const host = process.env.HOST

app.use(pathSegmentsMiddleware)
app.use(express.json())
app.use(authorizationMiddleware)

app.use("/users", usersRouter)
app.use("/cars", carsRouter)
app.use("/reports-config", reportsConfigRouter)
app.use("/checks", checksRouter)
app.use("/faults", faultsRouter)
app.use("/incidents", incidentsRouter)
app.use("/files", filesRouter)
app.use("/exports", exportsRouter)
app.use("/wapp-webhook", wappWebhook)

app.get("/", (req, res) => {
  res.send("Cool Cars Garage API is running")
})

app.use(errorMiddleware)

app.listen({ port, host }, error => {
  if (error) {
    throw error
  }

  console.log(`[express]: Server is running at http://localhost:${port}`)
})
