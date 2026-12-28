import { endOfDay, startOfDay } from "date-fns"

import { toLondonTime } from "./toLondonTime"

const londonTime = { in: toLondonTime }

export const getTimestampDayTimeRange = (timestamp = Date.now()) => ({
  startTimestamp: startOfDay(timestamp, londonTime).getTime(),
  endTimestamp: endOfDay(timestamp, londonTime).getTime()
})
