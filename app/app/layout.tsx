import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { viewerHub } from "@/lib/viewer";
import "./globals.css";

// The Geist faces from the `geist` package's own files (next/font/local), so
// `next build` needs no network; next/font/google fetched them at build time
// (the deep review's build finding). Same CSS variables as before.

/**
 * The page's title is the instance's own name, as `GET /discover` gives it
 * (`ARMATURE_INSTANCE_NAME`, or the hub's host name), since a person knows the
 * instance by its name (docs/naming-vocabulary.md, collision 1); "Armature"
 * when the hub names none or cannot be read, so the page still renders.
 */
export async function generateMetadata(): Promise<Metadata> {
  let title = "Armature";
  try {
    const { data } = await viewerHub().discover();
    if (data.instance?.name) title = data.instance.name;
  } catch {
    // The hub unreadable: the pages say so themselves.
  }
  return {
    title,
    description: "Graph-based infrastructure for learning engineering: design intelligence from the artifact graph.",
  };
}

/**
 * The shell of every page, the public start page included, so it holds nothing
 * of the design: no branch, no record, no name. The navigation and the branch
 * picker are the design pages' own ((design)/layout.tsx).
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} antialiased font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
