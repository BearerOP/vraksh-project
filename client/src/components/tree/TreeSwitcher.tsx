import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import TreeAvatar from "@/components/tree/TreeAvatar";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useLinks } from "@/context/LinkContext";
import { useMediaQuery } from "@/hooks/use-media-query";
import { linkCount } from "@/lib/tree";
import { cn } from "@/lib/utils";

// Below this many trees the whole list is visible, so search only adds noise.
const SEARCH_FROM = 6;

const TreeSwitcher = ({ className }: { className?: string }) => {
  const [open, setOpen] = useState(false);
  const { pages, activePage } = useLinks();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const navigate = useNavigate();

  if (!activePage) return null;

  const go = (to: string) => {
    setOpen(false);
    navigate(to);
  };

  const trigger = (
    <button
      type="button"
      aria-label={`Switch tree. Current tree: ${activePage.title}`}
      className={cn(
        "flex min-w-0 items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent",
        className,
      )}
    >
      <TreeAvatar page={activePage} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold leading-tight">
          {activePage.title}
        </span>
        <span className="block text-xs text-muted-foreground">
          {linkCount(activePage)}
        </span>
      </span>
      <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );

  const list = (
    <Command defaultValue={activePage.id} className="bg-transparent" loop>
      {pages.length >= SEARCH_FROM && (
        <CommandInput placeholder="Find a tree" />
      )}
      <CommandList
        // Without a search box, the list itself takes the arrow keys.
        tabIndex={pages.length < SEARCH_FROM ? 0 : -1}
        className="max-h-80 p-1.5 outline-none"
      >
        <CommandEmpty>No tree with that name.</CommandEmpty>
        {pages.map((page) => (
          <CommandItem
            key={page.id}
            value={page.id}
            keywords={[page.title]}
            onSelect={() => go(`/dashboard?page=${page.id}`)}
            className="cursor-pointer gap-2.5 rounded-lg p-1.5"
          >
            <TreeAvatar page={page} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium leading-tight">
                {page.title}
              </span>
              <span className="block text-xs text-muted-foreground">
                {linkCount(page)}
              </span>
            </span>
            {page.id === activePage.id && (
              <Check
                className="mr-1 size-4 text-primary"
                aria-label="Current"
              />
            )}
          </CommandItem>
        ))}
      </CommandList>
      <div className="border-t p-1.5">
        <button
          type="button"
          onClick={() => go("/new-branch")}
          className="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-sm font-medium transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
        >
          <span className="grid size-9 place-items-center rounded-[10px] border border-dashed border-primary/40 text-primary">
            <Plus className="size-4" />
          </span>
          New tree
        </button>
      </div>
    </Command>
  );

  if (isDesktop) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-72 origin-[--radix-popover-content-transform-origin] p-0"
        >
          {list}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle className="px-4 pt-4">Your trees</DrawerTitle>
        <DrawerDescription className="sr-only">
          Choose a tree to edit, or start a new one
        </DrawerDescription>
        <div className="p-2 pb-6">{list}</div>
      </DrawerContent>
    </Drawer>
  );
};

export default TreeSwitcher;
