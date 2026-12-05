import { Link } from 'react-router-dom';
import { vi } from '../../core/i18n/vi';
import './layouts.css';

export function NotFoundPage() {
  return (
    <section className="foundation-card" aria-labelledby="not-found-title">
      <span className="not-found-code">{vi.notFound.code}</span>
      <h1 id="not-found-title" className="foundation-heading">
        {vi.notFound.title}
      </h1>
      <p className="foundation-lead">{vi.notFound.description}</p>
      <div className="app-state-actions">
        <Link to="/" className="app-btn app-btn--primary">
          {vi.nav.backHome}
        </Link>
      </div>
    </section>
  );
}
