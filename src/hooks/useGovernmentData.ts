import { useQuery } from "@tanstack/react-query";
import { readGovernment } from "@/lib/government";

async function loadGovernment() {
  const response = await fetch("/data/kenya_government_structure.json");
  if (!response.ok) throw new Error(`The government data did not load: ${response.status}`);
  return readGovernment(await response.json());
}

/** The data file behind the home page. It is fetched once and shared by every section */
export function useGovernmentData() {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["government"],
    queryFn: loadGovernment,
    staleTime: Infinity,
    gcTime: Infinity,
  });
  return { gov: data, failed: isError && !isFetching, retry: refetch };
}
