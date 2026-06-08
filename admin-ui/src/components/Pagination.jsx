import React from 'react';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';

/**
 * Shared Pagination Component
 * @param {Object} pagination - { pageNumber: number, pageSize: number, totalPages: number, totalElements: number, lastPage: boolean }
 * @param {URLSearchParams} searchParams - Current URLSearchParams instance
 * @param {Function} updateFilters - Function to update filters (e.g. { pageSize, pageNumber })
 */
const Pagination = ({ pagination, searchParams, updateFilters }) => {
  if (!pagination || pagination.totalPages <= 0) return null;

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < pagination.totalPages) {
      updateFilters({ pageNumber: newPage + 1 });
    }
  };

  return (
    <div className="mb-4 px-6 py-4 bg-surface-container rounded-xl shadow-xl border border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="text-[11px] font-black uppercase tracking-widest text-on-surface-variant">
          Trang <span className="text-on-surface">{pagination.pageNumber + 1}</span> / <span className="text-on-surface">{Math.max(1, pagination.totalPages)}</span> — Tổng <span className="text-on-surface">{pagination.totalElements}</span>
        </span>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-on-surface-variant font-bold">Hiển thị:</span>
          <select
            className="bg-surface-container-low border border-outline-variant rounded-lg px-2 py-1.5 text-xs text-on-surface outline-none cursor-pointer focus:ring-2 focus:ring-primary/30"
            value={searchParams.get('pageSize') || '10'}
            onChange={(e) => updateFilters({ pageSize: e.target.value, pageNumber: '1' })}
          >
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          disabled={pagination.pageNumber === 0}
          onClick={() => handlePageChange(pagination.pageNumber - 1)}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container border border-outline-variant text-on-surface-variant hover:bg-surface-bright transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <MdChevronLeft size={20} />
        </button>
        {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
          let pageNum;
          if (pagination.totalPages <= 5) pageNum = i;
          else if (pagination.pageNumber < 3) pageNum = i;
          else if (pagination.pageNumber > pagination.totalPages - 3) pageNum = pagination.totalPages - 5 + i;
          else pageNum = pagination.pageNumber - 2 + i;

          return (
            <button
              key={pageNum}
              onClick={() => handlePageChange(pageNum)}
              className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all ${
                pagination.pageNumber === pageNum
                  ? 'bg-primary text-on-primary-fixed font-black shadow-lg border border-primary/30'
                  : 'bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-bright'
              }`}
            >
              {pageNum + 1}
            </button>
          );
        })}
        <button
          disabled={pagination.lastPage}
          onClick={() => handlePageChange(pagination.pageNumber + 1)}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container border border-outline-variant text-on-surface-variant hover:bg-surface-bright transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <MdChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
