import { type FormEvent, useRef, useState } from "react";
import type { DraggableProvidedDragHandleProps } from "react-beautiful-dnd";
import {
  ArrowDown,
  ArrowUp,
  Ellipsis,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/form/Field";
import Segmented from "@/components/form/Segmented";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { type Link, useLinks } from "@/context/LinkContext";
import { updateLink as saveLink } from "@/lib/apis";
import { urlProblem } from "@/lib/links";
import { clearErrors, showError } from "@/lib/notify";
import { normalizeUrl } from "@/lib/tree";
import { cn } from "@/lib/utils";

const styles = [
  { value: "classic", label: "Classic" },
  { value: "featured", label: "With image" },
] as const;

type Style = (typeof styles)[number]["value"];

const EditLinkForm = ({
  link,
  pageId,
  onDone,
}: {
  link: Link;
  pageId: string;
  onDone: () => void;
}) => {
  const { updateLink } = useLinks();
  const [title, setTitle] = useState(link.title);
  const [url, setUrl] = useState(link.url);
  const [style, setStyle] = useState<Style>(
    link.style === "featured" ? "featured" : "classic"
  );
  const [problems, setProblems] = useState<{ title?: string; url?: string }>({});
  const [saving, setSaving] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;

    const found = {
      title: title.trim() ? undefined : "Enter a title for this link.",
      url: urlProblem(url),
    };
    setProblems(found);
    if (found.title) return titleRef.current?.focus();
    if (found.url) return urlRef.current?.focus();

    const changes = {
      title: title.trim(),
      url: normalizeUrl(url.trim()),
      style,
    };
    setSaving(true);
    try {
      await saveLink({ id: link.id, ...changes });
      updateLink(pageId, link.id, changes);
      clearErrors();
      toast.success("Link saved");
      onDone();
    } catch (error) {
      console.error("Saving the link failed:", error);
      showError("The link was not saved. Check your connection and try again.");
      setSaving(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && !saving && onDone()}
      className="space-y-4 p-4"
    >
      <Field id={`title-${link.id}`} label="Title" error={problems.title}>
        <Input
          ref={titleRef}
          id={`title-${link.id}`}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setProblems({ ...problems, title: undefined });
          }}
          autoFocus
          aria-invalid={!!problems.title}
          aria-describedby={`title-${link.id}-note`}
        />
      </Field>
      <Field id={`url-${link.id}`} label="URL" error={problems.url}>
        <Input
          ref={urlRef}
          id={`url-${link.id}`}
          value={url}
          onChange={(event) => {
            setUrl(event.target.value);
            setProblems({ ...problems, url: undefined });
          }}
          inputMode="url"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={!!problems.url}
          aria-describedby={`url-${link.id}-note`}
        />
      </Field>
      <div className="space-y-2">
        <Segmented<Style>
          name={`style-${link.id}`}
          legend="Style"
          options={styles}
          value={style}
          onChange={setStyle}
        />
        {style === "featured" && !link.imageUrl && (
          <p className="text-sm text-muted-foreground">
            This site has no image, so the link will look classic.
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onDone}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save link"}
        </Button>
      </div>
    </form>
  );
};

// Per link: what the server last agreed to, and the taps still on their way.
// Out here, because the card goes away when the tab changes.
const switches = new Map<
  string,
  { saved: boolean; lastTap: number; lastSave: Promise<void> }
>();

interface LinkCardProps {
  link: Link;
  pageId: string;
  isDragging?: boolean;
  isDeleting?: boolean;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
  /** Missing when it cannot be done now, such as moving the top link up. */
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDelete?: () => void;
}

const LinkCard = ({
  link,
  pageId,
  isDragging = false,
  isDeleting = false,
  dragHandleProps,
  onMoveUp,
  onMoveDown,
  onDelete,
}: LinkCardProps) => {
  const { updateLink } = useLinks();
  const [editing, setEditing] = useState(false);
  const editRef = useRef<HTMLButtonElement>(null);
  const title = link.title || "Untitled";

  const finishEditing = () => {
    setEditing(false);
    requestAnimationFrame(() => editRef.current?.focus());
  };

  // Shown at once, and put back if the server disagrees.
  const setActive = (active: boolean) => {
    const state = switches.get(link.id) ?? {
      saved: !!link.active,
      lastTap: 0,
      lastSave: Promise.resolve(),
    };
    switches.set(link.id, state);
    const tap = ++state.lastTap;
    updateLink(pageId, link.id, { active });
    // In turn, so the last tap is also the last one saved.
    state.lastSave = state.lastSave.then(async () => {
      try {
        await saveLink({ id: link.id, active });
        state.saved = active;
        if (tap === state.lastTap) clearErrors();
      } catch (error) {
        console.error("Changing the link failed:", error);
        if (tap !== state.lastTap) return;
        updateLink(pageId, link.id, { active: state.saved });
        showError(
          `${title} is still ${state.saved ? "showing" : "hidden"}. Check your connection and try again.`
        );
      } finally {
        if (tap === state.lastTap) switches.delete(link.id);
      }
    });
  };

  return (
    // Spacing is padding, not margin, so dragging measures it correctly.
    <div className="py-1">
      <div
        className={cn(
          "rounded-xl border bg-background transition-[box-shadow,opacity] duration-150",
          isDragging && "shadow-lg",
          isDeleting && "opacity-50"
        )}
        aria-busy={isDeleting}
      >
        {editing ? (
          <EditLinkForm link={link} pageId={pageId} onDone={finishEditing} />
        ) : (
          <div className="flex items-center gap-1 py-2 pl-1 pr-3">
            <span
              // Without these it loses the focus while a new order is saved.
              role="button"
              tabIndex={0}
              {...dragHandleProps}
              aria-label={`Move ${title}`}
              className="grid h-11 w-8 shrink-0 cursor-grab place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <GripVertical className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <h3
                className={cn(
                  "line-clamp-2 font-medium [overflow-wrap:anywhere]",
                  !link.active && "text-muted-foreground"
                )}
              >
                {title}
              </h3>
              <p className="flex min-w-0 text-sm text-muted-foreground">
                {!link.active && (
                  <span className="shrink-0 whitespace-pre">Hidden · </span>
                )}
                <a
                  href={normalizeUrl(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate rounded-sm hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {link.url.replace(/^https?:\/\/(www\.)?/, "")}
                </a>
              </p>
            </div>
            <Button
              ref={editRef}
              size="icon"
              variant="ghost"
              aria-label={`Edit ${title}`}
              onClick={() => setEditing(true)}
            >
              <Pencil />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`More for ${title}`}
                >
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem disabled={!onMoveUp} onSelect={onMoveUp}>
                  <ArrowUp className="mr-2 size-4" />
                  Move up
                </DropdownMenuItem>
                <DropdownMenuItem disabled={!onMoveDown} onSelect={onMoveDown}>
                  <ArrowDown className="mr-2 size-4" />
                  Move down
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={!onDelete}
                  onSelect={onDelete}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 size-4" />
                  Delete link
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Switch
              checked={!!link.active}
              onCheckedChange={setActive}
              aria-label={`Show ${title} on the tree`}
              className="ml-1"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LinkCard;
