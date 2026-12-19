import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { INITIAL_PORTFOLIO_PAYLOAD, type PortfolioPayload } from "@/data/videos";

const QUERY_KEY = ["portfolio-drive"] as const;

async function fetchPortfolioApi(force = false): Promise<PortfolioPayload> {
  const res = await fetch(force ? "/api/portfolio?refresh=1" : "/api/portfolio", {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Portfolio sync failed (${res.status})`);
  }
  return (await res.json()) as PortfolioPayload;
}

export function usePortfolioData() {
  const queryClient = useQueryClient();
  const [manualSyncing, setManualSyncing] = useState(false);

  const query = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => fetchPortfolioApi(false),
    initialData: INITIAL_PORTFOLIO_PAYLOAD,
    staleTime: 15_000,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    retry: 1,
  });

  const forceSync = useCallback(async () => {
    setManualSyncing(true);
    try {
      const fresh = await fetchPortfolioApi(true);
      queryClient.setQueryData(QUERY_KEY, fresh);
    } finally {
      setManualSyncing(false);
    }
  }, [queryClient]);

  return {
    portfolio: query.data,
    isSyncing: query.isFetching || manualSyncing,
    forceSync,
  };
}
