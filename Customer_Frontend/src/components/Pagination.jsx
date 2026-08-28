import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.css';

export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange
}) {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const safeTotalPages = Math.max(1, totalPages || 1);

  // Generate page numbers dynamically from totalPages
  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= safeTotalPages; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="pagination-container" aria-label="Table Pagination">
      {/* Bottom-left: Showing range */}
      <div className="pagination-info">
        <span>
          Showing <strong>{startItem}–{endItem}</strong> of <strong>{totalItems}</strong> invoices
        </span>
      </div>

      {/* Bottom-right: Pagination controls */}
      <div className="pagination-controls">
        <button
          id="pagination-prev-btn"
          className="pagination-btn nav-btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous Page"
        >
          <ChevronLeft size={16} />
          <span>Previous</span>
        </button>

        <div className="page-numbers-list">
          {getPageNumbers().map((page) => (
            <button
              key={page}
              id={`pagination-page-${page}`}
              className={`pagination-btn page-num ${currentPage === page ? 'active' : ''}`}
              onClick={() => onPageChange(page)}
              aria-current={currentPage === page ? 'page' : undefined}
            >
              {page}
            </button>
          ))}
        </div>

        <button
          id="pagination-next-btn"
          className="pagination-btn nav-btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= safeTotalPages}
          aria-label="Next Page"
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
