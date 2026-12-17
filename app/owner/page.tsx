import type { Metadata } from "next";
import GitHubProjects from "../github-projects";
import { isProjectEditorAuthenticated } from "../project-editor-auth";
import OwnerLogin from "./owner-login";
import ProjectSalesManager from "./project-sales-manager";

export const metadata: Metadata = {
  title: "Owner Dashboard | THE CYBER EXPERT",
  robots: { index: false, follow: false },
};

export default async function OwnerPage() {
  const isOwner = await isProjectEditorAuthenticated();

  return (
    <main className="owner-dashboard">
      <header className="owner-dashboard-header">
        <a href="/">← Back to portfolio</a>
        <span>PRIVATE OWNER AREA</span>
      </header>
      {isOwner ? (
        <>
          <GitHubProjects showEditor />
          <ProjectSalesManager />
        </>
      ) : <OwnerLogin />}
    </main>
  );
}
