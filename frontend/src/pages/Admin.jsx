import { useEffect, useState } from 'react';
import { Users, Phone, PhoneMissed, Voicemail, Plus, Trash2, RefreshCw } from 'lucide-react';
import api from '../api/axios';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <div className={`inline-flex p-3 rounded-xl mb-4 ${color}`}>
        <Icon size={22} />
      </div>
      <p className="text-gray-400 text-sm">{label}</p>
      <p className="text-white text-3xl font-bold mt-1">{value ?? '—'}</p>
    </div>
  );
}

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [activeCalls, setActiveCalls] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', sip_extension: '', sip_password: '', role: 'user' });

  const loadStats = () => api.get('/admin/stats').then(r => setStats(r.data));
  const loadUsers = () => api.get('/users').then(r => setUsers(r.data));
  const loadActive = () => api.get('/admin/active-calls').then(r => setActiveCalls(r.data)).catch(() => { });

  useEffect(() => {
    loadStats();
    loadUsers();
    loadActive();
    const t = setInterval(loadActive, 5000);
    return () => clearInterval(t);
  }, []);

  const createUser = async (e) => {
    e.preventDefault();
    await api.post('/users', form);
    setShowForm(false);
    setForm({ name: '', email: '', password: '', sip_extension: '', sip_password: '', role: 'user' });
    loadUsers();
    loadStats();
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    await api.delete(`/users/${id}`);
    loadUsers();
    loadStats();
  };

  console.log(activeCalls)

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers} color="bg-blue-600/20 text-blue-400" />
        <StatCard icon={Phone} label="Total Calls" value={stats?.totalCalls} color="bg-green-600/20 text-green-400" />
        <StatCard icon={PhoneMissed} label="Missed Calls" value={stats?.missedCalls} color="bg-red-600/20 text-red-400" />
        <StatCard icon={Voicemail} label="Voicemails" value={stats?.totalVMs} color="bg-purple-600/20 text-purple-400" />
      </div>

      {/* Active Calls */}
      <div className="bg-gray-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Active Calls ({activeCalls.length})</h2>
          <button onClick={loadActive} className="text-gray-400 hover:text-white transition">
            <RefreshCw size={16} />
          </button>
        </div>
        {activeCalls.length === 0 ? (
          <p className="text-gray-400 text-sm">No active calls</p>
        ) : (
          <div className="space-y-2">

          </div>
        )}
      </div>

      {/* Users */}
      <div className="bg-gray-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-semibold">Users</h2>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Plus size={16} /> Add User
          </button>
        </div>

        {showForm && (
          <form onSubmit={createUser} className="bg-gray-700 rounded-xl p-5 mb-6 grid grid-cols-2 gap-4">
            {[
              { key: 'name', label: 'Name', placeholder: 'John Doe' },
              { key: 'email', label: 'Email', placeholder: 'john@voip.local' },
              { key: 'password', label: 'Password', placeholder: '••••••••', type: 'password' },
              { key: 'sip_extension', label: 'SIP Extension', placeholder: '1003' },
              { key: 'sip_password', label: 'SIP Password', placeholder: 'pass1003' },
            ].map(({ key, label, placeholder, type }) => (
              <div key={key}>
                <label className="block text-gray-400 text-xs mb-1">{label}</label>
                <input
                  type={type || 'text'}
                  value={form[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  required
                  className="w-full bg-gray-600 text-white px-3 py-2 rounded-lg text-sm border border-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            ))}
            <div>
              <label className="block text-gray-400 text-xs mb-1">Role</label>
              <select
                value={form.role}
                onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                className="w-full bg-gray-600 text-white px-3 py-2 rounded-lg text-sm border border-gray-500 focus:outline-none focus:border-blue-500"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="col-span-2 flex gap-3">
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition">
                Create User
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-600 hover:bg-gray-500 text-white px-6 py-2 rounded-lg text-sm transition">
                Cancel
              </button>
            </div>
          </form>
        )}

        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-700">
              {['Name', 'Email', 'Extension', 'Role', 'Status', ''].map(h => (
                <th key={h} className="text-left text-gray-400 text-sm px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-gray-700/50 hover:bg-gray-700/30 transition">
                <td className="px-4 py-3 text-white text-sm">{u.name}</td>
                <td className="px-4 py-3 text-gray-300 text-sm">{u.email}</td>
                <td className="px-4 py-3 text-gray-300 text-sm">{u.sip_extension}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${u.role === 'admin' ? 'bg-purple-600/20 text-purple-400' : 'bg-gray-600/40 text-gray-400'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${u.is_active ? 'bg-green-600/20 text-green-400' : 'bg-red-600/20 text-red-400'}`}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => deleteUser(u.id)} className="text-gray-600 hover:text-red-400 transition">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
