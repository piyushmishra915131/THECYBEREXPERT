# THE CYBER EXPERT — Piyush Mishra

A responsive Next.js portfolio website using a dark cyber-inspired design with neon cyan accents.

## Requirements
- Node.js 20.9+ (recommended: current LTS)
- npm

## Run locally
1. Extract this ZIP.
2. Open the extracted folder in VS Code.
3. Open the VS Code terminal in this folder.
4. Run:

```bash
npm install
npm run dev
```

5. Open http://localhost:3000

## Production build

```bash
npm run build
npm start
```

## Search engine setup

Set `NEXT_PUBLIC_SITE_URL` to the exact public HTTPS domain (for example,
`https://thecyberexpert.com`) in `.env.local` and in the production hosting
environment. This enables the canonical URL, `robots.txt`, `sitemap.xml`,
Open Graph metadata, and JSON-LD profile data.

## Paid project access setup

Paid listings use Razorpay (INR), Neon Postgres, and GitHub collaborator invitations. Before enabling sales:

1. Copy `.env.example` to `.env.local` and set `NEON_DATABASE_URL`, Razorpay test/live key ID and secret, and a server-only `GITHUB_TOKEN`. Keep all secrets out of source control and chat.
2. The GitHub token must be able to read the listed repositories and invite collaborators to the private paid repositories (Administration: write for fine-grained tokens).
3. Configure the owner login variables in the same `.env.local`, then restart the server and open `/owner`.
4. In **Project pricing & access**, add a project key, its `owner/repository`, title, INR price, and a private/auth-protected HTTPS demo URL. Use price `0` for free projects.
5. Make the repository private before listing a paid project. Buyers enter their email and GitHub username; after Razorpay confirms payment, the site sends a read-only GitHub invitation and reveals the protected demo link. They must accept the GitHub invitation.

The demo destination must enforce its own access control; hiding a public URL is not sufficient. Checkout, database, and GitHub invitations are unavailable until their server environment variables are configured. Never expose server secrets with a `NEXT_PUBLIC_` prefix.

## Personal details included
- Piyush Mishra — Varanasi, India
- Class 10th: 2021
- Class 12th: 2023
- B.Tech (C.S.E.): Currently pursuing
- Phone: 9151310765
- WhatsApp: 8853882765
- Email: piyushmishra915131@gmail.com

## Customize
- Replace `public/piyush-profile.webp` to change the profile photo.
- Edit text, skills, journey, training topics and projects in `app/page.tsx`.
- Edit colors and responsive styling in `app/globals.css`.

Project descriptions are presented as concepts/portfolio entries; update their status and links as the projects become publicly available.

The Projects section fetches non-fork public repositories from `piyushmishra915131` live on each page load and orders them by most recent push. A newly pushed or deleted repository is reflected when the page is next loaded, subject to GitHub and network response time. Private repositories are not shown.
