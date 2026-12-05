import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { FoundationError } from '../../../../core/errors/error-messages';
import { vi } from '../../../../core/i18n/vi';
import { AppError } from '../../../../core/ui/AppError';
import { mapFirebaseAuthError } from '../../data/admin-profile-mapper';
import { useAuthSession } from '../useAuthSession';
import './AdminLoginPage.css';

interface LocationState {
  from?: string;
}

export default function AdminLoginPage() {
  const { state: authState, signIn } = useAuthSession();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as LocationState | null;
  const redirectTarget =
    locationState?.from && locationState.from.startsWith('/admin') ? locationState.from : '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<FoundationError | null>(null);

  const activeError =
    formError ?? (authState.status === 'unauthorized' ? authState.error : null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      await signIn({ email, password });
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setFormError(mapFirebaseAuthError(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="login-card" aria-labelledby="admin-login-title">
      <h1 id="admin-login-title" className="foundation-heading">
        {vi.auth.loginTitle}
      </h1>
      <p className="foundation-lead">{vi.auth.loginSubtitle}</p>

      {activeError ? (
        <div style={{ marginTop: 'var(--space-lg)' }}>
          <AppError error={activeError} />
        </div>
      ) : null}

      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <div className="login-field">
          <label htmlFor="admin-email" className="login-label">
            {vi.auth.emailLabel}
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            className="login-input"
            placeholder={vi.auth.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
            required
          />
        </div>

        <div className="login-field">
          <label htmlFor="admin-password" className="login-label">
            {vi.auth.passwordLabel}
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            className="login-input"
            placeholder={vi.auth.passwordPlaceholder}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            required
          />
        </div>

        <button
          type="submit"
          className="app-btn app-btn--primary login-submit"
          disabled={submitting}
        >
          {submitting ? vi.auth.submittingLogin : vi.auth.submitLogin}
        </button>
      </form>
    </section>
  );
}
