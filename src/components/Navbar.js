import { Link, NavLink } from 'react-router-dom';
import { languages } from '../i18n';

function Navbar({ currentLanguage, onLanguageChange, t }) {
  return (
    <header className="navbar navbar-india">
      <Link className="brand" to="/">
        <span className="brand-icon">♻</span>
        <span>{t.appTitle}</span>
      </Link>
      <nav className="nav-links">
        <NavLink to="/">🏠 {t.navHome}</NavLink>
        <NavLink to="/submit">🗑️ {t.navSubmit}</NavLink>
        <NavLink to="/complaints">📊 {t.navComplaints}</NavLink>
        <NavLink to="/map">📍 {t.navMap}</NavLink>
      </nav>
      <div className="language-picker">
        <label htmlFor="language">{t.languageLabel}</label>
        <select
          id="language"
          value={currentLanguage}
          onChange={(event) => onLanguageChange(event.target.value)}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}

export default Navbar;
