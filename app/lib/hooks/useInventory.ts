import useSWR from "swr";

interface ApiResponse<T> {
  data?: T;
  error?: string;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
};

export function useInventory(status?: string, categoryId?: string, expiringSoon?: boolean) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (categoryId) params.set("categoryId", categoryId);
  if (expiringSoon) params.set("expiringSoon", "true");

  const { data, error, isLoading, mutate } = useSWR<ApiResponse<unknown[]>>(
    `/api/inventory?${params.toString()}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    items: data?.data || [],
    total: data?.meta?.total || 0,
    isLoading,
    isError: !!error || !!data?.error,
    mutate,
  };
}
