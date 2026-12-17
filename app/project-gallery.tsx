"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ProjectCardSettings } from "./project-settings";
import type { PublicProjectOffer } from "./project-sales";
import ProjectPurchase from "./project-purchase";

export type GitHubRepository = {
  id: number | string;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
};

type ProjectGalleryProps = {
  repositories: GitHubRepository[];
  unavailable: boolean;
  offers: PublicProjectOffer[];
  salesUnavailable: boolean;
  initialSettings: Record<string, ProjectCardSettings>;
  ownerMode: boolean;
  showEditor: boolean;
};

type CustomProject = {
  id: string;
  name: string;
  settings: ProjectCardSettings;
};

type StoredGallery = {
  settings: Record<string, ProjectCardSettings>;
  customProjects: CustomProject[];
  hiddenRepositories: string[];
};

type CardDraft = ProjectCardSettings & {
  number: string;
  tag: string;
  image: string;
  repositoryLabel: string;
  title: string;
  description: string;
  githubUrl: string;
  githubLinkLabel: string;
  liveUrl: string;
  liveLinkLabel: string;
};

const settingsStorageKey = "cyber-expert-project-card-settings-v1";

function isProjectSettings(value: unknown): value is ProjectCardSettings {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;

  const settings = value as Record<string, unknown>;
  const stringFields = [
    "number",
    "tag",
    "image",
    "repositoryLabel",
    "title",
    "description",
    "githubLinkLabel",
    "liveLinkLabel",
  ];

  return (
    stringFields.every((field) => !(field in settings) || typeof settings[field] === "string") &&
    (!("stars" in settings) || settings.stars === null || typeof settings.stars === "number") &&
    (!("githubUrl" in settings) || settings.githubUrl === null || typeof settings.githubUrl === "string") &&
    (!("liveUrl" in settings) || settings.liveUrl === null || typeof settings.liveUrl === "string")
  );
}

function isSettingsMap(value: unknown): value is Record<string, ProjectCardSettings> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  return Object.values(value).every(isProjectSettings);
}

function isCustomProject(value: unknown): value is CustomProject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const project = value as Record<string, unknown>;
  return typeof project.id === "string" && typeof project.name === "string" && isProjectSettings(project.settings);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseStoredGallery(value: unknown): StoredGallery {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Saved project data has an invalid format.");
  }

  const stored = value as Record<string, unknown>;
  if (
    isSettingsMap(stored.settings) &&
    Array.isArray(stored.customProjects) &&
    stored.customProjects.every(isCustomProject) &&
    isStringArray(stored.hiddenRepositories)
  ) {
    return {
      settings: stored.settings,
      customProjects: stored.customProjects,
      hiddenRepositories: stored.hiddenRepositories,
    };
  }

  if (isSettingsMap(value)) {
    return { settings: value, customProjects: [], hiddenRepositories: [] };
  }

  throw new Error("Saved project data has an invalid format.");
}

function safeExternalUrl(value: string | null | undefined) {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function safeThumbnail(value: string | undefined) {
  if (!value) return null;
  if (/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/i.test(value)) return value;
  if (/^\/project-thumbnails\/(?!.*\.\.)[A-Za-z0-9._/-]+$/.test(value)) return value;
  return safeExternalUrl(value);
}

function createDraft(repository: GitHubRepository, index: number, settings: ProjectCardSettings): CardDraft {
  return {
    number: settings.number ?? String(index + 1).padStart(2, "0"),
    tag: settings.tag ?? repository.language ?? "GITHUB REPOSITORY",
    image: settings.image ?? "",
    repositoryLabel: settings.repositoryLabel ?? repository.full_name,
    stars: settings.stars === undefined ? repository.stargazers_count : settings.stars,
    title: settings.title ?? repository.name,
    description: settings.description ?? repository.description ?? "Public project repository.",
    githubUrl: settings.githubUrl ?? repository.html_url,
    githubLinkLabel: settings.githubLinkLabel ?? "View on GitHub",
    liveUrl: settings.liveUrl === undefined ? repository.homepage ?? "" : settings.liveUrl ?? "",
    liveLinkLabel: settings.liveLinkLabel ?? "Live project",
  };
}

function createOfferRepository(offer: PublicProjectOffer): GitHubRepository {
  return {
    id: `sale-${offer.projectKey}`,
    name: offer.projectKey,
    full_name: offer.publicRepository ?? "PRIVATE PROJECT",
    description: offer.description,
    html_url: offer.publicRepository ? `https://github.com/${offer.publicRepository}` : "",
    homepage: null,
    language: null,
    stargazers_count: 0,
    fork: false,
  };
}

async function compressImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a JPG, PNG, or WebP image.");
  }
  if (file.size > 20_000_000) throw new Error("Choose an image smaller than 20 MB.");

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  try {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The browser could not process this image.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("The image could not be compressed."));
    }, "image/webp", 0.8);
  });
  if (blob.size > 500_000) throw new Error("This image is still too large after compression. Choose a smaller image.");

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The compressed image could not be read."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("The compressed image could not be read."));
    reader.readAsDataURL(blob);
  });
}

