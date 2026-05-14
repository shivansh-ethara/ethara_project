import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../contexts/ToastContext.jsx';
import { StatusBadge, PriorityBadge } from '../components/Badges.jsx';
import { formatDate, isOverdue } from '../lib/date.js';
import { Briefcase, ListTodo, UserCheck, UserPlus, AlertCircle, Clock, Activity, CheckCircle2, CircleDashed } from 'lucide-react';
import { motion } from 'framer-motion';

function StatCard({ label, value, icon: Icon, color = 'brand' }) {
  const colorStyles = {
    brand: 'from-brand-500 to-brand-600 text-brand-600 bg-brand-50 border-brand-100',
    emerald: 'from-emerald-500 to-emerald-600 text-emerald-600 bg-emerald-50 border-emerald-100',
    amber: 'from-amber-500 to-amber-600 text-amber-600 bg-amber-50 border-amber-100',
    red: 'from-red-500 to-red-600 text-red-600 bg-red-50 border-red-100',
    slate: 'from-slate-500 to-slate-600 text-slate-600 bg-slate-50 border-slate-100',
    indigo: 'from-indigo-500 to-indigo-600 text-indigo-600 bg-indigo-50 border-indigo-100',
  };
  
  return (
    <div className="card p-5 relative overflow-hidden group hover:shadow-md hover:-translate-y-1 transition-all duration-300">
      <div className="absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none">
        <Icon size={120} />
      </div>
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorStyles[color].split(' ').slice(2).join(' ')}`}>
          <Icon size={20} />
        </div>
        <div className="text-sm font-semibold text-slate-600">{label}</div>
      </div>
      <div className={`text-4xl font-bold bg-gradient-to-br ${colorStyles[color].split(' ').slice(0, 2).join(' ')} bg-clip-text text-transparent`}>
        {value}
      </div>
    </div>
  );
}

const containerVars = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVars = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', bounce: 0.4 } }
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api
      .get('/dashboard')
      .then(setData)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-brand-600">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
    </div>
  );
  
  if (!data) return <div className="text-slate-500 text-center py-12">No data available.</div>;

  const { totals, statusCounts, overdueTasks, recentTasks } = data;

  return (
    <motion.div 
      variants={containerVars}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      <motion.div variants={itemVars}>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-slate-500 mt-1 font-medium">Here's what's happening across your workspace.</p>
      </motion.div>

      <motion.div variants={itemVars} className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard label="Projects" value={totals.projects} color="indigo" icon={Briefcase} />
        <StatCard label="Total tasks" value={totals.tasks} color="slate" icon={ListTodo} />
        <StatCard label="Assigned to me" value={totals.assignedToMe} color="brand" icon={UserCheck} />
        <StatCard label="Created by me" value={totals.createdByMe} color="amber" icon={UserPlus} />
        <StatCard label="Overdue" value={totals.overdue} color="red" icon={AlertCircle} />
      </motion.div>

      <motion.div variants={itemVars} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 flex items-center justify-between border-slate-200">
          <div>
            <div className="text-sm font-semibold text-slate-500 mb-1">To Do</div>
            <div className="text-3xl font-bold text-slate-700">{statusCounts.todo}</div>
          </div>
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
            <CircleDashed size={24} />
          </div>
        </div>
        <div className="card p-6 flex items-center justify-between border-brand-200 bg-brand-50/30">
          <div>
            <div className="text-sm font-semibold text-brand-600 mb-1">In Progress</div>
            <div className="text-3xl font-bold text-brand-700">{statusCounts.in_progress}</div>
          </div>
          <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center text-brand-600">
            <Activity size={24} />
          </div>
        </div>
        <div className="card p-6 flex items-center justify-between border-emerald-200 bg-emerald-50/30">
          <div>
            <div className="text-sm font-semibold text-emerald-600 mb-1">Done</div>
            <div className="text-3xl font-bold text-emerald-700">{statusCounts.done}</div>
          </div>
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
            <CheckCircle2 size={24} />
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVars} className="card overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-red-500" />
              <h2 className="text-lg font-bold text-slate-900">Overdue tasks</h2>
            </div>
            {overdueTasks.length > 0 && (
              <span className="badge bg-red-100 text-red-700 font-bold">{overdueTasks.length}</span>
            )}
          </div>
          <div className="p-2">
            {overdueTasks.length === 0 ? (
              <div className="text-sm font-medium text-slate-500 py-10 text-center flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">🎉</div>
                You're all caught up! Nothing overdue.
              </div>
            ) : (
              <ul className="space-y-1">
                {overdueTasks.map((t) => (
                  <li key={t._id} className="p-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 group">
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/projects/${t.project._id}`}
                        className="font-semibold text-slate-800 hover:text-brand-600 truncate block transition-colors"
                      >
                        {t.title}
                      </Link>
                      <div className="text-xs font-medium text-slate-500 mt-1 flex items-center gap-2">
                        <span className="truncate max-w-[120px]">{t.project.name}</span>
                        {t.assignee && <span className="text-slate-400">• <span className="text-slate-600">{t.assignee.name}</span></span>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <div className="text-xs text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-full">
                        {formatDate(t.dueDate)}
                      </div>
                      <StatusBadge status={t.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </motion.div>

        <motion.div variants={itemVars} className="card overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-brand-500" />
              <h2 className="text-lg font-bold text-slate-900">Recent activity</h2>
            </div>
          </div>
          <div className="p-2">
            {recentTasks.length === 0 ? (
              <div className="text-sm font-medium text-slate-500 py-10 text-center flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
                  <ListTodo size={24} />
                </div>
                No tasks yet. Create a project to get started.
              </div>
            ) : (
              <ul className="space-y-1">
                {recentTasks.map((t) => (
                  <li key={t._id} className="p-3 rounded-xl hover:bg-slate-50 transition-colors flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/projects/${t.project._id}`}
                        className="font-semibold text-slate-800 hover:text-brand-600 truncate block transition-colors"
                      >
                        {t.title}
                      </Link>
                      <div className="text-xs font-medium text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                        <span className="truncate max-w-[120px]">{t.project.name}</span>
                        {t.assignee && <span className="text-slate-400">• <span className="text-slate-600">{t.assignee.name}</span></span>}
                        {isOverdue(t) && (
                          <span className="text-red-600 font-bold bg-red-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                            <Clock size={10} /> overdue
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <StatusBadge status={t.status} />
                      <PriorityBadge priority={t.priority} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
