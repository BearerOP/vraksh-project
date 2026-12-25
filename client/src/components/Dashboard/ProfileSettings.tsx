import { Trash2, Upload } from "lucide-react";
import ImageUploadDialog from "@/components/form/ImageUploadDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type Page, useLinks } from "@/context/LinkContext";
import { showUndo } from "@/lib/notify";

const shapes = [
  { value: "9999px", label: "Circle" },
  { value: "24px", label: "Very rounded" },
  { value: "12px", label: "Rounded" },
  { value: "4px", label: "Slightly rounded" },
  { value: "0", label: "Square" },
];

const ProfileSettings = ({ page }: { page: Page }) => {
  const { updatePage } = useLinks();
  const shape = shapes.some(({ value }) => value === page.avatarRounded)
    ? page.avatarRounded
    : "9999px";

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Picture</h3>
      <Avatar
        className="size-28 outline outline-1 -outline-offset-1 outline-black/10"
        style={{ borderRadius: page.avatarRounded || undefined }}
      >
        <AvatarImage src={page.imageUrl} className="object-cover" />
        <AvatarFallback className="rounded-none text-3xl uppercase">
          {page.title.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div className="flex gap-2">
        <ImageUploadDialog
          title="Tree picture"
          aspect={1}
          publicId={`vraksh/${page.title}-profile`}
          onUploaded={(imageUrl) => updatePage(page.id, { imageUrl })}
        >
          <Button variant="outline" size="sm">
            <Upload />
            Upload
          </Button>
        </ImageUploadDialog>
        {page.imageUrl && (
          <Button
            variant="ghost"
            size="icon"
            className="size-9"
            aria-label="Remove picture"
            onClick={() => {
              const { imageUrl } = page;
              updatePage(page.id, { imageUrl: "" });
              showUndo("Picture removed", () =>
                updatePage(page.id, { imageUrl })
              );
            }}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      <Select
        value={shape}
        onValueChange={(avatarRounded) =>
          updatePage(page.id, { avatarRounded })
        }
      >
        <SelectTrigger className="w-44" aria-label="Picture shape">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {shapes.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default ProfileSettings;
