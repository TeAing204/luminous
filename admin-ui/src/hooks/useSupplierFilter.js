import { useSearchParams } from 'react-router-dom';
import { useMemo } from 'react';

export default function useSupplierFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo(() => {
    return {
      page: parseInt(searchParams.get('page')) || 0,
      size: parseInt(searchParams.get('size')) || 10,
      keyword: searchParams.get('keyword') || '',
      sortBy: searchParams.get('sortBy') || 'id',
      sortDir: searchParams.get('sortDir') || 'desc',
    };
  }, [searchParams]);

  const updateFilters = (newFilters) => {
    const newParams = new URLSearchParams(searchParams);
    
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value === null || value === '' || value === 0) {
        newParams.delete(key);
      } else {
        newParams.set(key, value);
      }
    });

    if (!newFilters.hasOwnProperty('page')) {
      newParams.set('page', '0');
    }

    setSearchParams(newParams);
  };

  const clearFilters = () => {
    const newParams = new URLSearchParams();
    newParams.set('size', params.size.toString());
    setSearchParams(newParams);
  };

  return { params, searchParams, updateFilters, clearFilters };
}
