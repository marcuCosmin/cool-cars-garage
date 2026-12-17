import { useQuery } from "@tanstack/react-query"
import { BoxArrowInUpRight } from "react-bootstrap-icons"
import { useNavigate } from "react-router"

import { getCarsOptions } from "@/api/api.utils"

import {
  getFirestoreCollectionChunks,
  getFirestoreDocs
} from "@/firebase/firebase.utils"

import { useModalContext } from "@/contexts/Modal/Modal.context"

import { DataView } from "@/components/core/DataView/DataView"
import type {
  FiltersConfig,
  DataListItemMetadataConfig,
  FetchItems,
  GetDataListItemActionsConfig
} from "@/components/core/DataView/DataView.model"

import { councils } from "@/globals/constants"

import type { CheckRawListItem } from "@/globals/dataLists/dataLists.model"
import type {
  CheckDoc,
  DocWithID,
  UserDoc
} from "@/globals/firestore/firestore.model"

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
    queryKey: ["/users-docs"],
    queryFn: () => getFirestoreDocs({ collectionId: "users" }),
    staleTime: Infinity
  })
  const { data: cars = [], isLoading: areCarsLoading } = useQuery({
    queryKey: ["/cars/options"],
    queryFn: getCarsOptions,
    staleTime: Infinity
  })

  const filtersConfig: FiltersConfig<CheckDoc, true> = [
    {
      label: "Council",
      field: "council",
      type: "select",
      options: councils.map(council => ({ label: council, value: council }))
    },
    {
      label: "Car ID",
      field: "carId",
      type: "select",
      options: cars.map(({ id }) => ({ label: id, value: id })),
      disabled: !cars.length,
      isLoading: areCarsLoading
    },
    {
      label: "Driver",
      field: "driverId",
      type: "select",
      options: users.map(({ firstName, lastName, id }) => ({
        label: `${firstName} ${lastName}`,
        value: id
      })),
      disabled: !users.length,
      isLoading: areUsersLoading
    },
    {
      label: "Start Date",
      field: "creationTimestamp",
      operator: ">=",
      type: "date"
    },
    {
      label: "End Date",
      field: "creationTimestamp",
      operator: "<=",
      type: "date",
      includeEndOfDay: true
    },
    {
      label: "Has Faults",
      filterOptions: {
        field: "faultsCount",
        operator: ">",
        value: 0
      },
      type: "toggle"
    },
    {
      label: "Has Unresolved Faults",
      filterOptions: {
        field: "hasUnresolvedFaults",
        operator: "==",
        value: true
      },
      type: "toggle"
    },
    {
      label: "Has Incidents",
      filterOptions: {
        field: "incidentsCount",
        operator: ">",
        value: 0
      },
      type: "toggle"
    },
    {
      label: "Has Unresolved Incidents",
      filterOptions: {
        field: "hasUnresolvedIncidents",
        operator: "==",
        value: true
      },
      type: "toggle"
    }
  ]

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
    CheckDoc,
    true
  > = async queryContext => {
    const checks = await getFirestoreCollectionChunks({
      collectionId: "checks",
      queryContext: queryContext!
    })

    return checks.map(check => {
      const displayedOdoReading = `${check.odoReading.value} ${
        check.odoReading.unit
      }`

      const userData = users.find(
        user => user.id === check.driverId
      ) as DocWithID<UserDoc>
      const { firstName, lastName } = userData
      const driver = `${firstName} ${lastName}`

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
