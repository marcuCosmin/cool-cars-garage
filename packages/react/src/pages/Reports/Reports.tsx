import { useQuery } from "@tanstack/react-query"
import { BoxArrowInUpRight } from "react-bootstrap-icons"
import { useNavigate } from "react-router"

import { getCarsOptions, getChecks, getUsersOptions } from "@/api/api.utils"

import { useModalContext } from "@/contexts/Modal/Modal.context"

import { extendFilters } from "@/utils/extendFilters"

import { DataView } from "@/components/core/DataView/DataView"
import type {
  DataListItemMetadataConfig,
  FetchItems,
  GetDataListItemActionsConfig
} from "@/components/core/DataView/DataView.model"

import { checksFilters } from "@/globals/requests/requests.const"
import { formatUserName } from "@/globals/utils/formatUserName"

import type { CheckRawListItem } from "@/globals/dataLists/dataLists.model"

const checkDataListItemMetadataConfig: DataListItemMetadataConfig<CheckRawListItem> =
  {
    council: { type: "text", label: "Council" },
    creationTimestamp: { type: "date", label: "Creation Date" },
    checkDuration: { type: "duration", label: "Check Duration" },
    odoReading: { type: "text", label: "Odometer Reading" },
    driver: { type: "text", label: "Driver" },
    faultsCount: { type: "text", label: "Faults Count" },
    hasUnresolvedFaults: { type: "boolean", label: "Has Unresolved Faults" },
    incidentsCount: { type: "text", label: "Incidents Count" },
    hasUnresolvedIncidents: {
      type: "boolean",
      label: "Has Unresolved Incidents"
    }
  }

export const Reports = () => {
  const navigate = useNavigate()
  const { setModalProps } = useModalContext()
  const { data: users = [], isLoading: areUsersLoading } = useQuery({
    queryKey: ["/users/options"],
    queryFn: () => getUsersOptions(),
    staleTime: Infinity
  })
  const { data: cars = [], isLoading: areCarsLoading } = useQuery({
    queryKey: ["/cars/options"],
    queryFn: getCarsOptions,
    staleTime: Infinity
  })

  const filtersConfig = extendFilters({
    filtersSchema: checksFilters,
    additionalFiltersProps: {
      council: { label: "Council" },
      carId: {
        label: "Car ID",
        options: cars.map(({ id }) => ({ label: id, value: id })),
        disabled: !cars.length,
        isLoading: areCarsLoading
      },
      driverId: {
        label: "Driver",
        options: users.map(({ id, firstName, lastName }) => ({
          label: formatUserName({ firstName, lastName }),
          value: id
        })),
        disabled: !users.length,
        isLoading: areUsersLoading
      },
      from: { label: "Start Date" },
      to: { label: "End Date", includeEndOfDay: true },
      hasFaults: { label: "Has Faults" },
      hasUnresolvedFaults: { label: "Has Unresolved Faults" },
      hasIncidents: { label: "Has Incidents" },
      hasUnresolvedIncidents: { label: "Has Unresolved Incidents" }
    }
  })

  const getItemActionsConfig: GetDataListItemActionsConfig<
    CheckRawListItem
  > = ({ id }) => ({
    items: [
      {
        tooltip: "Detailed view",
        Icon: BoxArrowInUpRight,
        onClick: () => navigate(`/reports/${id}`)
      }
    ]
  })

  const fetchItems: FetchItems<
    CheckRawListItem,
    typeof checksFilters,
    true
  > = async query => {
    const { data: checks } = await getChecks(query)

    return checks.map(check => {
      const displayedOdoReading = `${check.odoReading.value} ${
        check.odoReading.unit
      }`

      const driverData = users.find(({ id }) => id === check.driverId)
      const driver = driverData ? formatUserName(driverData) : "Unknown user"

      return {
        id: check.id,
        title: "",
        subtitle: check.carId,
        metadata: {
          council: check.council,
          creationTimestamp: check.creationTimestamp,
          checkDuration:
            check.startTimestamp && check.endTimestamp
              ? check.endTimestamp - check.startTimestamp
              : undefined,
          odoReading: displayedOdoReading,
          driver,
          faultsCount: check.faultsCount,
          hasUnresolvedFaults: check.hasUnresolvedFaults,
          incidentsCount: check.incidentsCount,
          hasUnresolvedIncidents: check.hasUnresolvedIncidents
        }
      }
    })
  }

  const onBulkExportClick = () => setModalProps({ type: "checks-bulk-export" })

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="p-5">
        <button type="button" className="w-fit" onClick={onBulkExportClick}>
          Bulk Export
        </button>
      </div>
      <DataView
        showSearch={false}
        filtersConfig={filtersConfig}
        fetchItems={fetchItems}
        getItemActionsConfig={getItemActionsConfig}
        itemMetadataConfig={checkDataListItemMetadataConfig}
        serverSideFetching
      />
    </div>
  )
}
