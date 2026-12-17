import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Piyush Mishra | THE CYBER EXPERT",
  description:
    "Portfolio of Piyush Mishra — Full Stack Developer and Cybersecurity Enthusiast from Varanasi, India.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
