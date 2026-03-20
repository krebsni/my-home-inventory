import useSWR from "swr";

interface Receipt {
  id: string;
  imageUrl: string;
  uploadDate: string;
  storeName: string | null;
  totalAmount: number | null;
  parsedAt: string | null;
  _count?: { items: number };
}

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
};

export function useReceipts() {
  const { data, error, isLoading, mutate } = useSWR<{ data: Receipt[] }>(
    "/api/receipts",
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    receipts: data?.data || [],
    isLoading,
    isError: !!error,
    mutate,
  };
}
