import { tz } from "@date-fns/tz"
import { endOfDay, startOfDay } from "date-fns"

const londonTime = { in: tz("Europe/London") }

export const getTimestampDayTimeRange = (timestamp = Date.now()) => ({
  startTimestamp: startOfDay(timestamp, londonTime).getTime(),
  endTimestamp: endOfDay(timestamp, londonTime).getTime()
})
