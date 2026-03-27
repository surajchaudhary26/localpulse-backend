import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { fetchHistory, deleteHistoryItem } from '../services/historyService.js';

// App shell layout for authenticated pages: collapsible sidebar + main content.
function SidebarLayout({ children }) {
  const { user, logout, loading } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState('');

  const sidebarWidth = collapsed ? 'w-20' : 'w-64';

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoadingHistory(true);
      setHistoryError('');
      try {
        const data = await fetchHistory();
        if (!isMounted) return;
        const mapped = data
          .filter((item) => item.type === 'plant')
          .map((item) => {
            const herbName =
              item.output?.herbDetails?.name ||
              item.output?.plantName ||
              item.input?.body?.herbName ||
              'Herb';
            return {
              id: item._id || item.id,
              name: herbName,
            };
          });
        setHistoryItems(mapped);
      } catch (err) {
        if (!isMounted) return;
        setHistoryError(
          err?.response?.data?.message || 'Unable to load history. Please try again later.',
        );
      } finally {
        if (isMounted) setLoadingHistory(false);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItem(id);
      setHistoryItems((items) => items.filter((i) => i.id !== id));
    } catch (err) {
      // optional: surface inline error
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`${sidebarWidth} flex flex-col border-r border-slate-200 bg-white transition-[width] duration-200`}
      >
        <div className="flex items-center justify-between gap-2 px-3 py-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-emerald-500" />
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-900">Herbal</span>
                <span className="text-xs text-slate-500">Recognition</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
            aria-label="Toggle sidebar"
          >
            {collapsed ? '»' : '«'}
          </button>
        </div>

        <div className="px-3 pb-3">
          <button
            type="button"
            className="w-full rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-700"
          >
            {collapsed ? '+' : 'New Chat'}
          </button>
        </div>

        <div className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wide text-slate-500">
          {!collapsed && 'History'}
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {loadingHistory && (
            <ul className="mt-1 space-y-2">
              {Array.from({ length: 3 }).map((_, idx) => (
                <li key={idx}>
                  <div className="flex w-full items-center gap-2 rounded-md px-2 py-2">
                    <div className="h-7 w-7 animate-pulse rounded-md bg-slate-100" />
                    {!collapsed && (
                      <div className="h-3 w-24 animate-pulse rounded-full bg-slate-100" />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {historyError && !collapsed && (
            <div className="px-1 text-[11px] text-red-600">{historyError}</div>
          )}
          {!loadingHistory && historyItems.length === 0 && !historyError && !collapsed && (
            <div className="px-1 text-[11px] text-slate-500">No history yet.</div>
          )}
          <ul className="mt-1 space-y-2">
            {historyItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-xs hover:bg-slate-100"
                >
                  <div className="h-7 w-7 rounded-md bg-emerald-50" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate text-slate-800">{item.name}</span>
                      <button
                        type="button"
                        className="text-slate-400 hover:text-slate-600"
                        aria-label="Share"
                      >
                        ⤴
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item.id);
                        }}
                        className="text-slate-400 hover:text-red-500"
                        aria-label="Delete"
                      >
                        ✕
                      </button>
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-slate-200 px-2 py-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-xs hover:bg-slate-100"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-700">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              {!collapsed && (
                <div className="flex-1">
                  <div className="truncate text-xs font-medium text-slate-800">
                    {user?.name || 'User'}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    {user?.email || 'Account'}
                  </div>
                </div>
              )}
            </button>

            {profileOpen && !collapsed && (
              <div className="absolute bottom-11 left-0 w-40 rounded-md border border-slate-200 bg-white py-1 text-xs shadow-lg">
                <button
                  type="button"
                  className="flex w-full items-center px-3 py-1.5 text-left hover:bg-slate-100"
                >
                  Profile
                </button>
                <button
                  type="button"
                  className="flex w-full items-center px-3 py-1.5 text-left hover:bg-slate-100"
                >
                  Help
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center px-3 py-1.5 text-left text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1">{children}</main>
    </div>
  );
}

export default SidebarLayout;

