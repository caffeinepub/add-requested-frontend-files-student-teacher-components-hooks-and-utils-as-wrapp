import type { Location } from "../backend";
import { useCheckInWithCode, useGetMyAttendanceRecords } from "./useQueries";

export function useAttendance() {
  const { data: records, isLoading, error } = useGetMyAttendanceRecords();
  const checkInMutation = useCheckInWithCode();

  const checkIn = async (code: string, location: Location) => {
    return checkInMutation.mutateAsync({ code, location });
  };

  return {
    // Attendance records
    records: records || [],
    isLoading,
    error,

    // Check-in
    checkIn,
    isCheckingIn: checkInMutation.isPending,
    checkInError: checkInMutation.error,
  };
}
