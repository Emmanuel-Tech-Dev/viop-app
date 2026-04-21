import { NavLink } from 'react-router-dom';
import { Phone, Users, Clock, Voicemail, Video, LayoutDashboard, LogOut } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const links = [
  { to: '/', icon: Phone, label: 'Softphone' },
  { to: '/contacts', icon: Users, label: 'Contacts' },
  { to: '/history', icon: Clock, label: 'Call History' },
  { to: '/voicemail', icon: Voicemail, label: 'Voicemail' },
  { to: '/conference', icon: Video, label: 'Conference' },
  { to: '/admin', icon: LayoutDashboard, label: 'Admin' },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();

  console.log(user)

  return (
    <aside className="w-64 bg-gray-900 h-screen flex flex-col border-r border-gray-800">
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-xl font-bold text-white">📞 VoIP App</h1>
        <p className="text-gray-400 text-sm mt-1">Ext: {user?.sip_extension?.toString?.() ?? ''}</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition
               ${isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
            {user?.name?.[0]}
          </div>
          <div>
            <p className="text-white text-sm font-medium">{user?.name}</p>
            <p className="text-gray-400 text-xs">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm transition w-full"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </aside>
  );
}
