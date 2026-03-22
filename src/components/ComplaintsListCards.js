function ComplaintsListCards({ complaints, t, onMarkResolved, onDelete }) {
  if (complaints.length === 0) {
    return <div className="card">{t.listEmpty}</div>;
  }

  return (
    <section className="list-grid">
      {complaints.map((item, index) => {
        const id = item.id;
        const statusDisplay = getStatusDisplay(item, t);
        const severitySource = item.severity || item.urgency;
        const canMutate = id !== undefined && id !== null && (onMarkResolved || onDelete);
        const isResolved =
          item.resolved === true || String(item.status || '').toLowerCase() === 'resolved';

        return (
          <article key={id ?? `${item.complaint_text}-${index}`} className="card complaint-card">
            <p className="complaint-text">{item.complaint_text || item.text || t.notAvailable}</p>
            <p>
              <strong>{t.category}:</strong> {item.category || t.notAvailable}
            </p>
            <p>
              <strong>{t.locationLabel}:</strong> {item.location || t.notAvailable}
            </p>
            <p>
              <strong>{t.statusLabel}:</strong> {statusDisplay}
            </p>
            <p>
              <strong>{t.severity}:</strong>{' '}
              <span className={`badge badge-${normalizeSeverity(severitySource)}`}>
                {severitySource || t.notAvailable}
              </span>
            </p>
            <p>
              <strong>{t.timestamp}:</strong> {formatDate(item.timestamp || item.created_at, t)}
            </p>
            {canMutate ? (
              <div className="complaint-card-actions">
                {!isResolved && onMarkResolved ? (
                  <button type="button" className="secondary-big-btn" onClick={() => onMarkResolved(id)}>
                    ✅ {t.markResolved}
                  </button>
                ) : null}
                {onDelete ? (
                  <button type="button" className="danger-outline-btn" onClick={() => onDelete(id)}>
                    🗑️ {t.deleteComplaint}
                  </button>
                ) : null}
              </div>
            ) : null}
          </article>
        );
      })}
    </section>
  );
}

function getStatusDisplay(item, t) {
  if (item.status) return item.status;
  if (item.urgency) return item.urgency;
  return t.notAvailable;
}

function normalizeSeverity(value = '') {
  const lowered = String(value).toLowerCase();
  if (lowered.includes('high')) return 'high';
  if (lowered.includes('medium')) return 'medium';
  return 'low';
}

function formatDate(dateValue, t) {
  if (!dateValue) return t.notAvailable;
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  return parsed.toLocaleString();
}

export default ComplaintsListCards;
