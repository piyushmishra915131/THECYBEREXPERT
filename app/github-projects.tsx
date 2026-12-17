import ProjectGallery, { type GitHubRepository } from "./project-gallery";
import { projectCardSettings } from "./project-settings";
import { isProjectEditorAuthenticated } from "./project-editor-auth";
import { listPublicProjectOffers, type PublicProjectOffer } from "./project-sales";

function isGitHubRepository(value: unknown): value is GitHubRepository {
  if (typeof value !== "object" || value === null) return false;

  const repository = value as Record<string, unknown>;
  return (
    typeof repository.id === "number" &&
    typeof repository.name === "string" &&
    typeof repository.full_name === "string" &&
    (typeof repository.description === "string" || repository.description === null) &&
    typeof repository.html_url === "string" &&
    (typeof repository.homepage === "string" || repository.homepage === null) &&
    (typeof repository.language === "string" || repository.language === null) &&
    typeof repository.stargazers_count === "number" &&
    typeof repository.fork === "boolean"
  );
}

async function getPublicRepositories(): Promise<{ repositories: GitHubRepository[]; unavailable: boolean }> {
  const repositories: GitHubRepository[] = [];

  try {
    for (let page = 1; ; page += 1) {
      const response = await fetch(
        `https://api.github.com/users/piyushmishra915131/repos?sort=pushed&per_page=100&page=${page}`,
        {
          headers: { Accept: "application/vnd.github+json" },
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        },
      );

      if (!response.ok) {
        console.error(`GitHub project request failed with status ${response.status}.`);
        return { repositories: [], unavailable: true };
      }

      const payload: unknown = await response.json();
      if (!Array.isArray(payload)) {
        console.error("GitHub project request returned an unexpected response.");
        return { repositories: [], unavailable: true };
      }

      repositories.push(...payload.filter(isGitHubRepository).filter((repository) => !repository.fork));
      if (payload.length < 100) break;
    }

    return { repositories, unavailable: false };
  } catch (error) {
    console.error("Unable to load public projects from GitHub.", error);
    return { repositories: [], unavailable: true };
  }
}

export default async function GitHubProjects({ showEditor = false }: { showEditor?: boolean }) {
  const [{ repositories, unavailable }, ownerMode, salesResult] = await Promise.all([
    getPublicRepositories(),
    isProjectEditorAuthenticated(),
    getProjectOffers(),
  ]);
  return (
    <ProjectGallery
      repositories={repositories}
      unavailable={unavailable}
      offers={salesResult.offers}
      salesUnavailable={salesResult.unavailable}
      initialSettings={projectCardSettings}
      ownerMode={ownerMode}
      showEditor={showEditor}
    />
  );
}

async function getProjectOffers(): Promise<{ offers: PublicProjectOffer[]; unavailable: boolean }> {
  if (!process.env.NEON_DATABASE_URL) return { offers: [], unavailable: true };

  try {
    return { offers: await listPublicProjectOffers(), unavailable: false };
  } catch (error) {
    console.error("Could not load paid project listings.", error);
    return { offers: [], unavailable: true };
  }
}
