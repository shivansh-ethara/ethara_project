import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { CheckSquare, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [email, setEmail] = useState('admin@demo.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      const to = location.state?.from?.pathname || '/';
      navigate(to, { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-accent-600 to-indigo-900 opacity-90"></div>
          {/* Animated circles */}
          <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-brand-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-accent-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 translate-x-1/2 translate-y-1/2 animate-pulse" style={{ animationDelay: '2s'}}></div>
        </div>
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-brand-600 shadow-lg">
            <CheckSquare size={24} strokeWidth={2.5} />
          </div>
          <span className="font-bold text-white tracking-tight text-xl">Team Tasks</span>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
            Manage your team's work in one unified space.
          </h1>
          <p className="text-brand-100 text-lg max-w-md">
            Assign tasks, track progress, and collaborate seamlessly with advanced role-based access control.
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50/50 relative">
        <div className="w-full max-w-md">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="text-center mb-10 lg:hidden">
              <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-lg mb-4">
                <CheckSquare size={24} strokeWidth={2.5} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
              <p className="text-slate-500 mt-2">Sign in to Team Task Manager</p>
            </div>
            
            <div className="hidden lg:block mb-8">
              <h2 className="text-3xl font-bold text-slate-900">Sign in</h2>
              <p className="text-slate-500 mt-2">Welcome back! Please enter your details.</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5 glass-panel p-8">
              <div>
                <label className="label" htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                />
              </div>
              <div>
                <label className="label" htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
                {loading ? 'Signing in…' : 'Sign in'}
                {!loading && <ArrowRight size={18} />}
              </button>
              
              <div className="text-sm text-center text-slate-500 pt-4">
                Don't have an account?{' '}
                <Link to="/signup" className="text-brand-600 font-semibold hover:underline">
                  Sign up
                </Link>
              </div>
            </form>

            <div className="mt-8 bg-white/60 backdrop-blur-md rounded-2xl p-5 border border-white shadow-sm text-sm text-slate-600">
              <div className="font-semibold mb-3 text-slate-800 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-500"></span>
                Demo Accounts
              </div>
              <div className="space-y-2 font-mono">
                <div className="flex justify-between items-center bg-white/50 p-2 rounded-lg border border-slate-100 hover:bg-white transition-colors cursor-pointer" onClick={() => { setEmail('admin@demo.com'); setPassword('admin123'); }}>
                  <span>admin@demo.com <span className="text-slate-400 px-1">/</span> admin123</span>
                  <span className="badge-admin scale-75 origin-right">admin</span>
                </div>
                <div className="flex justify-between items-center bg-white/50 p-2 rounded-lg border border-slate-100 hover:bg-white transition-colors cursor-pointer" onClick={() => { setEmail('alice@demo.com'); setPassword('alice123'); }}>
                  <span>alice@demo.com <span className="text-slate-400 px-1">/</span> alice123</span>
                  <span className="badge-member scale-75 origin-right">member</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
