import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function useOrderFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo(() => {
    const p = {};
    const currentPage = searchParams.get('pageNumber') ? Number(searchParams.get('pageNumber')) : 1;
    p.pageNumber = currentPage - 1;

    p.pageSize = searchParams.get('pageSize') ? Number(searchParams.get('pageSize')) : 10;
    p.sortBy = searchParams.get('sortBy') || 'createdAt';
    p.sortDir = searchParams.get('sortDir') || 'desc';

    if (searchParams.get('statusFilter')) {
      p.status = searchParams.get('statusFilter');
      p.statusFilter = searchParams.get('statusFilter'); // Giữ lại cho UI
    }

    return p;
  }, [searchParams]);

  const updateFilters = (newFilters) => {
    const updatedParams = new URLSearchParams(searchParams);

    Object.keys(newFilters).forEach(key => {
      if (newFilters[key] === null || newFilters[key] === undefined || newFilters[key] === '') {
        updatedParams.delete(key);
      } else {
        updatedParams.set(key, newFilters[key]);
      }
    });

    if (
      newFilters.statusFilter !== undefined ||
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

  return { params, searchParams, updateFilters, clearFilters };
}
