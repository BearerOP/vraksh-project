import { RotateCcw, Upload } from "lucide-react";
import ImageUploadDialog from "@/components/form/ImageUploadDialog";
import { Button } from "@/components/ui/button";
import { type Page, useLinks } from "@/context/LinkContext";
import { showUndo } from "@/lib/notify";
import { getTemplate, templateArt } from "@/lib/templates";
import { cn } from "@/lib/utils";

const BackgroundSettings = ({ page }: { page: Page }) => {
  const { updatePage } = useLinks();
  const template = getTemplate(page.templateId);
  const image = page.backgroundImageUrl
    ? `url(${page.backgroundImageUrl})`
    : templateArt(template, { thumb: true });

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Background</h3>
      <div
        className={cn(
          "h-28 w-20 rounded-lg bg-cover bg-center",
          template.className,
          "border-0 shadow-none outline outline-1 -outline-offset-1 outline-black/10",
        )}
        style={{ backgroundImage: image }}
      />
      <div className="flex gap-2">
        <ImageUploadDialog
          title="Tree background"
          aspect={9 / 16}
          publicId={`vraksh/${page.title}-bg`}
          onUploaded={(backgroundImageUrl) =>
            updatePage(page.id, { backgroundImageUrl })
          }
        >
          <Button variant="outline" size="sm">
            <Upload />
            Upload
          </Button>
        </ImageUploadDialog>
        {page.backgroundImageUrl && (
          <Button
            variant="ghost"
            size="icon"
            className="size-9"
            aria-label="Use the template’s background"
            onClick={() => {
              const { backgroundImageUrl } = page;
              updatePage(page.id, { backgroundImageUrl: null });
              showUndo("Background removed", () =>
                updatePage(page.id, { backgroundImageUrl })
              );
            }}
          >
            <RotateCcw />
          </Button>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {page.backgroundImageUrl
          ? "Your image replaces the template’s art."
          : "From template"}
      </p>
    </div>
  );
};

export default BackgroundSettings;