function ProjectCard({
  repository,
  offer,
  settingsKey,
  index,
  settings,
  storageReady,
  canEdit,
  isCustom,
  onSave,
  onReset,
  onDelete,
}: {
  repository: GitHubRepository;
  offer: PublicProjectOffer | null;
  settingsKey: string;
  index: number;
  settings: ProjectCardSettings;
  storageReady: boolean;
  canEdit: boolean;
  isCustom: boolean;
  onSave: (name: string, settings: ProjectCardSettings) => boolean;
  onReset: (name: string) => boolean;
  onDelete: (key: string, isCustom: boolean) => boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => createDraft(repository, index, settings));
  const [formError, setFormError] = useState("");

  useEffect(() => {
    setDraft(createDraft(repository, index, settings));
  }, [repository, index, settings]);

  const cardSettings = editing ? { ...settings, ...draft } : settings;
  const thumbnail = safeThumbnail(cardSettings.image);
  const paidOffer = offer && offer.pricePaise > 0 ? offer : null;
  const isPaid = paidOffer !== null;
  const githubUrl = isPaid ? null : cardSettings.githubUrl === undefined
    ? safeExternalUrl(repository.html_url)
    : safeExternalUrl(cardSettings.githubUrl);
  const liveUrl = isPaid ? null : cardSettings.liveUrl === undefined
    ? safeExternalUrl(repository.homepage)
    : safeExternalUrl(cardSettings.liveUrl);
  const stars = cardSettings.stars === undefined ? repository.stargazers_count : cardSettings.stars;

  function updateDraft<Key extends keyof CardDraft>(field: Key, value: CardDraft[Key]) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function handleImageFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setFormError("");
    try {
      updateDraft("image", await compressImage(file));
    } catch (error) {
      console.error("Could not process the selected project image.", error);
      setFormError(error instanceof Error ? error.message : "The image could not be processed.");
    } finally {
      input.value = "";
    }
  }

  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (draft.image && !safeThumbnail(draft.image)) {
      setFormError("Use an HTTPS image URL or a path inside /project-thumbnails/.");
      return;
    }
    if (draft.githubUrl && !safeExternalUrl(draft.githubUrl)) {
      setFormError("The GitHub link must use HTTPS.");
      return;
    }
    if (draft.liveUrl && !safeExternalUrl(draft.liveUrl)) {
      setFormError("The live project link must use HTTPS.");
      return;
    }
    if (draft.stars !== null && draft.stars !== undefined && (!Number.isSafeInteger(draft.stars) || draft.stars < 0)) {
      setFormError("Stars must be a whole number greater than or equal to zero.");
      return;
    }

    const saved = onSave(settingsKey, {
      ...draft,
      image: draft.image.trim(),
      githubUrl: draft.githubUrl.trim() || null,
      liveUrl: draft.liveUrl.trim() || null,
    });
    if (saved) setEditing(false);
  }

  function resetDraft() {
    if (onReset(settingsKey)) setEditing(false);
  }

  function cancelEditing() {
    setDraft(createDraft(repository, index, settings));
    setFormError("");
    setEditing(false);
  }

  return (
    <article className="project-card glass-card">
      <div className="project-top">
        <span>{cardSettings.number ?? String(index + 1).padStart(2, "0")}</span>
        <span className="project-tag">{cardSettings.tag ?? repository.language ?? "GITHUB REPOSITORY"}</span>
      </div>
      <div
        className={`project-graphic${thumbnail ? " project-graphic-custom" : ""}`}
        style={thumbnail ? {
          backgroundImage: `linear-gradient(rgba(5, 7, 13, .08), rgba(5, 7, 13, .36)), url(${JSON.stringify(thumbnail)})`,
        } : undefined}
        aria-hidden="true"
      >
        {!thumbnail && <span>⌘</span>}
        <i />
      </div>
      <p className="project-type">
        {cardSettings.repositoryLabel ?? repository.full_name}
        {stars !== null && ` · ★ ${stars}`}
      </p>
      <h3>{cardSettings.title ?? repository.name}</h3>
      <p className="project-description">{cardSettings.description ?? repository.description ?? "Public project repository."}</p>
      <span className={`project-price-badge${isPaid ? " project-price-paid" : ""}`}>
        {paidOffer
          ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paidOffer.pricePaise / 100)
          : "FREE"}
      </span>
      <div className="project-actions">
        {githubUrl && <a href={githubUrl} target="_blank" rel="noreferrer">{cardSettings.githubLinkLabel ?? "View on GitHub"} <span>↗</span></a>}
        {liveUrl && <a href={liveUrl} target="_blank" rel="noreferrer">{cardSettings.liveLinkLabel ?? "Live project"} <span>↗</span></a>}
      </div>
      {isPaid && offer && <ProjectPurchase projectKey={offer.projectKey} title={offer.title} pricePaise={offer.pricePaise} />}
      {canEdit && (
        <>
          <button
            className="project-customize-button"
            type="button"
            disabled={!storageReady}
            aria-expanded={editing}
            onClick={() => {
              if (editing) cancelEditing();
              else {
                setDraft(createDraft(repository, index, settings));
                setFormError("");
                setEditing(true);
              }
            }}
          >
            {editing ? "Close editor" : storageReady ? "Customize card" : "Loading saved settings…"}
          </button>
          <button
            className="project-delete-button"
            type="button"
            disabled={!storageReady}
            onClick={() => onDelete(settingsKey, isCustom)}
          >
            {isCustom ? "Delete project" : "Delete card"}
          </button>
        </>
      )}
      {canEdit && editing && (
        <form className="project-editor" onSubmit={saveDraft}>
          <label>Card number<input value={draft.number} onChange={(event) => updateDraft("number", event.target.value)} /></label>
          <label>Badge text<input value={draft.tag} onChange={(event) => updateDraft("tag", event.target.value)} /></label>
          <label>Card title<input value={draft.title} onChange={(event) => updateDraft("title", event.target.value)} /></label>
          <label>Repository label<input value={draft.repositoryLabel} onChange={(event) => updateDraft("repositoryLabel", event.target.value)} /></label>
          <label>Stars (blank hides)<input type="number" min="0" step="1" value={draft.stars ?? ""} onChange={(event) => updateDraft("stars", event.target.value === "" ? null : Number(event.target.value))} /></label>
          <label className="project-editor-wide">Description<textarea rows={3} value={draft.description} onChange={(event) => updateDraft("description", event.target.value)} /></label>
          <label className="project-editor-wide">
            Image URL or /project-thumbnails/ path
            <input
              value={draft.image.startsWith("data:image/") ? "" : draft.image}
              placeholder="https://... or /project-thumbnails/image.webp"
              onChange={(event) => updateDraft("image", event.target.value)}
            />
            {draft.image.startsWith("data:image/") && <small>Uploaded image selected. Choose another file or enter an image URL to replace it.</small>}
          </label>
          <label className="project-editor-wide">Upload image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageFile} /></label>
          <label>GitHub URL<input value={draft.githubUrl} onChange={(event) => updateDraft("githubUrl", event.target.value)} /></label>
          <label>GitHub button text<input value={draft.githubLinkLabel} onChange={(event) => updateDraft("githubLinkLabel", event.target.value)} /></label>
          <label>Live project URL<input value={draft.liveUrl} onChange={(event) => updateDraft("liveUrl", event.target.value)} /></label>
          <label>Live button text<input value={draft.liveLinkLabel} onChange={(event) => updateDraft("liveLinkLabel", event.target.value)} /></label>
          {formError && <p className="project-editor-error" role="alert">{formError}</p>}
          <div className="project-editor-actions">
            <button type="submit" className="button button-primary">Save in this browser</button>
            <button type="button" className="button button-ghost" onClick={resetDraft}>Reset saved changes</button>
            <button type="button" className="project-editor-cancel" onClick={cancelEditing}>Cancel</button>
          </div>
        </form>
      )}
    </article>
  );
}

