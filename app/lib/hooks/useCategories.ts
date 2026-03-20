import useSWR from "swr";

interface Category {
  id: string;
  name: string;
  icon: string | null;
  _count?: { products: number };
}

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
};

export function useCategories() {
  const { data, error, isLoading } = useSWR<{ data: Category[] }>(
    "/api/categories",
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    categories: data?.data || [],
    isLoading,
    isError: !!error,
  };
}
