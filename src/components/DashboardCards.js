function DashboardCards({ complaints, t }) {
  const total = complaints.length;
  const highSeverity = complaints.filter(
    (item) => normalizeSeverity(item.severity || item.urgency) === 'high'
  ).length;
  const resolved = complaints.filter(
    (item) =>
      item.resolved === true || String(item.status || '').toLowerCase() === 'resolved'
  ).length;
  const pending = Math.max(0, total - resolved);
  const progress = total === 0 ? 100 : Math.round((resolved / total) * 100);
  const areaBadge = getAreaBadge(progress, t);

  return (
    <>
      <section className="card clean-score-card clean-score-india score-anim">
        <div className="clean-score-top">
          <h3>🌱 {t.cleanVillageScore}</h3>
          <span className={`area-badge area-badge-${areaBadge.level}`}>
            {areaBadge.icon} {areaBadge.label}
          </span>
        </div>
        <div className="progress-track clean-score-track">
          <div className="progress-fill clean-score-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="score-value">{progress}%</p>
      </section>

      <section className="card-grid stat-grid-india">
        <article className="card stat-card stat-card-anim" style={{ animationDelay: '0.05s' }}>
          <h3>📊 {t.totalShort}</h3>
          <p>{total}</p>
        </article>
        <article className="card stat-card stat-card-anim" style={{ animationDelay: '0.12s' }}>
          <h3>✅ {t.resolvedShort}</h3>
          <p>{resolved}</p>
          <small>{total ? Math.round((resolved / total) * 100) : 100}%</small>
        </article>
        <article className="card stat-card stat-card-anim" style={{ animationDelay: '0.19s' }}>
          <h3>🕒 {t.pendingShort}</h3>
          <p>{pending}</p>
          <small>{total ? Math.round((pending / total) * 100) : 0}%</small>
        </article>
        <article className="card stat-card stat-card-anim" style={{ animationDelay: '0.26s' }}>
          <h3>🔴 {t.criticalShort}</h3>
          <p>{highSeverity}</p>
          <small>{total ? Math.round((highSeverity / total) * 100) : 0}%</small>
        </article>
      </section>
    </>
  );
}

function normalizeSeverity(value = '') {
  const lowered = String(value).toLowerCase();
  if (lowered.includes('high')) return 'high';
  if (lowered.includes('medium')) return 'medium';
  return 'low';
}

function getAreaBadge(progress, t) {
  if (progress >= 75) return { level: 'clean', icon: '🟢', label: t.cleanArea };
  if (progress >= 40) return { level: 'attention', icon: '🟡', label: t.needsAttention };
  return { level: 'critical', icon: '🔴', label: t.criticalArea };
}

export default DashboardCards;
