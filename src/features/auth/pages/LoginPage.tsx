
import { useState } from "react";
import type { FormEvent } from "react";

import { Link, useNavigate } from "react-router";

import { LockKeyhole, Mail, ArrowRight } from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { ApiError, getApiErrorMessage } from "../../../services/api/errors";

import "./LoginPage.css";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login({
        email: email.trim(),
        password,
      });

      navigate("/", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(getApiErrorMessage(err.data, err.message));
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to sign in. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <img
            src="/brand/openplm-logo-dark.svg"
            alt="OPENPLM"
          />
        </div>

        <div className="login-heading">
          <h1>Welcome back</h1>
          <p>Sign in to your OpenPLM Control Plane account.</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-field">
            <label htmlFor="email">Email address</label>

            <div className="login-input-wrapper">
              <Mail size={18} />

              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="you@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="password">Password</label>

            <div className="login-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-submit-button"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign in"}
            {!submitting && <ArrowRight size={17} />}
          </button>
        </form>

        <div className="login-footer">
          <p>
            Don't have an account?{" "}
            <Link to="/register">Create an account</Link>
          </p>
          OPENPLM Control Plane
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
