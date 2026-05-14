import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../contexts/ToastContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import Modal from '../components/Modal.jsx';
import { formatDate } from '../lib/date.js';
import { RoleBadge } from '../components/Badges.jsx';
import { FolderKanban, Plus, FolderPlus, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const containerVars = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVars = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', bounce: 0.4 } }
};

export default function Projects() {
  const { user } = useAuth();
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = () =>
    api
      .get('/projects')
      .then(({ projects }) => setProjects(projects))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const onCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/projects', form);
      toast.success('Project created');
      setCreating(false);
      setForm({ name: '', description: '' });
      setLoading(true);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const myRole = (p) => {
    if (user.role === 'admin') return 'admin';
    if (String(p.owner?._id || p.owner) === user.id) return 'owner';
    const m = p.members?.find(
      (m) => String(m.user?._id || m.user) === user.id
    );
    return m?.role || null;
  };

  return (
    <motion.div variants={containerVars} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={itemVars} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Projects</h1>
          <p className="text-slate-500 mt-1 font-medium">Organize your team's work into projects</p>
        </div>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus size={18} /> New project
        </button>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center h-64 text-brand-600">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
        </div>
      ) : projects.length === 0 ? (
        <motion.div variants={itemVars} className="card p-12 text-center flex flex-col items-center">
          <div className="w-20 h-20 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-500 mb-4">
            <FolderPlus size={40} />
          </div>
          <h2 className="text-xl text-slate-900 font-bold mb-2">No projects yet</h2>
          <p className="text-slate-500 max-w-md mx-auto">
            Create your first project to start organizing tasks and collaborating with your team.
          </p>
          <button className="btn-primary mt-6" onClick={() => setCreating(true)}>
            <Plus size={18} /> Create a project
          </button>
        </motion.div>
      ) : (
        <motion.div variants={itemVars} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => {
            const role = myRole(p);
            return (
              <Link
                key={p._id}
                to={`/projects/${p._id}`}
                className="card p-6 hover:-translate-y-1 hover:shadow-lg hover:border-brand-300 transition-all duration-300 group flex flex-col"
              >
                <div className="flex items-start justify-between mb-4 gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-50 to-indigo-50 border border-brand-100/50 flex items-center justify-center text-brand-600 shrink-0 group-hover:scale-110 transition-transform">
                    <FolderKanban size={24} />
                  </div>
                  {role && <RoleBadge role={role} />}
                </div>
                <h3 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-brand-600 transition-colors line-clamp-1">{p.name}</h3>
                <p className="text-sm text-slate-500 line-clamp-2 min-h-[2.5rem] flex-1">
                  {p.description || <span className="italic opacity-60">No description provided.</span>}
                </p>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md">
                    <Users size={14} /> {p.members?.length || 0}
                  </span>
                  <span>Updated {formatDate(p.updatedAt)}</span>
                </div>
              </Link>
            );
          })}
        </motion.div>
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Create new project"
      >
        <form onSubmit={onCreate} className="space-y-5">
          <div>
            <label className="label" htmlFor="p-name">Project Name</label>
            <input
              id="p-name"
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              maxLength={120}
              placeholder="e.g. Website Redesign"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-desc">Description</label>
            <textarea
              id="p-desc"
              className="input min-h-[120px] resize-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={2000}
              placeholder="What is this project about?"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setCreating(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create project'}
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
