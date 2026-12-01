import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import apiClient from "@/shared/api/apiClient";
import { useVenueContext as useFacilityContext } from "../../venue/hooks/useVenueContext";
import type { FieldScheduleRow, PitchScheduleDto, ScheduleSlot } from "../types/booking.types";
import { getAdminFieldSchedules } from "../api/booking.api";
import { formatMoney } from "../utils/booking.utils";
import {
  ADMIN_TIME_SLOTS,
  ALL_FACILITIES_ID,
  type AdminTimeSlot,
} from "../constants/booking.constants";
import { getApiErrorMessage, logApiError } from "@/shared/utils/apiError";

export type ScheduleViewMode = "day" | "week";

export interface SelectedSlotDetail {
  pitchId: number;
  facilityName: string;
  fieldName: string;
  timeSlot: AdminTimeSlot;
  slot: ScheduleSlot;
}

function mapDtosToRows(
  data: PitchScheduleDto[],
  selectedFacilityId: string,
): FieldScheduleRow[] {
  return data.map((pitch) => {
    const slotsRecord: Record<string, ScheduleSlot> = {};

    ADMIN_TIME_SLOTS.forEach((timeSlot) => {
      slotsRecord[timeSlot] = { status: "AVAILABLE" };
    });

    pitch.slots.forEach((slotData) => {
      const timeKey = slotData.startTime.slice(0, 5) as AdminTimeSlot;
      if (slotsRecord[timeKey]) {
        slotsRecord[timeKey] = {
          status: slotData.status,
          customerName: slotData.customerName ?? undefined,
          phone: slotData.customerPhone ?? undefined,
          deposit:
            slotData.depositAmount != null
              ? formatMoney(slotData.depositAmount)
              : undefined,
          timeSlotId: slotData.timeSlotId,
          price: slotData.price,
        };
      }
    });

    return {
      fieldId: pitch.pitchId.toString(),
      facilityId: selectedFacilityId?.toString() ?? "",
      facilityName: pitch.venueName,
      fieldName: pitch.pitchName,
      fieldType: pitch.pitchName.includes("5")
        ? "Sân 5"
        : pitch.pitchName.includes("7")
        ? "Sân 7"
        : "Sân 11",
      slots: slotsRecord,
    };
  });
}

function addDays(dateStr: string, offset: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + offset);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, "0");
  const day = String(dt.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useFieldSchedule() {
  const {
    selectedVenue: selectedFacility,
    selectedVenueId: selectedFacilityId,
  } = useFacilityContext();

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return format(new Date(), "yyyy-MM-dd");
  });
  const [viewMode, setViewMode] = useState<ScheduleViewMode>("day");

  const [fieldScheduleRows, setFieldScheduleRows] = useState<FieldScheduleRow[]>([]);
  const [weeklyScheduleMap, setWeeklyScheduleMap] = useState<
    Record<string, FieldScheduleRow[]>
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedSlotDetail, setSelectedSlotDetail] =
    useState<SelectedSlotDetail | null>(null);
  const [isMutatingSlot, setIsMutatingSlot] = useState<boolean>(false);
  const [slotActionError, setSlotActionError] = useState<string | null>(null);

  const weeklyDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(selectedDate, i)),
    [selectedDate],
  );

  const fetchSchedules = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const isAllFacilitiesSelected =
        selectedFacilityId === ALL_FACILITIES_ID ||
        selectedFacilityId === "ALL";
      const venueIdConstraint = isAllFacilitiesSelected
        ? null
        : selectedFacilityId;

      if (viewMode === "day") {
        const data = await getAdminFieldSchedules(venueIdConstraint, selectedDate);
        setFieldScheduleRows(mapDtosToRows(data, selectedFacilityId));
      } else {
        const results = await Promise.all(
          weeklyDates.map(async (date) => {
            const data = await getAdminFieldSchedules(venueIdConstraint, date);
            return [date, mapDtosToRows(data, selectedFacilityId)] as const;
          }),
        );
        const nextMap: Record<string, FieldScheduleRow[]> = {};
        results.forEach(([date, rows]) => {
          nextMap[date] = rows;
        });
        setWeeklyScheduleMap(nextMap);
        setFieldScheduleRows(nextMap[selectedDate] ?? []);
      }
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, "Không thể lấy lịch sân.");
      logApiError("useFieldSchedule.fetchSchedules", err, {
        selectedFacilityId,
        selectedDate,
        viewMode,
      });
      setError(message);
      setFieldScheduleRows([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedFacilityId, selectedDate, viewMode, weeklyDates]);

  useEffect(() => {
    void fetchSchedules();
  }, [fetchSchedules]);

  const handleClickSlot = (
    facilityName: string,
    fieldName: string,
    timeSlot: AdminTimeSlot,
    slot: ScheduleSlot,
  ) => {
    const matchedRow = fieldScheduleRows.find(
      (r) => r.facilityName === facilityName && r.fieldName === fieldName,
    );
    const pitchId = matchedRow ? Number(matchedRow.fieldId) : 0;
    setSlotActionError(null);
    setSelectedSlotDetail({
      pitchId,
      facilityName,
      fieldName,
      timeSlot,
      slot,
    });
  };

  const closeSlotModal = () => {
    setSelectedSlotDetail(null);
    setSlotActionError(null);
  };

  const blockSlot = async (reason: string) => {
    if (!selectedSlotDetail || !selectedSlotDetail.pitchId) return;
    const slotNumber = ADMIN_TIME_SLOTS.indexOf(selectedSlotDetail.timeSlot) + 1;
    const timeSlotId = selectedSlotDetail.slot.timeSlotId ?? slotNumber;

    setIsMutatingSlot(true);
    setSlotActionError(null);
    try {
      await apiClient.post(
        `/admin/pitches/${selectedSlotDetail.pitchId}/block-slot`,
        {
          blockDate: selectedDate,
          timeSlotId,
          reason: reason.trim() || "Bảo trì sân",
        },
      );
      setSelectedSlotDetail(null);
      await fetchSchedules();
    } catch (err) {
      setSlotActionError(getApiErrorMessage(err, "Không thể khóa bảo trì ca này."));
    } finally {
      setIsMutatingSlot(false);
    }
  };

  const unblockSlot = async () => {
    if (!selectedSlotDetail || !selectedSlotDetail.pitchId) return;
    const slotNumber = ADMIN_TIME_SLOTS.indexOf(selectedSlotDetail.timeSlot) + 1;
    const timeSlotId = selectedSlotDetail.slot.timeSlotId ?? slotNumber;

    setIsMutatingSlot(true);
    setSlotActionError(null);
    try {
      await apiClient.delete(
        `/admin/pitches/${selectedSlotDetail.pitchId}/block-slot`,
        {
          params: { blockDate: selectedDate, timeSlotId },
          data: { blockDate: selectedDate, timeSlotId },
        },
      );
      setSelectedSlotDetail(null);
      await fetchSchedules();
    } catch (err) {
      setSlotActionError(getApiErrorMessage(err, "Không thể mở khóa bảo trì ca này."));
    } finally {
      setIsMutatingSlot(false);
    }
  };

  return {
    fieldScheduleRows,
    weeklyDates,
    weeklyScheduleMap,
    viewMode,
    setViewMode,
    handleClickSlot,
    selectedSlotDetail,
    closeSlotModal,
    blockSlot,
    unblockSlot,
    isMutatingSlot,
    slotActionError,
    selectedFacility,
    selectedFacilityId,
    selectedDate,
    setSelectedDate,
    isLoading,
    error,
  };
}
