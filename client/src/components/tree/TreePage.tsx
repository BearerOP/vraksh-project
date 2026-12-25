import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import TreeView from "@/components/tree/TreeView";
import type { Page } from "@/context/LinkContext";

interface TreePageProps {
  page: Page;
  /** Where the owner came from; visitors get no way back to a dashboard. */
  backTo?: string;
}

/** A whole tree, as visitors see it. */
const TreePage = ({ page, backTo }: TreePageProps) => {
  useEffect(() => {
    const previous = document.title;
    document.title = `${page.title} · Vraksh`;
    return () => {
      document.title = previous;
    };
  }, [page.title]);

  return (
    <main className="relative">
      <TreeView page={page} variant="page" />
      {backTo && (
        <Link
          to={backTo}
          className="absolute left-[max(1rem,env(safe-area-inset-left))] top-[max(1rem,env(safe-area-inset-top))] flex h-10 items-center gap-2 rounded-full bg-background px-4 text-sm font-medium text-foreground shadow-sm transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97]"
        >
          <ArrowLeft className="size-4" />
          Dashboard
        </Link>
      )}
    </main>
  );
};

export default TreePage;
