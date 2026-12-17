import { NextResponse } from "next/server";
import {
  createProjectEditorSession,
  isProjectEditorConfigured,
  projectEditorCookieName,
  projectEditorSessionSeconds,
  verifyProjectEditorPassword,
} from "../../../project-editor-auth";

const attempts = new Map<string, { count: number; resetAt: number }>();
const maxAttempts = 5;
const attemptWindowMs = 15 * 60 * 1000;

function getAttemptKey(request: Request) {
  return request.headers.get("x-real-ip")
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "unknown";
}

function isRateLimited(key: string) {
  const now = Date.now();
  const previous = attempts.get(key);
  if (!previous || previous.resetAt <= now) {
    attempts.set(key, { count: 0, resetAt: now + attemptWindowMs });
    return false;
  }
  return previous.count >= maxAttempts;
}

function recordFailure(key: string) {
  const previous = attempts.get(key);
  attempts.set(key, {
    count: (previous?.count ?? 0) + 1,
    resetAt: previous?.resetAt ?? Date.now() + attemptWindowMs,
  });
}

export async function POST(request: Request) {
  if (!isProjectEditorConfigured()) {
    return NextResponse.json({ error: "Owner login is not configured on this server." }, { status: 503 });
  }

  const attemptKey = getAttemptKey(request);
  if (isRateLimited(attemptKey)) {
    return NextResponse.json({ error: "Too many login attempts. Try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid login request." }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("password" in body) ||
    typeof body.password !== "string" ||
    !verifyProjectEditorPassword(body.password)
  ) {
    recordFailure(attemptKey);
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  attempts.delete(attemptKey);
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(projectEditorCookieName, createProjectEditorSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: projectEditorSessionSeconds,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(projectEditorCookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
