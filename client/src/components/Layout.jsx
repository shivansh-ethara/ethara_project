import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { LayoutDashboard, FolderKanban, LogOut, CheckSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const linkBase =
  'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-300';
const inactive = 'text-slate-600 hover:bg-white/80 hover:shadow-sm hover:text-brand-600';
const active = 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-500/10';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-200/40 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -z-10 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent-200/40 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -z-10 animate-pulse" style={{ animationDelay: '2s'}}></div>

      <header className="sticky top-4 z-40 px-4">
        <div className="max-w-7xl mx-auto glass-panel px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-lg shadow-brand-500/30">
                <CheckSquare size={20} strokeWidth={2.5} />
              </div>
              <span className="font-bold text-slate-900 tracking-tight text-lg">Team Tasks</span>
            </div>
            <nav className="flex gap-2">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}
              >
                <LayoutDashboard size={18} />
                Dashboard
              </NavLink>
              <NavLink
                to="/projects"
                className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}
              >
                <FolderKanban size={18} />
                Projects
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-semibold text-slate-900">{user?.name}</div>
              <div className="text-xs text-slate-500 flex items-center gap-1 justify-end font-medium">
                {user?.email}
                {user?.role === 'admin' && <span className="badge-admin scale-90 origin-right">Admin</span>}
              </div>
            </div>
            <button onClick={onLogout} className="btn-secondary rounded-full w-10 h-10 p-0 flex items-center justify-center" title="Logout">
              <LogOut size={18} className="text-slate-600" />
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
