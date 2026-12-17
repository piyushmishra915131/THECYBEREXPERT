import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const projectEditorCookieName = "project-editor-session";
export const projectEditorSessionSeconds = 12 * 60 * 60;

function getEditorCredentials() {
  const password = process.env.PROJECT_EDITOR_PASSWORD;
  const secret = process.env.PROJECT_EDITOR_SESSION_SECRET;

  if (!password || password.length < 16 || !secret || secret.length < 32) return null;
  return { password, secret };
}

export function isProjectEditorConfigured() {
  return getEditorCredentials() !== null;
}

export function verifyProjectEditorPassword(password: string) {
  const credentials = getEditorCredentials();
  if (!credentials) return false;

  const expected = createHash("sha256").update(credentials.password).digest();
  const actual = createHash("sha256").update(password).digest();
  return timingSafeEqual(actual, expected);
}

export function createProjectEditorSession() {
  const credentials = getEditorCredentials();
  if (!credentials) throw new Error("Project editor credentials are not configured.");

  const expiresAt = Date.now() + projectEditorSessionSeconds * 1000;
  const payload = String(expiresAt);
  const signature = createHmac("sha256", credentials.secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function isValidProjectEditorSession(token: string | undefined) {
  const credentials = getEditorCredentials();
  if (!credentials || !token) return false;

  const separator = token.indexOf(".");
  if (separator <= 0) return false;

  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!/^\d+$/.test(payload) || Number(payload) <= Date.now()) return false;

  const expected = createHmac("sha256", credentials.secret).update(payload).digest();
  const received = Buffer.from(signature, "base64url");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function isProjectEditorAuthenticated() {
  const cookieStore = await cookies();
  return isValidProjectEditorSession(cookieStore.get(projectEditorCookieName)?.value);
}
