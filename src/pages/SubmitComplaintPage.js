import { useState } from 'react';
import ComplaintForm from '../components/ComplaintForm';
import { createComplaint } from '../services/api';

function SubmitComplaintPage({ t, language = 'en', onComplaintCreated }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [aiInsight, setAiInsight] = useState(null);

  const handleComplaintSubmit = async (payload) => {
    if (!payload.complaint_text?.trim()) {
      return false;
    }
    if (!payload.location?.trim()) {
      setSubmitError(t.locationRequired || t.submitError);
      return false;
    }

    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    setAiInsight(null);

    try {
      const result = await createComplaint(payload);
      setSubmitSuccess(t.submitSuccess);

      if (result && typeof result === 'object') {
        const hasNlpFields =
          result.category != null ||
          result.sentiment != null ||
          result.urgency != null ||
          result.location != null;
        if (hasNlpFields) {
          setAiInsight({
            category: result.category,
            sentiment: result.sentiment,
            urgency: result.urgency,
            location: result.location,
            message: result.message,
          });
        }
      }

      onComplaintCreated?.();
      return true;
    } catch (error) {
      const detail = error.response?.data?.detail;
      const message =
        typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
            ? detail.map((d) => d.msg || d).join(' ')
            : error.message || t.submitError;
      setSubmitError(message);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="container submit-page-wrap">
      <ComplaintForm
        t={t}
        language={language}
        isSubmitting={isSubmitting}
        submitError={submitError}
        submitSuccess={submitSuccess}
        onComplaintSubmit={handleComplaintSubmit}
      />

      {aiInsight ? (
        <section className="card ai-insight-card" aria-live="polite">
          <h3 className="ai-insight-title">🤖 {t.aiSummaryTitle}</h3>
          <p className="ai-insight-note">{t.aiSummaryNote}</p>
          <ul className="ai-insight-list">
            {aiInsight.category ? (
              <li>
                <strong>{t.category}:</strong> {aiInsight.category}
              </li>
            ) : null}
            {aiInsight.sentiment ? (
              <li>
                <strong>{t.sentimentLabel}:</strong> {formatSentiment(aiInsight.sentiment, t)}
              </li>
            ) : null}
            {aiInsight.urgency ? (
              <li>
                <strong>{t.urgencyLabel}:</strong> {aiInsight.urgency}
              </li>
            ) : null}
            {aiInsight.location ? (
              <li>
                <strong>{t.extractedLocation}:</strong> {aiInsight.location}
              </li>
            ) : null}
            {aiInsight.message ? (
              <li>
                <strong>{t.statusLabel}:</strong> {aiInsight.message}
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}
    </main>
  );
}

function formatSentiment(s, t) {
  const x = String(s).toLowerCase();
  if (x.includes('pos')) return t.sentimentPositive;
  if (x.includes('neg')) return t.sentimentNegative;
  return t.sentimentNeutral;
}

export default SubmitComplaintPage;
