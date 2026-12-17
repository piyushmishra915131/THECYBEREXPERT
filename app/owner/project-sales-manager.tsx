"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { ProjectSale } from "../project-sales";

type SaleDraft = {
  projectKey: string;
  repository: string;
  title: string;
  description: string;
  imageUrl: string;
  priceInRupees: string;
  demoUrl: string;
  listed: boolean;
};

const blankDraft: SaleDraft = {
  projectKey: "",
  repository: "",
  title: "",
  description: "",
  imageUrl: "",
  priceInRupees: "0",
  demoUrl: "",
  listed: true,
};

function isProjectSale(value: unknown): value is ProjectSale {
  if (typeof value !== "object" || value === null) return false;
  const sale = value as Record<string, unknown>;
  return typeof sale.projectKey === "string" &&
    typeof sale.repository === "string" &&
    typeof sale.title === "string" &&
    typeof sale.description === "string" &&
    (typeof sale.imageUrl === "string" || sale.imageUrl === null) &&
    typeof sale.pricePaise === "number" &&
    (typeof sale.demoUrl === "string" || sale.demoUrl === null) &&
    typeof sale.repositoryPrivate === "boolean" &&
    typeof sale.listed === "boolean";
}

export default function ProjectSalesManager() {
  const [projects, setProjects] = useState<ProjectSale[]>([]);
  const [draft, setDraft] = useState<SaleDraft>(blankDraft);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProjects() {
      try {
        const response = await fetch("/api/owner/sales-projects", { cache: "no-store" });
        const body: unknown = await response.json();
        if (!response.ok) {
          const errorMessage = typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
            ? body.error
            : "Could not load paid project settings.";
          throw new Error(errorMessage);
        }
        if (
          typeof body !== "object" ||
          body === null ||
          !("projects" in body) ||
          !Array.isArray(body.projects) ||
          !body.projects.every(isProjectSale)
        ) {
          throw new Error("The project sales response had an invalid format.");
        }
        if (active) setProjects(body.projects);
      } catch (error) {
        console.error("Could not load project sales.", error);
        if (active) setMessage(error instanceof Error ? error.message : "Could not load project sales.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProjects();
    return () => { active = false; };
  }, []);

  function startNewProject() {
    setEditingKey(null);
    setDraft(blankDraft);
    setMessage("");
  }

  function editProject(project: ProjectSale) {
    setEditingKey(project.projectKey);
    setDraft({
      projectKey: project.projectKey,
      repository: project.repository,
      title: project.title,
      description: project.description,
      imageUrl: project.imageUrl ?? "",
      priceInRupees: (project.pricePaise / 100).toFixed(2),
      demoUrl: project.demoUrl ?? "",
      listed: project.listed,
    });
    setMessage("");
  }

  async function saveProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/owner/sales-projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          priceInRupees: Number(draft.priceInRupees),
          listed: draft.listed,
        }),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        const errorMessage = typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
          ? body.error
          : "Could not save this project.";
        throw new Error(errorMessage);
      }

      const refreshed = await fetch("/api/owner/sales-projects", { cache: "no-store" });
      const refreshedBody: unknown = await refreshed.json();
      if (
        !refreshed.ok ||
        typeof refreshedBody !== "object" ||
        refreshedBody === null ||
        !("projects" in refreshedBody) ||
        !Array.isArray(refreshedBody.projects) ||
        !refreshedBody.projects.every(isProjectSale)
      ) {
        throw new Error("Project saved, but the updated list could not be loaded.");
      }

      setProjects(refreshedBody.projects);
      startNewProject();
      setMessage("Project pricing saved for all visitors.");
    } catch (error) {
      console.error("Could not save project sale settings.", error);
      setMessage(error instanceof Error ? error.message : "Could not save this project.");
    } finally {
      setSaving(false);
    }
  }

  async function removeProject(projectKey: string) {
    setMessage("");
    try {
      const response = await fetch(`/api/owner/sales-projects?projectKey=${encodeURIComponent(projectKey)}`, {
        method: "DELETE",
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        const errorMessage = typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
          ? body.error
          : "Could not remove this project.";
        throw new Error(errorMessage);
      }
      setProjects((current) => current.map((project) => project.projectKey === projectKey ? { ...project, listed: false } : project));
      setMessage("Listing hidden. Existing purchase records were retained.");
    } catch (error) {
      console.error("Could not remove project sale.", error);
      setMessage(error instanceof Error ? error.message : "Could not remove this project.");
    }
  }

  return (
    <section className="sales-manager">
      <div className="sales-manager-heading">
        <div>
          <p className="eyebrow">PRIVATE STORE SETTINGS</p>
          <h2>Project pricing & access</h2>
          <p>Free public repositories stay free. Paid listings require a private GitHub repository and a protected demo URL.</p>
        </div>
        <button className="project-management-button" type="button" onClick={startNewProject}>+ Add project listing</button>
      </div>

      <form className="sales-manager-form" onSubmit={saveProject}>
        <label>Project key<input value={draft.projectKey} readOnly={editingKey !== null} onChange={(event) => setDraft((current) => ({ ...current, projectKey: event.target.value }))} placeholder="e.g. secure-dashboard" required /></label>
        <label>GitHub repository (owner/name)<input value={draft.repository} readOnly={editingKey !== null} onChange={(event) => setDraft((current) => ({ ...current, repository: event.target.value }))} placeholder="username/private-repository" required /></label>
        <label>Card title<input value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} maxLength={120} required /></label>
        <label>Price in INR (0 = Free)<input type="number" min="0" max="1000000" step="0.01" value={draft.priceInRupees} onChange={(event) => setDraft((current) => ({ ...current, priceInRupees: event.target.value }))} required /></label>
        <label className="sales-manager-wide">Description<textarea rows={3} value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} maxLength={1200} /></label>
        <label className="sales-manager-wide">Card image URL (optional)<input type="url" value={draft.imageUrl} onChange={(event) => setDraft((current) => ({ ...current, imageUrl: event.target.value }))} placeholder="https://..." /></label>
        <label className="sales-manager-wide">Private/auth-protected demo URL<input type="url" value={draft.demoUrl} onChange={(event) => setDraft((current) => ({ ...current, demoUrl: event.target.value }))} placeholder="https://..." /></label>
        <label className="sales-manager-checkbox"><input type="checkbox" checked={draft.listed} onChange={(event) => setDraft((current) => ({ ...current, listed: event.target.checked }))} /> Show this listing publicly</label>
        <p className="sales-manager-note">Before setting a paid price, make the GitHub repository private. After payment, buyers receive a read-only GitHub invitation and the protected demo link.</p>
        {message && <p className="sales-manager-message sales-manager-wide" role="status">{message}</p>}
        <div className="project-editor-actions sales-manager-wide">
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? "Saving…" : editingKey ? "Save project pricing" : "Add project listing"}</button>
          {editingKey && <button type="button" className="button button-ghost" onClick={startNewProject}>Cancel edit</button>}
        </div>
      </form>

      <div className="sales-manager-list">
        <h3>Configured listings</h3>
        {loading && <p role="status">Loading listings…</p>}
        {!loading && projects.length === 0 && <p>No project listings configured yet.</p>}
        {projects.map((project) => (
          <article className={`sales-manager-row${project.listed ? "" : " sales-manager-row-hidden"}`} key={project.projectKey}>
            <div>
              <strong>{project.title}</strong>
              <span>{project.repository} · {project.pricePaise === 0 ? "FREE" : `₹${(project.pricePaise / 100).toFixed(2)}`} · {project.listed ? "Listed" : "Hidden"}</span>
            </div>
            <div className="sales-manager-row-actions">
              <button type="button" onClick={() => editProject(project)}>Edit</button>
              {project.listed && <button type="button" onClick={() => void removeProject(project.projectKey)}>Hide</button>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
