import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export const useStaffFilter = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo(() => {
    const p = {};
    const currentPage = searchParams.get("pageNumber") ? Number(searchParams.get("pageNumber")) : 1;
    p.pageNumber = currentPage - 1;

    p.pageSize = searchParams.get("pageSize") ? Number(searchParams.get("pageSize")) : 10;
    p.sortBy = searchParams.get("sortBy") || "createdAt";
    p.sortDir = searchParams.get("sortDir") || "desc";

    if (searchParams.get("keyword")) {
      p.keyword = searchParams.get("keyword");
    }

    if (searchParams.get("search")) {
      p.keyword = searchParams.get("search");
    }
    return p;
  }, [searchParams]);

  const updateFilters = (newFilters) => {
    const updatedParams = new URLSearchParams(searchParams);

    Object.keys(newFilters).forEach(key => {
      // Handle the case where search is mapped to keyword
      let paramKey = key;
      if (key === 'keyword' && searchParams.has('search')) {
          paramKey = 'search';
      }

      if (newFilters[key] === null || newFilters[key] === undefined || newFilters[key] === '') {
        updatedParams.delete(paramKey);
        if (paramKey === 'search') updatedParams.delete('keyword');
      } else {
        updatedParams.set(paramKey, newFilters[key]);
      }
    });

    if (
      newFilters.keyword !== undefined ||
      newFilters.search !== undefined ||
      newFilters.sortBy !== undefined ||
      newFilters.sortDir !== undefined
    ) {
      if (newFilters.pageNumber === undefined) {
        updatedParams.set('pageNumber', '1');
      }
    }

    setSearchParams(updatedParams);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return { params, searchParams, updateFilters, clearFilters, getFilterParam: (key) => searchParams.get(key) };
};
