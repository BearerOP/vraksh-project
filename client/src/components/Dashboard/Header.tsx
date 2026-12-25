import { useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Ellipsis, ExternalLink, Eye, Share2, Trash2 } from "lucide-react";
import DeleteBranchDialog from "@/components/Dashboard/DeleteBranchDialog";
import UserMenu from "@/components/Dashboard/UserMenu";
import CopyIcon from "@/components/CopyIcon";
import PreviewDrawer from "@/components/tree/PreviewDrawer";
import TreeSwitcher from "@/components/tree/TreeSwitcher";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Page } from "@/context/LinkContext";
import { useAuth } from "@/hooks/use-auth";
import { copyText, useCopy } from "@/lib/copy";
import { treeAddress, treeUrl } from "@/lib/tree";

interface DashboardHeaderProps {
  page: Page;
  title: string;
  isSaving: boolean;
  onShare: () => void;
}

const DashboardHeader = ({
  page,
  title,
  isSaving,
  onShare,
}: DashboardHeaderProps) => {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { user } = useAuth();
  const { copied, copy } = useCopy();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-canvas px-3 md:px-8">
      <TreeSwitcher className="md:hidden" />
      <h1 className="text-lg font-semibold max-md:sr-only">{title}</h1>
      <span
        role="status"
        className="text-sm text-muted-foreground max-md:sr-only"
      >
        {isSaving ? "Saving…" : ""}
      </span>

      <div className="ml-auto flex shrink-0 items-center gap-1 md:gap-2">
        <button
          type="button"
          onClick={() => copy(treeUrl(page.title))}
          aria-label={copied ? "Address copied" : `Copy address ${treeAddress(page.title)}`}
          className="hidden h-9 max-w-72 items-center gap-2 rounded-md bg-accent px-3 text-sm text-accent-foreground transition-colors hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex"
        >
          <span className="truncate">{treeAddress(page.title)}</span>
          <CopyIcon copied={copied} className="size-3.5" />
        </button>
        <PreviewDrawer page={page}>
          <Button
            variant="outline"
            size="sm"
            className="hidden md:inline-flex lg:hidden"
          >
            <Eye />
            Preview
          </Button>
        </PreviewDrawer>
        <Button
          variant="outline"
          size="sm"
          onClick={onShare}
          className="hidden md:inline-flex"
        >
          <Share2 />
          Share
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label="Tree options"
            >
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild>
              <Link to={`/${page.title}`} state={{ fromDashboard: true }}>
                <ExternalLink className="mr-2 size-4" />
                Open tree
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => copyText(treeUrl(page.title), "Address copied")}>
              <Copy className="mr-2 size-4" />
              Copy address
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => setDeleteOpen(true)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 size-4" />
              Delete tree
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <UserMenu>
          <button
            type="button"
            aria-label="Account"
            className="rounded-full ring-offset-2 ring-offset-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            <Avatar className="size-9">
              <AvatarImage src={user?.imageUrl} />
              <AvatarFallback>
                {user?.username?.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </button>
        </UserMenu>
      </div>

      <DeleteBranchDialog
        page={page}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </header>
  );
};

export default DashboardHeader;
