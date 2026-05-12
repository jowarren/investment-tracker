interface Props {
  label: string;
  value: string;
  sub?: string;
  positive?: boolean | null; // null = neutral
}

export default function KPICard({ label, value, sub, positive }: Props) {
  const valueColor =
    positive === null || positive === undefined
      ? 'text-slate-900'
      : positive
      ? 'text-emerald-600'
      : 'text-red-600';

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col gap-1">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`text-2xl font-bold tabular-nums ${valueColor}`}>{value}</p>
      {sub && <p className="text-sm text-slate-500">{sub}</p>}
    </div>
  );
}
