import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

const useProductFilter = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo(() => {
    const p = {};
    // pageNumber (Spring Boot API start from 0)
    const currentPage = searchParams.get('pageNumber')
      ? Number(searchParams.get('pageNumber'))
      : 1;
    p.pageNumber = currentPage - 1; // URL shows 1-based, API receives 0-based

    // pageSize
    p.pageSize = searchParams.get('pageSize')
      ? Number(searchParams.get('pageSize'))
      : 10;

    // sort
    p.sortBy = searchParams.get('sortBy') || 'createdAt';
    p.sortDir = searchParams.get('sortDir') || 'desc';

    // filter
    if (searchParams.get('keyword')) {
      p.keyword = searchParams.get('keyword');
    }
    if (searchParams.get('categoryId')) {
      p.categoryId = searchParams.get('categoryId');
    }
    if (searchParams.get('brandId')) {
      p.brandId = searchParams.get('brandId');
    }
    if (searchParams.get('status')) {
      p.status = searchParams.get('status');
    }

    return p;
  }, [searchParams]);

  const updateFilters = (newFilters) => {
    const updatedParams = new URLSearchParams(searchParams);

    Object.keys(newFilters).forEach(key => {
      // If empty or null, delete the param
      if (newFilters[key] === null || newFilters[key] === undefined || newFilters[key] === '') {
        updatedParams.delete(key);
      } else {
        updatedParams.set(key, newFilters[key]);
      }
    });

    // Reset to page 1 if major filters change
    if (
      newFilters.keyword !== undefined ||
      newFilters.categoryId !== undefined ||
      newFilters.brandId !== undefined ||
      newFilters.status !== undefined ||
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
};

export default useProductFilter;
