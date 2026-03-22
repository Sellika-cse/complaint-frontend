import { Link } from 'react-router-dom';
import DashboardCards from '../components/DashboardCards';
import ComplaintsListCards from '../components/ComplaintsListCards';

function HomePage({ complaints, t }) {
  return (
    <main className="container">
      <section className="hero card hero-india">
        <p className="hero-badge">{t.heroBadge}</p>
        <h1>{t.welcome}</h1>
        <p className="hero-sub">{t.subtitle}</p>
        <div className="hero-actions">
          <p className="hero-action-label">🗑️ {t.quickAction}</p>
          <Link to="/submit" className="primary-link-button">
            🗑️ {t.startSubmit}
          </Link>
        </div>
      </section>

      <DashboardCards complaints={complaints} t={t} />

      <section className="section-header">
        <h2>📊 {t.recentComplaints}</h2>
      </section>
      <ComplaintsListCards complaints={complaints.slice(0, 3)} t={t} />
    </main>
  );
}

export default HomePage;
