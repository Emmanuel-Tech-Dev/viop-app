import { useEffect, useState } from 'react';
import { Plus, Video, Users, X, Phone } from 'lucide-react';
import api from '../api/axios';
import useSIP from '../hooks/useSIP';

export default function Conference() {
  const [rooms,   setRooms]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [form,    setForm]    = useState({ name:'', room_number:'', pin:'', max_members: 10 });
  const [showForm, setShowForm] = useState(false);
  const { call } = useSIP();

  const load = () =>
    api.get('/conferences').then(r => setRooms(r.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    await api.post('/conferences', form);
    setShowForm(false);
    setForm({ name:'', room_number:'', pin:'', max_members:10 });
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this conference room?')) return;
    await api.delete(`/conferences/${id}`);
    load();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Conference Rooms</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
        >
          <Plus size={16}/> New Room
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white font-semibold">Create Conference Room</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white"><X size={20}/></button>
            </div>
            <form onSubmit={create} className="space-y-4">
              {[
                { key:'name',        label:'Room Name',   placeholder:'Team Standup', required:true },
                { key:'room_number', label:'Room Number', placeholder:'9001',         required:true },
                { key:'pin',         label:'PIN (optional)', placeholder:'1234'                    },
              ].map(({ key, label, placeholder, required }) => (
                <div key={key}>
                  <label className="block text-gray-400 text-sm mb-1">{label}</label>
                  <input
                    value={form[key]}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={placeholder}
                    required={required}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 text-sm"
                  />
                </div>
              ))}
              <div>
                <label className="block text-gray-400 text-sm mb-1">Max Members</label>
                <input
                  type="number"
                  value={form.max_members}
                  onChange={e => setForm(p => ({ ...p, max_members: e.target.value }))}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition">
                Create Room
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="text-gray-400 py-12 col-span-2 text-center">Loading...</div>
        ) : rooms.length === 0 ? (
          <div className="text-gray-400 py-12 col-span-2 text-center">No conference rooms yet</div>
        ) : rooms.map(room => (
          <div key={room.id} className="bg-gray-800 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-600/20 rounded-xl">
                <Video size={24} className="text-blue-400"/>
              </div>
              <button onClick={() => remove(room.id)} className="text-gray-600 hover:text-red-400 transition">
                <Trash2 size={16}/>
              </button>
            </div>
            <h3 className="text-white font-semibold text-lg">{room.name}</h3>
            <p className="text-gray-400 text-sm mt-1">Room: <span className="text-white">{room.room_number}</span></p>
            {room.pin && <p className="text-gray-400 text-sm">PIN: <span className="text-white">{room.pin}</span></p>}
            <p className="text-gray-400 text-sm">Max: <span className="text-white">{room.max_members} members</span></p>
            <button
              onClick={() => call(room.room_number)}
              className="mt-4 w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium transition"
            >
              <Phone size={16}/> Join Room
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
