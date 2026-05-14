import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import Modal from '../components/Modal.jsx';
import {
  StatusBadge,
  PriorityBadge,
  RoleBadge,
} from '../components/Badges.jsx';
import {
  formatDate,
  toDateInput,
  fromDateInput,
  isOverdue,
} from '../lib/date.js';
import { ArrowLeft, Users, Plus, Trash2, Calendar, User, MoreHorizontal, Settings, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STATUSES = [
  { key: 'todo', label: 'To Do', color: 'slate' },
  { key: 'in_progress', label: 'In Progress', color: 'brand' },
  { key: 'done', label: 'Done', color: 'emerald' },
];

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [taskModal, setTaskModal] = useState(null);
  const [memberModal, setMemberModal] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [{ project }, { tasks }] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/tasks`),
      ]);
      setProject(project);
      setTasks(tasks);
    } catch (err) {
      toast.error(err.message);
      if (err.status === 404 || err.status === 403) navigate('/projects');
    } finally {
      setLoading(false);
    }
  }, [id, toast, navigate]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const myProjectRole = useMemo(() => {
    if (!project) return null;
    if (user.role === 'admin') return 'admin';
    if (String(project.owner?._id || project.owner) === user.id) return 'owner';
    const m = project.members?.find(
      (m) => String(m.user?._id || m.user) === user.id
    );
    return m?.role || null;
  }, [project, user]);

  const canManageProject = myProjectRole === 'owner' || myProjectRole === 'admin';

  const tasksByStatus = useMemo(() => {
    const grouped = { todo: [], in_progress: [], done: [] };
    for (const t of tasks) grouped[t.status]?.push(t);
    return grouped;
  }, [tasks]);

  const onStatusChange = async (task, newStatus) => {
    try {
      await api.patch(`/projects/${id}/tasks/${task._id}`, { status: newStatus });
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? { ...t, status: newStatus } : t))
      );
    } catch (err) {
      toast.error(err.message);
    }
  };

  const onDeleteTask = async (task) => {
    if (!confirm(`Delete task "${task.title}"?`)) return;
    try {
      await api.delete(`/projects/${id}/tasks/${task._id}`);
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
      toast.success('Task deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const onDeleteProject = async () => {
    if (!confirm(`Delete project "${project.name}" and all its tasks?`)) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success('Project deleted');
      navigate('/projects');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-brand-600">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
    </div>
  );
  if (!project) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand-600 transition-colors">
          <ArrowLeft size={16} /> All projects
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 bg-white/50 backdrop-blur-sm p-6 rounded-3xl border border-white shadow-sm">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{project.name}</h1>
            {myProjectRole && <RoleBadge role={myProjectRole} />}
          </div>
          {project.description && (
            <p className="text-slate-600 mt-2 max-w-3xl text-sm md:text-base leading-relaxed">{project.description}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button className="btn-secondary" onClick={() => setMemberModal(true)}>
            <Users size={16} /> Members ({project.members.length})
          </button>
          <button className="btn-primary" onClick={() => setTaskModal({ mode: 'create' })}>
            <Plus size={16} /> New task
          </button>
          {canManageProject && (
            <button className="btn-danger" onClick={onDeleteProject}>
              <Trash2 size={16} /> Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {STATUSES.map((col) => {
          const count = tasksByStatus[col.key]?.length || 0;
          return (
            <div key={col.key} className="flex flex-col bg-slate-50/50 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-sm p-4 h-full min-h-[500px]">
              <div className="flex items-center justify-between mb-4 px-2">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full bg-${col.color}-500`}></div>
                  <h2 className="font-bold text-slate-800">{col.label}</h2>
                </div>
                <span className="badge bg-white shadow-sm border-slate-200 text-slate-600 font-bold">
                  {count}
                </span>
              </div>
              
              <div className="flex-1 space-y-3 overflow-y-auto pb-2">
                <AnimatePresence>
                  {count === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-sm font-medium text-slate-400 py-12 border-2 border-dashed border-slate-200 rounded-2xl mx-2">
                      Drop tasks here
                    </motion.div>
                  )}
                  {tasksByStatus[col.key]?.map((t) => (
                    <TaskCard
                      key={t._id}
                      task={t}
                      onEdit={() => setTaskModal({ mode: 'edit', task: t })}
                      onStatusChange={onStatusChange}
                      onDelete={() => onDeleteTask(t)}
                      currentUserId={user.id}
                      myProjectRole={myProjectRole}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      {taskModal && (
        <TaskFormModal
          mode={taskModal.mode}
          task={taskModal.task}
          project={project}
          onClose={() => setTaskModal(null)}
          onSaved={async () => {
            setTaskModal(null);
            await loadAll();
          }}
        />
      )}

      {memberModal && (
        <MembersModal
          project={project}
          canManage={canManageProject}
          onClose={() => setMemberModal(false)}
          onUpdated={async () => {
            await loadAll();
          }}
        />
      )}
    </motion.div>
  );
}

function TaskCard({ task, onEdit, onStatusChange, onDelete, currentUserId, myProjectRole }) {
  const overdue = isOverdue(task);
  const isAssignee = String(task.assignee?._id || '') === currentUserId;
  const isCreator = String(task.createdBy?._id || '') === currentUserId;
  const canFullEdit = myProjectRole === 'admin' || myProjectRole === 'owner' || isCreator;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border group ${
        overdue ? 'border-red-200 shadow-red-100/50' : 'border-slate-200/60'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <PriorityBadge priority={task.priority} />
        {canFullEdit && (
          <button
            className="text-slate-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
            onClick={onDelete}
            title="Delete task"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <button
        onClick={onEdit}
        className="text-left font-bold text-slate-800 hover:text-brand-600 text-sm w-full block mb-2 leading-snug transition-colors"
      >
        {task.title}
      </button>

      {task.description && (
        <p className="text-xs text-slate-500 mb-4 line-clamp-2 leading-relaxed">{task.description}</p>
      )}

      <div className="flex flex-col gap-3 mt-auto pt-3 border-t border-slate-50">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <div className="flex items-center gap-1.5 min-w-0 bg-slate-50 px-2 py-1 rounded-md">
            <User size={12} className={task.assignee ? 'text-brand-500' : 'text-slate-400'} />
            <span className="truncate max-w-[100px]">{task.assignee ? task.assignee.name : 'Unassigned'}</span>
          </div>
          {task.dueDate && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-md ${overdue ? 'bg-red-50 text-red-600 font-bold' : 'bg-slate-50'}`}>
              <Clock size={12} />
              <span>{formatDate(task.dueDate)}</span>
            </div>
          )}
        </div>

        <select
          className={`text-xs w-full rounded-lg border-slate-200 bg-slate-50 px-2 py-1.5 focus:ring-brand-500 focus:border-brand-500 font-semibold cursor-pointer outline-none transition-colors ${
            task.status === 'todo' ? 'text-slate-600' : task.status === 'in_progress' ? 'text-brand-600 bg-brand-50 border-brand-100' : 'text-emerald-600 bg-emerald-50 border-emerald-100'
          }`}
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value)}
          disabled={!canFullEdit && !isAssignee}
          title={
            !canFullEdit && !isAssignee
              ? 'Only the assignee, creator, project owner, or admin can change status'
              : 'Change status'
          }
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>
    </motion.div>
  );
}

function TaskFormModal({ mode, task, project, onClose, onSaved }) {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  const participants = useMemo(() => {
    const all = [];
    if (project.owner) all.push(project.owner);
    for (const m of project.members) {
      if (m.user && !all.find((u) => String(u._id) === String(m.user._id))) {
        all.push(m.user);
      }
    }
    return all;
  }, [project]);

  const [form, setForm] = useState(() => ({
    title: task?.title || '',
    description: task?.description || '',
    assignee: task?.assignee?._id || '',
    status: task?.status || 'todo',
    priority: task?.priority || 'medium',
    dueDate: toDateInput(task?.dueDate),
  }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        assignee: form.assignee || null,
        status: form.status,
        priority: form.priority,
        dueDate: fromDateInput(form.dueDate),
      };

      if (mode === 'create') {
        await api.post(`/projects/${project._id}/tasks`, payload);
        toast.success('Task created');
      } else {
        await api.patch(`/projects/${project._id}/tasks/${task._id}`, payload);
        toast.success('Task updated');
      }
      await onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={mode === 'create' ? 'Create task' : 'Edit task'}
      size="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label">Title</label>
          <input
            className="input"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            maxLength={200}
            placeholder="What needs to be done?"
          />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            className="input min-h-[120px] resize-none"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            maxLength={5000}
            placeholder="Add more details about this task..."
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Assignee</label>
            <select
              className="input"
              value={form.assignee}
              onChange={(e) => setForm({ ...form, assignee: e.target.value })}
            >
              <option value="">Unassigned</option>
              {participants.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Due date</label>
            <input
              type="date"
              className="input"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select
              className="input"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : mode === 'create' ? 'Create Task' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function MembersModal({ project, canManage, onClose, onUpdated }) {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState(false);

  const search = async (q) => {
    setSearching(true);
    try {
      const { users } = await api.get('/users', { q });
      setUsers(users);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (canManage) search('');
  }, [canManage]);

  useEffect(() => {
    if (!canManage) return;
    const t = setTimeout(() => search(query), 300);
    return () => clearTimeout(t);
  }, [query, canManage]);

  const currentMemberIds = new Set(
    project.members.map((m) => String(m.user?._id || m.user))
  );

  const addMember = async (userId) => {
    setBusy(true);
    try {
      await api.post(`/projects/${project._id}/members`, { userId, role: 'member' });
      toast.success('Member added');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const updateRole = async (userId, role) => {
    setBusy(true);
    try {
      await api.patch(`/projects/${project._id}/members/${userId}`, { role });
      toast.success('Role updated');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const removeMember = async (userId) => {
    if (!confirm('Remove this member from the project?')) return;
    setBusy(true);
    try {
      await api.delete(`/projects/${project._id}/members/${userId}`);
      toast.success('Member removed');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Project Members" size="lg">
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wide">Current Team</h3>
          <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/50">
            {project.members.map((m) => {
              const u = m.user;
              const isOwnerRow = String(project.owner?._id || project.owner) === String(u._id);
              return (
                <li key={u._id} className="p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 truncate text-sm">{u.name}</div>
                      <div className="text-xs font-medium text-slate-500 truncate">{u.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {canManage && !isOwnerRow ? (
                      <>
                        <select
                          className="input !py-1.5 !px-2 !text-xs !w-auto font-medium"
                          value={m.role}
                          onChange={(e) => updateRole(u._id, e.target.value)}
                          disabled={busy}
                        >
                          <option value="member">Member</option>
                          <option value="owner">Owner</option>
                        </select>
                        <button
                          className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 py-1.5 rounded-md transition-colors"
                          onClick={() => removeMember(u._id)}
                          disabled={busy}
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <RoleBadge role={m.role} />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {canManage && (
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wide">Add New Members</h3>
            <input
              type="text"
              className="input bg-white"
              placeholder="Search users by name or email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <ul className="mt-3 max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/50">
              {searching && <li className="p-4 text-sm font-medium text-slate-500 text-center animate-pulse">Searching directory…</li>}
              {!searching && users.length === 0 && (
                <li className="p-4 text-sm font-medium text-slate-500 text-center">No users found matching "{query}"</li>
              )}
              {users
                .filter((u) => !currentMemberIds.has(String(u._id)))
                .map((u) => (
                  <li key={u._id} className="p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs shrink-0">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm truncate">{u.name}</div>
                        <div className="text-xs font-medium text-slate-500 truncate">{u.email}</div>
                      </div>
                    </div>
                    <button
                      className="btn-secondary !py-1.5 !px-3 text-xs"
                      onClick={() => addMember(u._id)}
                      disabled={busy}
                    >
                      Add to Project
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button className="btn-secondary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
