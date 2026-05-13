import { useEffect, useState } from 'react';
import { getContactQueries, updateContactQueryStatus, deleteContactQuery } from '../../services/contactService.js';

const STATUS_OPTIONS = ['NEW', 'READ', 'RESOLVED'];

export default function ContactQueriesPage() {
  const [queries, setQueries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('NEW');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadQueries = async (status = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const response = await getContactQueries(status);
      setQueries(response.data || []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load contact queries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueries();
  }, [statusFilter]);

  const handleStatusChange = async (id, newStatus) => {
    setSuccess('');
    setError('');
    try {
      const response = await updateContactQueryStatus(id, newStatus);
      setQueries((current) => current.map((query) => (query.id === id ? response.data : query)));
      setSuccess('Status updated successfully.');
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to update query status.');
    }
  };

  const handleDelete = async (id) => {
    setSuccess('');
    setError('');
    if (!window.confirm('Delete this contact query? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteContactQuery(id);
      setQueries((current) => current.filter((query) => query.id !== id));
      setSuccess('Query deleted successfully.');
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to delete query.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Contact Queries</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Manage incoming requests</h2>
            <p className="mt-2 text-sm text-slate-600">Filter, review, and update the status of customer messages.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setStatusFilter(option)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  statusFilter === option
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-3xl bg-rose-50 p-4 text-sm text-rose-700 shadow-sm">{error}</div>
      )}
      {success && (
        <div className="rounded-3xl bg-emerald-50 p-4 text-sm text-emerald-700 shadow-sm">{success}</div>
      )}

      <div className="rounded-[28px] bg-white p-6 shadow-sm">
        {loading ? (
          <div className="flex min-h-[220px] items-center justify-center text-slate-500">Loading contact queries...</div>
        ) : queries.length === 0 ? (
          <div className="flex min-h-[220px] items-center justify-center text-slate-500">No contact queries found for this status.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Message</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {queries.map((query) => (
                  <tr key={query.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4 font-semibold text-slate-900">{query.name}</td>
                    <td className="px-4 py-4 text-slate-600">{query.email}</td>
                    <td className="px-4 py-4 text-slate-600">{query.phone}</td>
                    <td className="px-4 py-4 text-slate-600 max-w-xl truncate">{query.message}</td>
                    <td className="px-4 py-4 text-slate-500">{new Date(query.created_at).toLocaleString()}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
                        {query.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 space-y-2">
                      {query.status === 'NEW' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(query.id, 'READ')}
                          className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                        >
                          Mark as Read
                        </button>
                      )}
                      {query.status !== 'RESOLVED' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(query.id, 'RESOLVED')}
                          className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                          Mark as Resolved
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(query.id)}
                        className="inline-flex items-center justify-center rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
