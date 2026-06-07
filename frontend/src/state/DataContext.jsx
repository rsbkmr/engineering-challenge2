import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();
const DEFAULT_PAGINATION = {
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 1,
};

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async ({ page = 1, pageSize = 10, q = '', signal } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(pageSize),
    });

    if (q.trim()) {
      params.set('q', q.trim());
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/items?${params.toString()}`, { signal });

      if (!res.ok) {
        throw new Error(`Request failed with ${res.status}`);
      }

      const json = await res.json();

      if (signal?.aborted) {
        return;
      }

      setItems(json.items);
      setPagination({
        page: json.page,
        pageSize: json.pageSize,
        total: json.total,
        totalPages: json.totalPages,
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        return;
      }

      setItems([]);
      setPagination(DEFAULT_PAGINATION);
      setError(err.message || 'Unable to load items');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  return (
    <DataContext.Provider value={{ error, fetchItems, items, loading, pagination }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
