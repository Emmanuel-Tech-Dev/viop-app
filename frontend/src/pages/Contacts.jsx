import { useEffect, useState } from 'react';
import { Plus, Phone, Trash2, Pencil, X } from 'lucide-react';
import api from '../api/axios';
import useSIP from '../hooks/useSIP';

function ContactModal({ contact, onClose, onSave }) {
  const [form, setForm] = useState(contact || { name:'', phone:'', sip_address:'', email:'', notes:'' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (contact?.id) await api.put(`/contacts/${contact.id}`, form);
    else             await api.post('/contacts', form);
    onSave();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-semibold text-lg">
            {contact?.id ? 'Edit Contact' : 'New Contact'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={20}/></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { key:'name',        label:'Name',        placeholder:'John Doe',          required:true  },
            { key:'phone',       label:'Phone',       placeholder:'+1234567890'                       },
            { key:'sip_address', label:'SIP Address', placeholder:'1002@localhost'                    },
            { key:'email',       label:'Email',       placeholder:'john@example.com'                  },
            { key:'notes',       label:'Notes',       placeholder:'Optional notes'                    },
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
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition">
            Save Contact
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [search,   setSearch]   = useState('');
  const [modal,    setModal]    = useState(null); // null | 'new' | contact object
  const { call }               = useSIP();

  const load = () => api.get('/contacts').then(r => setContacts(r.data));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm('Delete this contact?')) return;
    await api.delete(`/contacts/${id}`);
    load();
  };

  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search) ||
    c.sip_address?.includes(search)
  );

  return (
    <div className="max-w-4xl mx-auto">
      {modal !== null && (
        <ContactModal
          contact={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => { load(); setModal(null); }}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Contacts</h1>
        <button
          onClick={() => setModal('new')}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
        >
          <Plus size={16} /> Add Contact
        </button>
      </div>

      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search contacts..."
        className="w-full bg-gray-800 text-white px-4 py-3 rounded-xl border border-gray-700 focus:outline-none focus:border-blue-500 mb-4"
      />

      <div className="grid gap-3">
        {filtered.length === 0 ? (
          <div className="text-center text-gray-400 py-12">No contacts found</div>
        ) : filtered.map(c => (
          <div key={c.id} className="bg-gray-800 rounded-xl px-6 py-4 flex items-center justify-between hover:bg-gray-750 transition">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                {c.name[0]}
              </div>
              <div>
                <p className="text-white font-medium">{c.name}</p>
                <p className="text-gray-400 text-sm">{c.sip_address || c.phone || 'No address'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => call(c.sip_address?.split('@')[0] || c.phone)}
                className="p-2 bg-green-600/20 hover:bg-green-600 text-green-400 hover:text-white rounded-lg transition"
              >
                <Phone size={16} />
              </button>
              <button
                onClick={() => setModal(c)}
                className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-400 hover:text-white rounded-lg transition"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => remove(c.id)}
                className="p-2 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white rounded-lg transition"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
