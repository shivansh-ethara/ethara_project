import { CheckCircle2, CircleDashed, Activity, ArrowUp, ArrowDown, ArrowRight, Shield, Star, User } from 'lucide-react';

export function StatusBadge({ status }) {
  const map = {
    todo: { cls: 'bg-slate-100 text-slate-600 border border-slate-200', label: 'To Do', icon: CircleDashed },
    in_progress: { cls: 'bg-brand-50 text-brand-600 border border-brand-200', label: 'In Progress', icon: Activity },
    done: { cls: 'bg-emerald-50 text-emerald-600 border border-emerald-200', label: 'Done', icon: CheckCircle2 },
  };
  const s = map[status] || map.todo;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold shadow-sm gap-1.5 ${s.cls}`}>
      <Icon size={12} />
      {s.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const map = {
    low: { cls: 'bg-slate-50 text-slate-500 border border-slate-200', icon: ArrowDown },
    medium: { cls: 'bg-amber-50 text-amber-600 border border-amber-200', icon: ArrowRight },
    high: { cls: 'bg-red-50 text-red-600 border border-red-200', icon: ArrowUp },
  };
  const p = map[priority] || map.low;
  const Icon = p.icon;
  return (
    <span className={`inline-flex items-center justify-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm gap-1 ${p.cls}`}>
      <Icon size={12} />
      {priority}
    </span>
  );
}

export function RoleBadge({ role }) {
  const map = {
    admin: { cls: 'bg-indigo-50 text-indigo-600 border border-indigo-200', icon: Shield },
    owner: { cls: 'bg-brand-50 text-brand-600 border border-brand-200', icon: Star },
    member: { cls: 'bg-slate-50 text-slate-600 border border-slate-200', icon: User },
  };
  const r = map[role] || map.member;
  const Icon = r.icon;
  return (
    <span className={`inline-flex items-center justify-center rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider shadow-sm gap-1 ${r.cls}`}>
      <Icon size={10} />
      {role}
    </span>
  );
}