function AddProjectForm({
  onCreate,
  onCancel,
}: {
  onCreate: (project: CustomProject) => boolean;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState({
    title: "",
    tag: "",
    description: "",
    image: "",
    githubUrl: "",
    liveUrl: "",
  });
  const [formError, setFormError] = useState("");

  async function handleImageFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setFormError("");
    try {
      const image = await compressImage(file);
      setDraft((current) => ({ ...current, image }));
    } catch (error) {
      console.error("Could not process the selected project image.", error);
      setFormError(error instanceof Error ? error.message : "The image could not be processed.");
    } finally {
      input.value = "";
    }
  }

  function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const title = draft.title.trim();
    const image = draft.image.trim();
    const githubUrl = draft.githubUrl.trim();
    const liveUrl = draft.liveUrl.trim();

    if (!title) {
      setFormError("Enter a project title.");
      return;
    }
    if (image && !safeThumbnail(image)) {
      setFormError("Use an HTTPS image URL or a path inside /project-thumbnails/.");
      return;
    }
    if (githubUrl && !safeExternalUrl(githubUrl)) {
      setFormError("The GitHub link must use HTTPS.");
      return;
    }
    if (liveUrl && !safeExternalUrl(liveUrl)) {
      setFormError("The live project link must use HTTPS.");
      return;
    }

    const id = window.crypto.randomUUID
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const created = onCreate({
      id,
      name: title,
      settings: {
        tag: draft.tag.trim() || "PERSONAL PROJECT",
        image,
        repositoryLabel: "PERSONAL PROJECT",
        stars: null,
        title,
        description: draft.description.trim(),
        githubUrl: githubUrl || null,
        githubLinkLabel: "View source",
        liveUrl: liveUrl || null,
        liveLinkLabel: "Live project",
      },
    });
    if (created) onCancel();
  }

  const imagePreview = safeThumbnail(draft.image);

  return (
    <form className="project-editor project-add-form" onSubmit={createProject}>
      <h3 className="project-editor-wide">Add a project card</h3>
      <label>Project title<input autoFocus value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} /></label>
      <label>Badge text<input value={draft.tag} onChange={(event) => setDraft((current) => ({ ...current, tag: event.target.value }))} placeholder="e.g. JavaScript" /></label>
      <label className="project-editor-wide">Description<textarea rows={3} value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} /></label>
      <label className="project-editor-wide">
        Image URL or /project-thumbnails/ path
        <input
          value={draft.image.startsWith("data:image/") ? "" : draft.image}
          placeholder="https://... or /project-thumbnails/image.webp"
          onChange={(event) => setDraft((current) => ({ ...current, image: event.target.value }))}
        />
        {draft.image.startsWith("data:image/") && <small>Uploaded image selected.</small>}
      </label>
      <label className="project-editor-wide">Upload image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageFile} /></label>
      {imagePreview && (
        <div
          className="project-add-image-preview project-editor-wide"
          style={{ backgroundImage: `url(${JSON.stringify(imagePreview)})` }}
          role="img"
          aria-label="Project card image preview"
        />
      )}
      <label>GitHub URL<input value={draft.githubUrl} onChange={(event) => setDraft((current) => ({ ...current, githubUrl: event.target.value }))} placeholder="Optional" /></label>
      <label>Live project URL<input value={draft.liveUrl} onChange={(event) => setDraft((current) => ({ ...current, liveUrl: event.target.value }))} placeholder="Optional" /></label>
      {formError && <p className="project-editor-error" role="alert">{formError}</p>}
      <div className="project-editor-actions">
        <button type="submit" className="button button-primary">Add project</button>
        <button type="button" className="button button-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function createCustomRepository(project: CustomProject): GitHubRepository {
  return {
    id: `custom-${project.id}`,
    name: project.name,
    full_name: project.settings.repositoryLabel ?? "PERSONAL PROJECT",
    description: project.settings.description ?? null,
    html_url: project.settings.githubUrl ?? "",
    homepage: project.settings.liveUrl ?? null,
    language: project.settings.tag ?? null,
    stargazers_count: project.settings.stars ?? 0,
    fork: false,
  };
}

