import { tz } from "@date-fns/tz"

import { londonTimeZone } from "../const"

export const toLondonTime = tz(londonTimeZone)
