import React, { useState, useEffect } from 'react';
import { superAdminService } from '../../services/superAdminService';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);

  useEffect(() => {
    fetchAuditLogs();
  }, [page]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const data = await superAdminService.getAuditLogs(page, 20);
      setLogs(data.logs || []);
      setTotalPages(data.totalPages || 1);
      setTotalLogs(data.total || 0);
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Audit Logs</h1>
          <p className="text-sm text-gray-500">
            Track user actions, logins, updates, and configuration changes across the system.
          </p>
        </div>
        <button
          onClick={fetchAuditLogs}
          className="px-3 py-2 border rounded-md text-sm bg-white hover:bg-gray-50 text-gray-700 font-medium transition"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Info Bar */}
      <div className="bg-white p-4 rounded-lg border shadow-sm flex items-center justify-between">
        <span className="text-sm text-gray-600 font-medium">
          Total Recorded Log Events: <strong className="text-gray-900">{totalLogs}</strong>
        </span>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading audit records...</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No audit logs recorded yet.</div>
        ) : (
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 border-b text-gray-700 font-semibold uppercase text-xs">
              <tr>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Action</th>
                <th className="px-6 py-3">Details / Target</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-mono text-xs text-gray-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    {log.user ? (
                      <div>
                        <div className="font-medium text-gray-900">{log.user.fullName}</div>
                        <div className="text-xs text-gray-500">{log.user.email} ({log.user.role})</div>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">System / Anonymous</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700 text-xs font-mono max-w-xs truncate">
                    {typeof log.details === 'object'
                      ? JSON.stringify(log.details)
                      : log.details || log.target || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination Footer */}
        <div className="flex justify-between items-center p-4 border-t bg-gray-50 text-xs text-gray-500">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="space-x-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              className="px-3 py-1 border rounded bg-white disabled:opacity-50 font-medium"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              className="px-3 py-1 border rounded bg-white disabled:opacity-50 font-medium"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}