export default function DashboardStats({ items }) {
  return (
    <dl className="dashboard-stats">
      {items.map(([label, total]) => <div className="panel" key={label}><dt>{label}</dt><dd>{total}</dd></div>)}
    </dl>
  )
}
