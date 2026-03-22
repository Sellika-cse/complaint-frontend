import { useState } from 'react';
import ComplaintsListCards from '../components/ComplaintsListCards';
import { deleteComplaint, updateComplaint } from '../services/api';

function ComplaintsPage({ complaints, loading, error, t, onRefresh }) {
  const [actionError, setActionError] = useState('');

  const handleMarkResolved = async (id) => {
    if (!id && id !== 0) return;
    setActionError('');
    try {
      await updateComplaint(id, { status: 'resolved' });
      await onRefresh?.();
    } catch (e) {
      setActionError(t.actionError);
    }
  };

  const handleDelete = async (id) => {
    if (!id && id !== 0) return;
    setActionError('');
    try {
      await deleteComplaint(id);
      await onRefresh?.();
    } catch (e) {
      setActionError(t.actionError);
    }
  };

  return (
    <main className="container">
      <section className="section-header complaints-page-header">
        <h1>{t.listTitle}</h1>
        <button type="button" className="secondary-big-btn refresh-complaints-btn" onClick={() => onRefresh?.()}>
          🔄 {t.refreshList}
        </button>
      </section>
      {actionError ? <p className="error-text">{actionError}</p> : null}
      {loading ? <div className="card">{t.loading}</div> : null}
      {error ? <div className="card error-text">{error}</div> : null}
      {!loading && !error ? (
        <ComplaintsListCards
          complaints={complaints}
          t={t}
          onMarkResolved={handleMarkResolved}
          onDelete={handleDelete}
        />
      ) : null}
    </main>
  );
}

export default ComplaintsPage;
