export type ProjectCardSettings = {
  number?: string;
  tag?: string;
  image?: string;
  repositoryLabel?: string;
  stars?: number | null;
  title?: string;
  description?: string;
  githubUrl?: string | null;
  githubLinkLabel?: string;
  liveUrl?: string | null;
  liveLinkLabel?: string;
};

// Use the exact GitHub repository name as the key. Put custom images in public/project-thumbnails.
export const projectCardSettings: Record<string, ProjectCardSettings> = {
  // "repository-name": {
  //   number: "01",
  //   tag: "JavaScript",
  //   image: "/project-thumbnails/my-project.webp",
  //   repositoryLabel: "My featured project",
  //   stars: 0,
  //   title: "My Project",
  //   description: "A custom project description.",
  //   githubUrl: "https://github.com/username/repository-name",
  //   githubLinkLabel: "View source",
  //   liveUrl: "https://example.com",
  //   liveLinkLabel: "Open demo",
  // },
};