export default function ProjectGallery({
  repositories,
  unavailable,
  offers,
  salesUnavailable,
  initialSettings,
  ownerMode,
  showEditor,
}: ProjectGalleryProps) {
  const router = useRouter();
  const [savedSettings, setSavedSettings] = useState<Record<string, ProjectCardSettings>>({});
  const [customProjects, setCustomProjects] = useState<CustomProject[]>([]);
  const [hiddenRepositories, setHiddenRepositories] = useState<string[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [storageMessage, setStorageMessage] = useState("");
  const [addingProject, setAddingProject] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(settingsStorageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        const gallery = parseStoredGallery(parsed);
        setSavedSettings(gallery.settings);
        setCustomProjects(gallery.customProjects);
        setHiddenRepositories(gallery.hiddenRepositories);
      }
    } catch (error) {
      console.error("Unable to load project cards from this browser.", error);
      setStorageMessage("Saved project cards could not be loaded from this browser.");
    } finally {
      setStorageReady(true);
    }
  }, []);

  function persistGallery(gallery: StoredGallery, message: string) {
    try {
      window.localStorage.setItem(settingsStorageKey, JSON.stringify(gallery));
      setSavedSettings(gallery.settings);
      setCustomProjects(gallery.customProjects);
      setHiddenRepositories(gallery.hiddenRepositories);
      setStorageMessage(message);
      return true;
    } catch (error) {
      console.error("Unable to save project cards in this browser.", error);
      setStorageMessage("Could not save these changes. Browser storage may be full.");
      return false;
    }
  }

  function saveSettings(name: string, settings: ProjectCardSettings) {
    return persistGallery(
      { settings: { ...savedSettings, [name]: settings }, customProjects, hiddenRepositories },
      "Changes saved in this browser only; other visitors will see the default cards.",
    );
  }

  function resetSettings(name: string) {
    const nextSettings = { ...savedSettings };
    delete nextSettings[name];
    return persistGallery(
      { settings: nextSettings, customProjects, hiddenRepositories },
      "Saved changes for this card have been reset.",
    );
  }

  function addProject(project: CustomProject) {
    return persistGallery(
      { settings: savedSettings, customProjects: [project, ...customProjects], hiddenRepositories },
      "Project added and saved in this browser.",
    );
  }

  function deleteProject(key: string, isCustom: boolean) {
    if (isCustom) {
      const projectId = key.slice("custom:".length);
      const nextSettings = { ...savedSettings };
      delete nextSettings[key];
      return persistGallery(
        {
          settings: nextSettings,
          customProjects: customProjects.filter((project) => project.id !== projectId),
          hiddenRepositories,
        },
        "Custom project deleted from this browser.",
      );
    }

    return persistGallery(
      {
        settings: savedSettings,
        customProjects,
        hiddenRepositories: [...new Set([...hiddenRepositories, key])],
      },
      "GitHub card hidden on this browser. The repository itself was not deleted.",
    );
  }

  function restoreHiddenRepositories() {
    return persistGallery(
      { settings: savedSettings, customProjects, hiddenRepositories: [] },
      "Removed GitHub cards have been restored.",
    );
  }

  async function logoutOwner() {
    setLogoutBusy(true);
    try {
      const response = await fetch("/api/project-editor/session", { method: "DELETE" });
      if (!response.ok) throw new Error(`Logout failed with status ${response.status}.`);
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Owner logout request failed.", error);
      setStorageMessage("Logout could not be completed.");
    } finally {
      setLogoutBusy(false);
    }
  }

  const visibleRepositories = repositories.filter(
    (repository) => !ownerMode || !hiddenRepositories.includes(repository.name),
  );
  const offersByRepository = new Map(
    offers.filter((offer) => offer.publicRepository).map((offer) => [offer.publicRepository!.toLowerCase(), offer]),
  );
  const visibleRepositoryNames = new Set(visibleRepositories.map((repository) => repository.full_name.toLowerCase()));
  const visibleCustomProjects = ownerMode ? customProjects : [];
  const displayedProjects = [
    ...visibleCustomProjects.map((project) => ({
      repository: createCustomRepository(project),
      settingsKey: `custom:${project.id}`,
      isCustom: true,
      settings: {
        ...project.settings,
        ...(savedSettings[`custom:${project.id}`] ?? {}),
      },
      offer: null,
    })),
    ...visibleRepositories.map((repository) => ({
      repository,
      settingsKey: repository.name,
      isCustom: false,
      offer: offersByRepository.get(repository.full_name.toLowerCase()) ?? null,
      settings: {
        ...(initialSettings[repository.name] ?? {}),
        ...(ownerMode ? savedSettings[repository.name] ?? {} : {}),
        ...(offersByRepository.has(repository.full_name.toLowerCase())
          ? {
              title: offersByRepository.get(repository.full_name.toLowerCase())?.title,
              description: offersByRepository.get(repository.full_name.toLowerCase())?.description,
              image: offersByRepository.get(repository.full_name.toLowerCase())?.imageUrl ?? "",
            }
          : {}),
      },
    })),
    ...offers.filter((offer) => !offer.publicRepository || !visibleRepositoryNames.has(offer.publicRepository.toLowerCase())).map((offer) => ({
      repository: createOfferRepository(offer),
      settingsKey: `sale:${offer.projectKey}`,
      isCustom: false,
      offer,
      settings: {
        title: offer.title,
        description: offer.description,
        image: offer.imageUrl ?? "",
        repositoryLabel: offer.publicRepository ?? "PRIVATE PROJECT",
        stars: null,
        githubUrl: null,
        liveUrl: null,
      },
    })),
  ];

  return (
    <section className="section-wrap" id="projects">
      <div className="section-heading">
        <p className="eyebrow">05 — SELECTED WORK</p>
        <h2>Ideas into <em>projects.</em></h2>
        <p className="section-subtitle">Public projects sync live from GitHub on each page load, with recently pushed projects shown first.</p>
        {showEditor && ownerMode && salesUnavailable && <p className="project-storage-note">Paid pricing is unavailable until NEON_DATABASE_URL is configured.</p>}
        {showEditor && ownerMode && <p className="project-storage-note">Add, edit, or remove project cards. Changes are saved in this browser only.</p>}
        {showEditor && ownerMode && storageMessage && <p className="project-storage-message" role="status">{storageMessage}</p>}
      </div>
      {showEditor && ownerMode && (
        <div className="project-management">
          <button className="project-management-button" type="button" disabled={!storageReady} onClick={() => setAddingProject((value) => !value)}>
            {addingProject ? "Close add form" : "+ Add project"}
          </button>
          {hiddenRepositories.length > 0 && (
            <button className="project-restore-button" type="button" disabled={!storageReady} onClick={restoreHiddenRepositories}>
              Restore hidden GitHub cards ({hiddenRepositories.length})
            </button>
          )}
          <button className="project-restore-button" type="button" disabled={logoutBusy} onClick={logoutOwner}>
            {logoutBusy ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
      {showEditor && ownerMode && addingProject && storageReady && <AddProjectForm onCreate={addProject} onCancel={() => setAddingProject(false)} />}
      <div className="projects-grid">
        {displayedProjects.map(({ repository, settingsKey, isCustom, settings, offer }, index) => (
          <ProjectCard
            key={settingsKey}
            repository={repository}
            offer={offer}
            settingsKey={settingsKey}
            index={index}
            storageReady={storageReady}
            canEdit={showEditor && ownerMode && offer === null}
            isCustom={isCustom}
            settings={settings}
            onSave={saveSettings}
            onReset={resetSettings}
            onDelete={deleteProject}
          />
        ))}
        {!storageReady && displayedProjects.length === 0 && <p className="projects-status" role="status">Loading saved project cards…</p>}
        {unavailable && <p className="projects-status" role="status">GitHub projects are temporarily unavailable. Please try again later.</p>}
        {storageReady && !unavailable && displayedProjects.length === 0 && <p className="projects-status" role="status">No project cards yet. Add a project or restore hidden GitHub cards.</p>}
      </div>
    </section>
  );
}
