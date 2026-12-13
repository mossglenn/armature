import Link from "next/link";
import { Suspense } from "react";
import { BranchPicker, type BranchChoice } from "./BranchPicker";
import { viewerHub } from "@/lib/viewer";

/** The branches the hub lists, for the picker; none when the hub cannot be read, so the page still renders. */
async function branchChoices(): Promise<BranchChoice[]> {
  try {
    const { data } = await viewerHub().branches.list();
    return data.map((b) => ({ name: b.name, head: b.head.commit })).sort((a, b) => (a.name === 'main' ? -1 : b.name === 'main' ? 1 : a.name.localeCompare(b.name)));
  } catch {
    return [];
  }
}

const NAV_LINK = "text-zinc-600 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100";

/**
 * The design pages' shell: the viewer's navigation (docs/graph-view-plan.md
 * §5.1) with the branch picker. The navigation is 3rem tall; the Design Graph
 * sizes itself to the rest of the viewport. The folder is a route group, so it
 * adds nothing to an address. A page that shows any of the design belongs in
 * it; the one outside is the start page, which an instance shows to anyone
 * (ADR-0092 decision 8, note on the start page).
 */
export default async function DesignLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const branches = await branchChoices();
  return (
    <>
      <nav className="flex h-12 items-center gap-5 border-b border-zinc-200 px-4 text-sm dark:border-zinc-800" aria-label="Armature">
        <Link href="/" className="font-semibold tracking-tight">Armature</Link>
        <Link href="/graph" className={NAV_LINK}>Design Graph</Link>
        <Link href="/modules" className={NAV_LINK}>Modules</Link>
        <Link href="/history" className={NAV_LINK}>History</Link>
        <Link href="/" className={NAV_LINK}>Start page</Link>
        {branches.length > 0 && (
          <Suspense fallback={null}>
            <BranchPicker branches={branches} />
          </Suspense>
        )}
      </nav>
      {children}
    </>
  );
}
