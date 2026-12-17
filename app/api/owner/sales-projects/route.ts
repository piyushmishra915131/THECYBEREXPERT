import { NextResponse } from "next/server";
import { isProjectEditorAuthenticated } from "../../../project-editor-auth";
import { listProjectSales, saveProjectSale, unlistProjectSale } from "../../../project-sales";

export const runtime = "nodejs";

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

async function checkGitHubRepository(repository: string) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not configured.");

  const response = await fetch(`https://api.github.com/repos/${repository}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    console.error(`GitHub repository validation failed with status ${response.status}.`);
    return null;
  }

  const body: unknown = await response.json();
  if (
    typeof body !== "object" ||
    body === null ||
    !("private" in body) ||
    typeof body.private !== "boolean"
  ) {
    return null;
  }
  const permissions = "permissions" in body && typeof body.permissions === "object" && body.permissions !== null
    ? body.permissions
    : null;
  return {
    isPrivate: body.private,
    isAdmin: permissions !== null && "admin" in permissions && permissions.admin === true,
  };
}

export async function GET() {
  if (!(await isProjectEditorAuthenticated())) {
    return NextResponse.json({ error: "Owner authentication required." }, { status: 401 });
  }

  try {
    return NextResponse.json({ projects: await listProjectSales(true) });
  } catch (error) {
    console.error("Could not load owner project sale settings.", error);
    return NextResponse.json({ error: "Project sales storage is unavailable. Check NEON_DATABASE_URL." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await isProjectEditorAuthenticated())) {
    return NextResponse.json({ error: "Owner authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid project sale request." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid project sale request." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const projectKey = typeof input.projectKey === "string" ? input.projectKey.trim().toLowerCase() : "";
  const repository = typeof input.repository === "string" ? input.repository.trim() : "";
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const imageUrl = typeof input.imageUrl === "string" && input.imageUrl.trim() ? input.imageUrl.trim() : null;
  const demoUrl = typeof input.demoUrl === "string" && input.demoUrl.trim() ? input.demoUrl.trim() : null;
  const priceInRupees = input.priceInRupees;
  const listed = input.listed !== false;

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectKey)) {
    return NextResponse.json({ error: "Use a lowercase project key with letters, numbers, and hyphens." }, { status: 400 });
  }
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) {
    return NextResponse.json({ error: "Enter the repository as owner/name." }, { status: 400 });
  }
  if (!title || title.length > 120 || description.length > 1200) {
    return NextResponse.json({ error: "Project title is required; title and description must be within their limits." }, { status: 400 });
  }
  if (
    typeof priceInRupees !== "number" ||
    !Number.isFinite(priceInRupees) ||
    priceInRupees < 0 ||
    priceInRupees > 1_000_000 ||
    Number(priceInRupees.toFixed(2)) !== priceInRupees
  ) {
    return NextResponse.json({ error: "Set a price from ₹0 to ₹10,00,000 with up to two decimal places." }, { status: 400 });
  }
  if (imageUrl && !isHttpsUrl(imageUrl)) {
    return NextResponse.json({ error: "The project image URL must use HTTPS." }, { status: 400 });
  }
  if (demoUrl && !isHttpsUrl(demoUrl)) {
    return NextResponse.json({ error: "The private demo URL must use HTTPS." }, { status: 400 });
  }

  const pricePaise = Math.round(priceInRupees * 100);
  if (pricePaise > 0 && !demoUrl) {
    return NextResponse.json({ error: "Paid projects need a private or access-protected demo URL." }, { status: 400 });
  }

  try {
    const repositoryAccess = await checkGitHubRepository(repository);
    if (repositoryAccess === null) {
      return NextResponse.json({ error: "The repository could not be verified. Check its owner/name and GitHub token permissions." }, { status: 400 });
    }
    if (pricePaise > 0 && !repositoryAccess.isPrivate) {
      return NextResponse.json({ error: "Make the paid GitHub repository private before listing it for sale." }, { status: 400 });
    }
    if (pricePaise > 0 && !repositoryAccess.isAdmin) {
      return NextResponse.json({ error: "The GitHub token needs repository administration access to invite buyers." }, { status: 400 });
    }
    if (pricePaise === 0 && repositoryAccess.isPrivate) {
      return NextResponse.json({ error: "Private repositories cannot be listed as free; buyers would not receive access." }, { status: 400 });
    }

    await saveProjectSale({
      projectKey,
      repository,
      title,
      description,
      imageUrl,
      pricePaise,
      demoUrl,
      repositoryPrivate: repositoryAccess.isPrivate,
      listed,
    });
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Could not save project sale settings.", error);
    return NextResponse.json({ error: "Could not save the project. Check GitHub and Neon configuration." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isProjectEditorAuthenticated())) {
    return NextResponse.json({ error: "Owner authentication required." }, { status: 401 });
  }

  const projectKey = new URL(request.url).searchParams.get("projectKey")?.trim().toLowerCase();
  if (!projectKey || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectKey)) {
    return NextResponse.json({ error: "A valid project key is required." }, { status: 400 });
  }

  try {
    await unlistProjectSale(projectKey);
    return NextResponse.json({ removed: true });
  } catch (error) {
    console.error("Could not unlist project sale.", error);
    return NextResponse.json({ error: "Could not remove the project listing." }, { status: 503 });
  }
}
