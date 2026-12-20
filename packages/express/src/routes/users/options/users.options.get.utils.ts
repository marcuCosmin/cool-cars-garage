import type { UserDoc } from "@/globals/firestore/firestore.model"

const userRoles: UserDoc["role"][] = ["admin", "manager", "driver", "mechanic"]

export const hasValidOptionalUserRole = (
  role: unknown
): role is UserDoc["role"] | undefined =>
  role === undefined || userRoles.some(userRole => userRole === role)
