import type { NextFunction, Request, Response } from "express"

const relativePathSegments = [".", ".."]

export const pathSegmentsMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let segments: string[]

  try {
    segments = req.path.split("/").map(segment => decodeURIComponent(segment))
  } catch {
    res.status(400).json({ error: "Invalid URL" })

    return
  }

  const hasInvalidSegment = segments.some(
    segment => segment.includes("/") || relativePathSegments.includes(segment)
  )

  if (hasInvalidSegment) {
    res.status(404).json({ error: "Not found" })

    return
  }

  next()
}
