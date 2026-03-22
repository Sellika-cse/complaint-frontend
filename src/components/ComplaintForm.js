import { useCallback, useEffect, useRef, useState } from 'react';
import { getSpeechRecognitionConstructor, SPEECH_LANG } from '../speech';

function ComplaintForm({
  t,
  language = 'en',
  isSubmitting = false,
  submitError = '',
  submitSuccess = '',
  onComplaintSubmit,
}) {
  const [text, setText] = useState('');
  const [complaintType, setComplaintType] = useState('garbage');
  const [location, setLocation] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [micActive, setMicActive] = useState(false);
  const [stepError, setStepError] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          try {
            recognitionRef.current.stop();
          } catch {
            /* ignore */
          }
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    }
    setMicActive(false);
  }, []);

  const toggleVoiceInput = useCallback(() => {
    setVoiceError('');

    if (micActive && recognitionRef.current) {
      stopListening();
      return;
    }

    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      setVoiceError(t.voiceNotSupported);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = SPEECH_LANG[language] || SPEECH_LANG.en;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setMicActive(true);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript)
        .filter(Boolean)
        .join(' ')
        .trim();
      if (transcript) {
        setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };

    recognition.onerror = (event) => {
      setMicActive(false);
      recognitionRef.current = null;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError(t.voicePermissionDenied);
      } else if (event.error === 'no-speech') {
        setVoiceError(t.voiceNoSpeech);
      } else if (event.error === 'aborted') {
        return;
      } else {
        setVoiceError(t.voiceGenericError);
      }
    };

    recognition.onend = () => {
      setMicActive(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setVoiceError(t.voiceGenericError);
      setMicActive(false);
      recognitionRef.current = null;
    }
  }, [language, micActive, stopListening, t]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!text.trim() || !location.trim() || !onComplaintSubmit) {
      return;
    }

    const ok = await onComplaintSubmit({
      complaint_text: text.trim(),
      category: complaintType,
      location: location.trim(),
      language,
    });

    if (ok) {
      setText('');
      setComplaintType('garbage');
      setLocation('');
      setCurrentStep(1);
    }
  };

  const stepProgress = `${Math.round((currentStep / 3) * 100)}%`;
  const textareaLang = language === 'hi' ? 'hi' : language === 'ta' ? 'ta' : 'en';

  return (
    <section className="card form-card form-card-india">
      <div className="form-card-header">
        <h2>🗑️ {t.submitTitle}</h2>
        <p className="form-card-sub">{t.submitHint}</p>
      </div>

      <div className="step-progress-wrap">
        <div className="step-progress-labels">
          <span className={currentStep >= 1 ? 'done' : ''}>① {t.stepType}</span>
          <span className={currentStep >= 2 ? 'done' : ''}>② {t.stepLocation}</span>
          <span className={currentStep >= 3 ? 'done' : ''}>③ {t.stepDescribe}</span>
        </div>
        <div className="step-progress-head" aria-hidden>
          <span className={currentStep >= 1 ? 'active' : ''}>1</span>
          <span className={currentStep >= 2 ? 'active' : ''}>2</span>
          <span className={currentStep >= 3 ? 'active' : ''}>3</span>
        </div>
        <div className="progress-track step-progress-track">
          <div className="progress-fill step-progress-fill" style={{ width: stepProgress }} />
        </div>
      </div>

      <form onSubmit={handleSubmit} lang={textareaLang}>
        {currentStep === 1 ? (
          <div className="step-card-block">
            <label>{t.complaintType}</label>
            <div className="type-card-grid">
              <button
                type="button"
                className={`type-card ${complaintType === 'garbage' ? 'selected' : ''}`}
                onClick={() => setComplaintType('garbage')}
              >
                <span className="type-icon">🗑️</span>
                <span>{t.complaintTypeGarbage}</span>
              </button>
              <button
                type="button"
                className={`type-card ${complaintType === 'water' ? 'selected' : ''}`}
                onClick={() => setComplaintType('water')}
              >
                <span className="type-icon">💧</span>
                <span>{t.complaintTypeWater}</span>
              </button>
              <button
                type="button"
                className={`type-card ${complaintType === 'road' ? 'selected' : ''}`}
                onClick={() => setComplaintType('road')}
              >
                <span className="type-icon">🛣️</span>
                <span>{t.complaintTypeRoad}</span>
              </button>
            </div>
          </div>
        ) : null}

        {currentStep === 2 ? (
          <div className="step-card-block">
            <label htmlFor="location">{t.locationLabel}</label>
            <div className="location-input-wrap">
              <span className="location-icon">📍</span>
              <input
                id="location"
                type="text"
                value={location}
                placeholder={t.locationPlaceholder}
                lang={textareaLang}
                autoComplete="street-address"
                onChange={(event) => setLocation(event.target.value)}
              />
            </div>
            <button type="button" className="secondary-big-btn">
              📍 {t.useCurrentLocation}
            </button>
          </div>
        ) : null}

        {currentStep === 3 ? (
          <div className="step-card-block">
            <label htmlFor="complaint-input">{t.complaintInput}</label>
            {micActive ? <p className="listening-banner">🎤 {t.listening}</p> : null}
            <div className="voice-input-row">
              <textarea
                id="complaint-input"
                rows={6}
                className="complaint-textarea-large"
                placeholder={t.complaintPlaceholder}
                value={text}
                lang={textareaLang}
                dir="auto"
                spellCheck
                onChange={(event) => setText(event.target.value)}
              />
              <button
                type="button"
                className={`mic-button ${micActive ? 'is-listening' : ''}`}
                aria-label={t.micInput}
                aria-pressed={micActive}
                title={t.micInput}
                onClick={toggleVoiceInput}
              >
                🎤
              </button>
            </div>
            {voiceError ? <p className="error-text voice-error">{voiceError}</p> : null}
          </div>
        ) : null}

        <div className="step-actions">
          {currentStep > 1 ? (
            <button type="button" className="secondary-big-btn" onClick={() => setCurrentStep(currentStep - 1)}>
              ← {t.backBtn}
            </button>
          ) : null}

          {currentStep < 3 ? (
            <button
              type="button"
              className="btn-primary-india"
              onClick={() => {
                if (currentStep === 2 && !location.trim()) {
                  setStepError(t.locationRequired);
                  return;
                }
                setStepError('');
                setCurrentStep(currentStep + 1);
              }}
            >
              {t.nextBtn} →
            </button>
          ) : (
            <button type="submit" className="btn-submit-india" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="btn-loading">
                  <span className="spinner-dot" />
                  {t.submitting}
                </span>
              ) : (
                `✅ ${t.submitButton}`
              )}
            </button>
          )}
        </div>
      </form>

      {stepError ? <p className="error-text">{stepError}</p> : null}
      {submitError ? <p className="error-text">{submitError}</p> : null}

      {submitSuccess ? (
        <div className="result-box result-success-india">
          <p className="success-text">✅ {submitSuccess}!</p>
        </div>
      ) : null}
    </section>
  );
}

export default ComplaintForm;
