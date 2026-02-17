/**
 * Login page component with form for school administrator authentication.
 */
import React, { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useAlertDialog } from '../contexts/AlertDialogContext';

const Login: React.FC = () => {
  const [email, setEmail] = useState('admin@school.com');
  const [password, setPassword] = useState('admin123');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const { showAlert } = useAlertDialog();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    if (!email || !password) {
      await showAlert({
        variant: 'error',
        title: 'Missing Fields',
        message: 'Please fill in all fields.',
      });
      setIsLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      await showAlert({
        variant: 'error',
        title: 'Invalid Email',
        message: 'Please enter a valid email address.',
      });
      setIsLoading(false);
      return;
    }

    try {
      await login({ email, password });
      navigate('/');
    } catch (err: any) {
      const message = err.response?.data?.detail || 'Login failed. Please try again.';
      await showAlert({
        variant: 'error',
        title: 'Login Failed',
        message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-subtle)] p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--stroke)] bg-[var(--surface)] shadow-sm lg:grid-cols-[1.1fr_1fr]">
        <section className="hidden border-r border-[var(--stroke)] bg-[var(--surface-muted)] p-8 lg:block">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">School Fee Management</p>
          <h1 className="mt-3 text-xl font-semibold text-[var(--text)]">Admin Portal</h1>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Manage students, generate invoices, and track payment collections in one dashboard.
          </p>

          <div className="mt-8 rounded-xl border border-[var(--stroke)] bg-[var(--surface)] p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">What you can do</p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text)]">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
                Enroll and maintain complete student records.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
                Create invoices and follow pending balances.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
                Track payment progress in one workflow.
              </li>
            </ul>
          </div>
        </section>

        <section className="p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-[var(--text)]">Sign in</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Use your administrator credentials to continue.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="form-field">
              <span>Email</span>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@school.com"
                required
              />
            </label>

            <label className="form-field">
              <span>Password</span>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center rounded-md bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 rounded-md border border-[var(--stroke)] bg-[var(--surface-muted)] p-3 text-xs text-[var(--muted)]">
            Demo credentials: <span className="font-medium text-[var(--text)]">admin@school.com / admin123</span>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;
