import { useQuery } from "@tanstack/react-query";
import { readGovernment } from "@/lib/government";
import { loadData } from "@/lib/loadData";

/** The data file behind the home page. It is fetched once and shared by every section */
export function useGovernmentData() {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["government"],
    queryFn: async () => readGovernment(await loadData("kenya_government_structure.json")),
    staleTime: Infinity,
    gcTime: Infinity,
  });
  return { gov: data, failed: isError && !isFetching, retry: refetch };
}
