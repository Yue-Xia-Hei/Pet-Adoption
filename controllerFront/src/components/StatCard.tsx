import type { ReactNode } from 'react';

type Props = {
  title: string;
  value: string | number;
  icon: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
};

const toneClasses: Record<NonNullable<Props['tone']>, string> = {
  default: 'bg-orange-100 text-orange-600',
  success: 'bg-green-100 text-green-600',
  warning: 'bg-amber-100 text-amber-600',
  danger: 'bg-red-100 text-red-600',
};

export default function StatCard({ title, value, icon, tone = 'default' }: Props) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${toneClasses[tone]}`}>
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      <div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-extrabold text-on-surface">{value}</p>
      </div>
    </div>
  );
}
