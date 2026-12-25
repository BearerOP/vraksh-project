import { useState } from "react";
import type { DraggableProvidedDragHandleProps } from "react-beautiful-dnd";
import { useLinks } from "@/context/LinkContext";
import { cn } from "@/lib/utils";
import { normalizeUrl } from "@/lib/tree";
import Field from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { updateLink as updateLinkApi, deleteLink as deleteLinkApi } from "@/lib/apis";
import { toast } from "sonner";
import {
  Pencil,
  Trash2,
  GripVertical,
} from "lucide-react";
import { Link as LinkType } from "@/context/LinkContext";

const styles = [
  { value: "classic", label: "Classic" },
  { value: "featured", label: "With image" },
];

interface LinkCardProps {
  link: LinkType;
  pageId: string;
  isDragging?: boolean;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
}

const LinkCard = ({
  link,
  pageId,
  isDragging = false,
  dragHandleProps,
}: LinkCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(link.title || "");
  const [url, setUrl] = useState(link.url || "");
  const [style, setstyle] = useState(link.style); // 'classic' | 'featured'
  const [isLoading, setIsLoading] = useState(false);

  const { updateLink, deleteLink } = useLinks();

  const handleSave = async () => {
    if (title.trim() && url.trim()) {
      try {
        setIsLoading(true);
        const updatedLink = {
          ...link,
          title,
          url,
          style,
        };

        const response = await updateLinkApi(updatedLink);
        if (response.status !== 200) {
          throw new Error("Failed to update link");
        }

        updateLink(pageId, link.id, { title, url, style });
        setIsEditing(false);
        toast.success("Link saved");
      } catch (error) {
        console.error(error);
        toast.error("The link was not saved. Try again.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleCancel = () => {
    setTitle(link.title || "");
    setUrl(link.url || "");
    setstyle(link.style || "classic");
    setIsEditing(false);
  };

  const handleToggleActive = async () => {
    try {
      setIsLoading(true);
      const updatedLink = {
        ...link,
        active: !link.active,
      };

      const response = await updateLinkApi(updatedLink);
      if (response.status !== 200) {
        throw new Error("Failed to toggle link status");
      }

      updateLink(pageId, link.id, { active: !link.active });
    } catch (error) {
      console.error(error);
      toast.error("The link was not changed. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsLoading(true);

      const response = await deleteLinkApi(pageId, link.id);
      if (response.status !== 200) {
        throw new Error("Failed to delete link");
      }

      deleteLink(pageId, link.id);
      toast.success(`${link.title} was deleted`);
    } catch (error) {
      console.error(error);
      toast.error("The link was not deleted. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Spacing is padding, not margin, so dragging measures it correctly.
    <div className="py-1">
      <div
        className={cn(
          "rounded-xl border bg-background transition-shadow",
          isDragging && "shadow-lg"
        )}
      >
        {isEditing ? (
          <form
            className="space-y-4 p-4"
            onSubmit={(event) => {
              event.preventDefault();
              handleSave();
            }}
          >
            <Field id={`title-${link.id}`} label="Title">
              <Input
                id={`title-${link.id}`}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                disabled={isLoading}
                required
              />
            </Field>
            <Field id={`url-${link.id}`} label="Address">
              <Input
                id={`url-${link.id}`}
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                disabled={isLoading}
                required
              />
            </Field>
            <Field
              id={`style-${link.id}`}
              label="Style"
              hint={
                style === "featured" && !link.imageUrl
                  ? "This link has no image, so it will look like a normal link."
                  : undefined
              }
            >
              <div id={`style-${link.id}`} className="grid grid-cols-2 gap-2">
                {styles.map(({ value, label }) => (
                  <Button
                    key={value}
                    type="button"
                    size="sm"
                    variant={style === value ? "default" : "outline"}
                    aria-pressed={style === value}
                    onClick={() => setstyle(value)}
                    disabled={isLoading}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </Field>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleCancel}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isLoading}>
                {isLoading ? "Saving…" : "Save link"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex items-center gap-1 py-2 pl-1 pr-3">
            <span
              {...dragHandleProps}
              aria-label={`Move ${link.title}`}
              className="grid h-11 w-8 shrink-0 cursor-grab place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <GripVertical className="size-4" />
            </span>
            <div className={cn("min-w-0 flex-1", !link.active && "opacity-50")}>
              <h3 className="truncate font-medium">
                {link.title || "Untitled"}
              </h3>
              <a
                href={normalizeUrl(link.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="block truncate text-sm text-muted-foreground hover:text-foreground hover:underline"
              >
                {link.url}
              </a>
            </div>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Edit ${link.title}`}
              onClick={() => setIsEditing(true)}
              disabled={isLoading}
            >
              <Pencil />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Delete ${link.title}`}
              onClick={handleDelete}
              disabled={isLoading}
            >
              <Trash2 />
            </Button>
            <Switch
              checked={!!link.active}
              onCheckedChange={handleToggleActive}
              aria-label={`Show ${link.title} on the tree`}
              className="ml-1"
              disabled={isLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LinkCard;
