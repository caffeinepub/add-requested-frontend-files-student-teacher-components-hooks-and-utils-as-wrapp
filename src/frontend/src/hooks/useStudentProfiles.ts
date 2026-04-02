/**
 * Hook that resolves student Name + PRN from the backend for a list of principals.
 * The backend stores the student name as "FullName [PRN:12345]" so we can
 * decode both pieces from a single getUserProfile call.
 */
import { Principal } from "@icp-sdk/core/principal";
import { useQuery } from "@tanstack/react-query";
import { decodeStudentName } from "../components/ProfileSetup";
import { useActor } from "./useActor";

export function useStudentProfiles(principals: string[]) {
  const { actor, isFetching } = useActor();

  return useQuery<Record<string, { name: string; prn: string | null }>>({
    queryKey: ["studentProfiles", principals.sort().join(",")],
    queryFn: async () => {
      if (!actor || principals.length === 0) return {};

      const results: Record<string, { name: string; prn: string | null }> = {};

      await Promise.all(
        principals.map(async (p) => {
          try {
            const profile = await actor.getUserProfile(Principal.fromText(p));
            if (profile) {
              const decoded = decodeStudentName(profile.name);
              results[p] = decoded;
            } else {
              results[p] = { name: "—", prn: null };
            }
          } catch {
            results[p] = { name: "—", prn: null };
          }
        }),
      );

      return results;
    },
    enabled: !!actor && !isFetching && principals.length > 0,
    staleTime: 5 * 60 * 1000, // cache 5 min
  });
}
