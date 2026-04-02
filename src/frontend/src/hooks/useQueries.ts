import { Principal } from "@dfinity/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AttendanceRecord,
  ClassSchedule,
  Location,
  UserProfile,
} from "../backend";
import { useActor } from "./useActor";

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// Schedule Queries
export function useGetAllSchedules() {
  const { actor, isFetching } = useActor();

  return useQuery<ClassSchedule[]>({
    queryKey: ["schedules"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSchedules();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMySchedules() {
  const { actor, isFetching } = useActor();

  return useQuery<ClassSchedule[]>({
    queryKey: ["mySchedules"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMySchedules();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateClassSchedule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      className: string;
      startTime: bigint;
      endTime: bigint;
      location: Location;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createClassSchedule(
        params.id,
        params.className,
        params.startTime,
        params.endTime,
        params.location,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      queryClient.invalidateQueries({ queryKey: ["mySchedules"] });
    },
  });
}

export function useUpdateClassSchedule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      className: string;
      startTime: bigint;
      endTime: bigint;
      location: Location;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateClassSchedule(
        params.id,
        params.className,
        params.startTime,
        params.endTime,
        params.location,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      queryClient.invalidateQueries({ queryKey: ["mySchedules"] });
    },
  });
}

export function useDeleteClassSchedule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteClassSchedule(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      queryClient.invalidateQueries({ queryKey: ["mySchedules"] });
    },
  });
}

// Verification Code Mutations
export function useCreateVerificationCode() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (params: {
      scheduleId: string;
      code: string;
      expirationTime: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createVerificationCode(
        params.scheduleId,
        params.code,
        params.expirationTime,
      );
    },
  });
}

// Attendance Queries
export function useGetMyAttendanceRecords() {
  const { actor, isFetching } = useActor();

  return useQuery<AttendanceRecord[]>({
    queryKey: ["myAttendance"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyAttendanceRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetClassAttendance(scheduleId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<AttendanceRecord[]>({
    queryKey: ["classAttendance", scheduleId],
    queryFn: async () => {
      if (!actor || !scheduleId) return [];
      return actor.getClassAttendance(scheduleId);
    },
    enabled: !!actor && !isFetching && !!scheduleId,
  });
}

export function useCheckInWithCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { code: string; location: Location }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.checkInWithCode(params.code, params.location);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myAttendance"] });
    },
  });
}
