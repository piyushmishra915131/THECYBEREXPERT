"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function OwnerLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/project-editor/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        setMessage(response.status === 503
          ? "Owner login is not configured. Set the server environment variables first."
          : response.status === 429
            ? "Too many attempts. Try again later."
            : "Incorrect password.");
        return;
      }

      setPassword("");
      router.refresh();
    } catch (error) {
      console.error("Owner login request failed.", error);
      setMessage("Login could not connect to the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="owner-login-panel">
      <p className="eyebrow">PRIVATE AREA</p>
      <h1>Owner login</h1>
      <p>Sign in to manage project cards and paid project access. This page is not linked from the public portfolio.</p>
      <form className="owner-login-form" onSubmit={handleSubmit}>
        <label htmlFor="project-editor-password">Owner password</label>
        <input
          id="project-editor-password"
          type="password"
          autoComplete="current-password"
          minLength={16}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit" className="project-management-button" disabled={submitting}>
          {submitting ? "Checking…" : "Unlock project editor"}
        </button>
      </form>
      {message && <p className="project-editor-error" role="alert">{message}</p>}
    </section>
  );
}
