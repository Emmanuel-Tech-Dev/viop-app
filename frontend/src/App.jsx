import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import Sidebar from './components/Layout/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Contacts from './pages/Contacts';
import CallHistory from './pages/CallHistory';
import Voicemail from './pages/Voicemail';
import Conference from './pages/Conference';
import Admin from './pages/Admin';

function PrivateLayout({ children }) {
  return (
    <div className="flex h-screen bg-gray-950">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { token } = useAuthStore();
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <PrivateLayout>
              <Routes>
                <Route path="/"           element={<Dashboard />}  />
                <Route path="/contacts"   element={<Contacts />}   />
                <Route path="/history"    element={<CallHistory />} />
                <Route path="/voicemail"  element={<Voicemail />}  />
                <Route path="/conference" element={<Conference />}  />
                <Route path="/admin"      element={<Admin />}       />
              </Routes>
            </PrivateLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
