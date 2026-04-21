import { useEffect, useState } from 'react';
import { Play, Trash2, Mail, MailOpen } from 'lucide-react';
import api from '../api/axios';

export default function Voicemail() {
  const [vms,     setVms]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(null);

  const load = () =>
    api.get('/voicemail').then(r => setVms(r.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await api.put(`/voicemail/${id}/read`);
    setVms(vms.map(v => v.id === id ? { ...v, is_read: true } : v));
  };

  const remove = async (id) => {
    if (!confirm('Delete this voicemail?')) return;
    await api.delete(`/voicemail/${id}`);
    load();
  };

  const playAudio = (id) => {
    setPlaying(id);
    markRead(id);
  };

  const unread = vms.filter(v => !v.is_read).length;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Voicemail</h1>
          {unread > 0 && (
            <p className="text-blue-400 text-sm mt-1">{unread} unread message{unread > 1 ? 's' : ''}</p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center text-gray-400 py-12">Loading...</div>
        ) : vms.length === 0 ? (
          <div className="text-center text-gray-400 py-12">No voicemails</div>
        ) : vms.map(vm => (
          <div
            key={vm.id}
            className={`bg-gray-800 rounded-xl px-6 py-4 flex items-center justify-between
              ${!vm.is_read ? 'border border-blue-500/40' : ''}`}
          >
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-lg ${!vm.is_read ? 'bg-blue-600/20 text-blue-400' : 'bg-gray-700 text-gray-400'}`}>
                {vm.is_read ? <MailOpen size={18}/> : <Mail size={18}/>}
              </div>
              <div>
                <p className="text-white font-medium">
                  {vm.from_name || vm.from_ext || 'Unknown'}
                  {!vm.is_read && <span className="ml-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">New</span>}
                </p>
                <p className="text-gray-400 text-sm">
                  {vm.duration_sec ? `${vm.duration_sec}s` : 'Unknown duration'} ·{' '}
                  {new Date(vm.created_at).toLocaleString()}
                </p>
                {vm.transcription && (
                  <p className="text-gray-400 text-sm mt-1 italic">"{vm.transcription}"</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => playAudio(vm.id)}
                className="p-2 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white rounded-lg transition"
              >
                <Play size={16}/>
              </button>
              <button
                onClick={() => remove(vm.id)}
                className="p-2 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white rounded-lg transition"
              >
                <Trash2 size={16}/>
              </button>
            </div>
          </div>
        ))}
      </div>

      {playing && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 border border-gray-700 rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-4">
          <p className="text-white text-sm">Playing voicemail...</p>
          <audio
            autoPlay
            controls
            src={`http://localhost:4000/api/voicemail/${playing}/audio`}
            className="h-8"
          />
          <button onClick={() => setPlaying(null)} className="text-gray-400 hover:text-white">
            <X size={18}/>
          </button>
        </div>
      )}
    </div>
  );
}
