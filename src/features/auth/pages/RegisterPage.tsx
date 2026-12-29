
import { useState } from "react";
import type { FormEvent } from "react";

import { Link, useNavigate } from "react-router";

import {
  UserRound,
  Mail,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";

import { register } from "../api/authApi";

import {
  ApiError,
  getApiErrorMessage,
} from "../../../services/api/errors";

import "./LoginPage.css";

function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setSuccess(
        response.message || "Your account has been created successfully.",
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(getApiErrorMessage(err.data, err.message));
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to create your account. Please try again.");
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

        {success ? (
          <>
            <div className="login-heading">
              <h1>Account created</h1>
              <p>{success}</p>
            </div>

            <button
              type="button"
              className="login-submit-button"
              onClick={() => navigate("/login", { replace: true })}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "50px auto 0",
                gap: "8px",
              }}
            >
              Continue to sign in
              <ArrowRight size={20} />
            </button>
          </>
        ) : (
          <>
            <div className="login-heading">
              <h1>Create your account</h1>
              <p>Register for your OpenPLM Control Plane account.</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="login-field">
                <label htmlFor="name">Full name</label>

                <div className="login-input-wrapper">
                  <UserRound size={18} />

                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="email">Email address</label>

                <div className="login-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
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
                    autoComplete="new-password"
                    placeholder="Create a password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="confirm-password">
                  Confirm password
                </label>

                <div className="login-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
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
                {submitting ? "Creating account..." : "Create account"}
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="login-footer">
              Already have an account?{" "}
              <Link to="/login">Sign in</Link>
            </div>
          </>
        )}

        {success && (
          <div className="login-footer">
            OPENPLM Control Plane
          </div>
        )}
      </div>
    </div>
  );
}

export default RegisterPage;
