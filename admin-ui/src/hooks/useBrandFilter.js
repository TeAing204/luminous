import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

const useBrandFilter = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo(() => {
    const p = {};
    const currentPage = searchParams.get('pageNumber') ? Number(searchParams.get('pageNumber')) : 1;
    p.pageNumber = currentPage - 1; // Backend is 0-indexed

    p.pageSize = searchParams.get('pageSize') ? Number(searchParams.get('pageSize')) : 10;
    p.keyword = searchParams.get('keyword') || '';
    p.sortBy = searchParams.get('sortBy') || 'name';
    p.sortDir = searchParams.get('sortDir') || 'asc';
    return p;
  }, [searchParams]);

  const updateFilters = (newFilters) => {
    const updatedParams = new URLSearchParams(searchParams);

    Object.keys(newFilters).forEach(key => {
      // Bỏ qua giá trị rỗng/null, xoá khỏi URL
      if (newFilters[key] === null || newFilters[key] === undefined || newFilters[key] === '') {
        updatedParams.delete(key);
      } else {
        updatedParams.set(key, newFilters[key]);
      }
    });

    setSearchParams(updatedParams);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return { params, searchParams, updateFilters, clearFilters };
};

export default useBrandFilter;
