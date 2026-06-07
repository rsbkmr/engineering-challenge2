import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../state/DataContext';
import './Items.css';

const PAGE_SIZE = 10;
const ROW_HEIGHT = 56;
const LIST_HEIGHT = 448;
const OVERSCAN = 4;

function VirtualizedItems({ items }) {
  const [scrollTop, setScrollTop] = useState(0);
  const visibleCount = Math.ceil(LIST_HEIGHT / ROW_HEIGHT);
  const startIndex = Math.max(Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN, 0);
  const endIndex = Math.min(startIndex + visibleCount + OVERSCAN * 2, items.length);
  const visibleItems = items.slice(startIndex, endIndex);

  return (
    <div
      className="items-list"
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      style={{ height: LIST_HEIGHT }}
    >
      <div className="items-list__spacer" style={{ height: items.length * ROW_HEIGHT }}>
        {visibleItems.map((item, offset) => {
          const index = startIndex + offset;

          return (
            <Link
              className="items-row"
              key={item.id}
              style={{ transform: `translateY(${index * ROW_HEIGHT}px)` }}
              to={`/items/${item.id}`}
            >
              <span className="items-row__name">{item.name}</span>
              <span className="items-row__meta">{item.category}</span>
              <span className="items-row__price">${item.price}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Items() {
  const { error, fetchItems, items, loading, pagination } = useData();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setPage(1);
      setDebouncedQuery(query);
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();

    fetchItems({
      page,
      pageSize: PAGE_SIZE,
      q: debouncedQuery,
      signal: controller.signal,
    });

    return () => controller.abort();
  }, [debouncedQuery, fetchItems, page]);

  const range = useMemo(() => {
    if (!pagination.total) {
      return '0 items';
    }

    const start = (pagination.page - 1) * pagination.pageSize + 1;
    const end = Math.min(pagination.page * pagination.pageSize, pagination.total);
    return `${start}-${end} of ${pagination.total} items`;
  }, [pagination]);

  const hasItems = items.length > 0;

  return (
    <main className="items-page">
      <section className="items-toolbar" aria-label="Items filters">
        <div>
          <h1>Items</h1>
          <p>{range}</p>
        </div>
        <label className="items-search">
          <span>Search</span>
          <input
            aria-label="Search items"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name or category"
            type="search"
            value={query}
          />
        </label>
      </section>

      {error && <p className="items-alert" role="alert">{error}</p>}

      {loading && !hasItems ? (
        <div className="items-skeleton" aria-label="Loading items">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} />
          ))}
        </div>
      ) : null}

      {!loading && !hasItems && !error ? (
        <p className="items-empty">No items found.</p>
      ) : null}

      {hasItems ? <VirtualizedItems items={items} /> : null}

      <nav className="items-pagination" aria-label="Items pagination">
        <button
          disabled={loading || pagination.page <= 1}
          onClick={() => setPage((currentPage) => Math.max(currentPage - 1, 1))}
          type="button"
        >
          Previous
        </button>
        <span>Page {pagination.page} of {pagination.totalPages}</span>
        <button
          disabled={loading || pagination.page >= pagination.totalPages}
          onClick={() => setPage((currentPage) => Math.min(currentPage + 1, pagination.totalPages))}
          type="button"
        >
          Next
        </button>
      </nav>
    </main>
  );
}

export default Items;
