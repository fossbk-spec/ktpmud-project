import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  ALL_FACILITIES_ID,
  VenueContext,
  type VenueContextValue,
} from "./VenueContext";
import { getFields } from "../api/venueApi";
import type { Facility } from "../types/venue.types";
import { getApiErrorMessage } from "@/shared/utils/apiError";

interface VenueProviderProps {
  children: ReactNode;
}

export function VenueProvider({ children }: VenueProviderProps) {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selectedVenueId, setSelectedVenueId] =
    useState<string>(ALL_FACILITIES_ID);
  const [isLoadingFacilities, setIsLoadingFacilities] = useState(true);
  const [facilityError, setFacilityError] = useState<string | null>(null);

  const refreshFacilities = useCallback(
    async (selectVenueId?: string) => {
      setIsLoadingFacilities(true);
      setFacilityError(null);
      try {
        const fields = await getFields();
        const formattedFacilities: Facility[] = fields.map((field) => ({
          id: String(field.id),
          apiFacilityId: String(field.id),
          name: field.name,
          address: field.address || "",
        }));
        setFacilities(formattedFacilities);

        if (selectVenueId) {
          setSelectedVenueId(selectVenueId);
        } else if (
          formattedFacilities.length > 0 &&
          selectedVenueId === ALL_FACILITIES_ID
        ) {
          setSelectedVenueId(formattedFacilities[0].id);
        }
      } catch (error) {
        const message = getApiErrorMessage(
          error,
          "Không thể tải danh sách khu sân.",
        );
        setFacilities([]);
        setFacilityError(message);
      } finally {
        setIsLoadingFacilities(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    void refreshFacilities();
  }, [refreshFacilities]);

  const value = useMemo<VenueContextValue>(() => {
    const selectedVenue =
      selectedVenueId === ALL_FACILITIES_ID
        ? null
        : (facilities.find((facility) => facility.id === selectedVenueId) ??
          null);

    return {
      facilities,
      selectedVenueId,
      selectedVenue,
      setSelectedVenueId,
      refreshFacilities,
      isLoadingFacilities,
      facilityError,
    };
  }, [
    facilities,
    facilityError,
    isLoadingFacilities,
    refreshFacilities,
    selectedVenueId,
  ]);

  return (
    <VenueContext.Provider value={value}>{children}</VenueContext.Provider>
  );
}
