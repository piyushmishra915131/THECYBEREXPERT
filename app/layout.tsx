
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

// Website URL
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://thecyberexpert.vercel.app"
).replace(/\/$/, "");

const profileImage = `${siteUrl}/piyush-profile-new.png`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Piyush Mishra | THE CYBER EXPERT",
    template: "%s | Piyush Mishra",
  },

  description:
    "Piyush Mishra is a Full Stack Developer, cybersecurity enthusiast, and data recovery specialist in Varanasi, India. Explore projects, skills, education, and training.",

  applicationName: "THE CYBER EXPERT",

  keywords: [
    "Piyush Mishra",
    "THE CYBER EXPERT",
    "Cyber Expert",
    "Full Stack Developer",
    "Web Developer Varanasi",
    "Cybersecurity Enthusiast",
    "Data Recovery",
    "Piyush Mishra Portfolio",
  ],

  authors: [{ name: "Piyush Mishra", url: siteUrl }],
  creator: "Piyush Mishra",
  publisher: "Piyush Mishra",
  category: "Technology",

  icons: {
    icon: [
      {
        url: "/piyush-profile-favicon.svg",
        type: "image/svg+xml",
      },
      {
        url: "/piyush-profile-new.png",
        type: "image/png",
        sizes: "512x512",
      },
    ],
    apple: [
      {
        url: "/piyush-profile-new.png",
        type: "image/png",
      },
    ],
  },

  verification: {
    google: "eyup_QDLtjabG3SAIiAmz17gvW5aFxOABdroh4JoI80",
  },

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "THE CYBER EXPERT",
    title: "Piyush Mishra | THE CYBER EXPERT",
    description:
      "Full Stack Developer, cybersecurity enthusiast, and data recovery specialist based in Varanasi, India.",
    images: [
      {
        url: profileImage,
        width: 1200,
        height: 630,
        alt: "Piyush Mishra - The Cyber Expert",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "THE CYBER EXPERT | Piyush Mishra",
    description:
      "Full Stack Developer, cybersecurity enthusiast, and data recovery specialist.",
    images: [profileImage],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: "Piyush Mishra",
        alternateName: "THE CYBER EXPERT",
        url: siteUrl,
        image: profileImage,
        jobTitle: "Full Stack Developer",
        description:
          "Full Stack Developer, cybersecurity enthusiast, and data recovery specialist.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Varanasi",
          addressCountry: "IN",
        },
        sameAs: [
          "https://github.com/piyushmishra915131",
          "https://www.instagram.com/cyber_piyush01/",
          "https://www.youtube.com/@TECH_EDITOR9.1",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "THE CYBER EXPERT",
        alternateName: "Piyush Mishra Portfolio",
        url: siteUrl,
        inLanguage: "en-IN",
        publisher: {
          "@id": `${siteUrl}/#person`,
        },
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#profilepage`,
        url: siteUrl,
        name: "Piyush Mishra - THE CYBER EXPERT",
        isPartOf: {
          "@id": `${siteUrl}/#website`,
        },
        about: {
          "@id": `${siteUrl}/#person`,
        },
        mainEntity: {
          "@id": `${siteUrl}/#person`,
        },
        inLanguage: "en-IN",
      },
    ],
  };

  return (
    <html lang="en-IN">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />
      </head>

      <body>{children}</body>
    </html>
  );
}
