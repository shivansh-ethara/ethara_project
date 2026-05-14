import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { CheckSquare, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signup(form.name, form.email, form.password);
      navigate('/', { replace: true });
      toast.success('Account created');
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
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-accent-600 to-brand-600 opacity-90"></div>
          {/* Animated circles */}
          <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-brand-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-accent-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 translate-x-1/2 translate-y-1/2 animate-pulse" style={{ animationDelay: '2s'}}></div>
        </div>
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-indigo-600 shadow-lg">
            <CheckSquare size={24} strokeWidth={2.5} />
          </div>
          <span className="font-bold text-white tracking-tight text-xl">Team Tasks</span>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
            Join the workspace.
          </h1>
          <p className="text-indigo-100 text-lg max-w-md">
            Create an account to start collaborating with your team and get more done.
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50/50 relative">
        <div className="w-full max-w-md">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="text-center mb-10 lg:hidden">
              <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-lg mb-4">
                <CheckSquare size={24} strokeWidth={2.5} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
              <p className="text-slate-500 mt-2">Start managing your team's tasks</p>
            </div>
            
            <div className="hidden lg:block mb-8">
              <h2 className="text-3xl font-bold text-slate-900">Sign up</h2>
              <p className="text-slate-500 mt-2">Create an account to get started.</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5 glass-panel p-8">
              <div>
                <label className="label" htmlFor="name">Full Name</label>
                <input
                  id="name"
                  name="name"
                  className="input"
                  value={form.name}
                  onChange={onChange}
                  required
                  minLength={1}
                  maxLength={80}
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="label" htmlFor="email">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={onChange}
                  required
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <label className="label" htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="input"
                  value={form.password}
                  onChange={onChange}
                  required
                  minLength={6}
                  placeholder="••••••••"
                />
                <p className="text-xs text-slate-500 mt-2 font-medium">Must be at least 6 characters</p>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
                {loading ? 'Creating…' : 'Create account'}
                {!loading && <UserPlus size={18} />}
              </button>
              
              <div className="text-sm text-center text-slate-500 pt-4">
                Already have an account?{' '}
                <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
                  Sign in
                </Link>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
