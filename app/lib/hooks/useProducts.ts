import useSWR from "swr";

interface Product {
  id: string;
  name: string;
  categoryId: string;
  brand: string | null;
  defaultUnit: string;
}

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
};

export function useProducts(search?: string) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  params.set("limit", "50");

  const { data, error, isLoading } = useSWR<{ data: Product[] }>(
    `/api/products?${params.toString()}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    products: data?.data || [],
    isLoading,
    isError: !!error,
  };
}
