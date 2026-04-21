import { useEffect, useState } from 'react';
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, Clock } from 'lucide-react';
import api from '../api/axios';

const statusIcon = {
  answered: <PhoneIncoming size={16} className="text-green-400" />,
  missed:   <PhoneMissed   size={16} className="text-red-400"   />,
  busy:     <PhoneOutgoing size={16} className="text-yellow-400"/>,
  failed:   <PhoneMissed   size={16} className="text-gray-400"  />,
};

const statusColor = {
  answered: 'text-green-400',
  missed:   'text-red-400',
  busy:     'text-yellow-400',
  failed:   'text-gray-400',
};

function formatDuration(sec) {
  if (!sec) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

export default function CallHistory() {
  const [calls,   setCalls]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');

  useEffect(() => {
    api.get('/calls')
      .then(r => setCalls(r.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? calls : calls.filter(c => c.status === filter);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Call History</h1>
        <div className="flex gap-2">
          {['all','answered','missed','busy'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition
                ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-gray-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No calls found</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left text-gray-400 text-sm px-6 py-4">Status</th>
                <th className="text-left text-gray-400 text-sm px-6 py-4">From</th>
                <th className="text-left text-gray-400 text-sm px-6 py-4">To</th>
                <th className="text-left text-gray-400 text-sm px-6 py-4">Duration</th>
                <th className="text-left text-gray-400 text-sm px-6 py-4">Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(call => (
                <tr key={call.id} className="border-b border-gray-700/50 hover:bg-gray-700/30 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {statusIcon[call.status]}
                      <span className={`text-sm capitalize ${statusColor[call.status]}`}>
                        {call.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-white text-sm">
                    {call.caller_name || call.caller_ext}
                    <span className="text-gray-500 ml-1">({call.caller_ext})</span>
                  </td>
                  <td className="px-6 py-4 text-white text-sm">
                    {call.callee_name || call.callee_ext}
                    <span className="text-gray-500 ml-1">({call.callee_ext})</span>
                  </td>
                  <td className="px-6 py-4 text-gray-300 text-sm">
                    {formatDuration(call.duration_sec)}
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">
                    {call.started_at ? new Date(call.started_at).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
