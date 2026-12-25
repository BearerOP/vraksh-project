import { type ReactNode, useCallback, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import ImageCropper from "@/components/ImageCropper";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { uploadImage } from "@/lib/upload-image";

interface ImageUploadDialogProps {
  title: string;
  /** Width divided by height of the crop. */
  aspect: number;
  /** Where the image is stored; uploading there again replaces it. */
  publicId: string;
  onUploaded: (url: string) => void;
  /** The button that opens the dialog. */
  children: ReactNode;
}

/** Choose, crop and upload one image. */
const ImageUploadDialog = ({
  title,
  aspect,
  publicId,
  onUploaded,
  children,
}: ImageUploadDialogProps) => {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [cropped, setCropped] = useState<Blob | null>(null);
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string>();

  const reset = useCallback(() => {
    setSource(null);
    setCropped(null);
    setProblem(undefined);
  }, []);

  const choose = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSource(reader.result as string);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    if (!cropped) return;
    setUploading(true);
    setProblem(undefined);
    try {
      onUploaded(await uploadImage(cropped, publicId));
      setOpen(false);
      reset();
    } catch (error) {
      console.error("Uploading the image failed:", error);
      setProblem(
        "The image was not uploaded. Check your connection and try again."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (uploading) return;
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {source
              ? "Drag the frame to choose what shows."
              : "JPG, PNG or WebP."}
          </DialogDescription>
        </DialogHeader>
        {source ? (
          <div className="flex justify-center">
            <ImageCropper
              image={source}
              aspect={aspect}
              onCropComplete={setCropped}
            />
          </div>
        ) : (
          <label className="flex h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-field text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-ring hover:bg-accent">
            <ImagePlus className="size-6 text-primary" />
            Choose an image
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => choose(event.target.files?.[0])}
            />
          </label>
        )}
        {problem && (
          <p role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        )}
        {source && (
          <DialogFooter className="gap-2 sm:space-x-0">
            <Button variant="outline" onClick={reset} disabled={uploading}>
              Choose another
            </Button>
            <Button onClick={save} disabled={!cropped || uploading}>
              {uploading && <Loader2 className="animate-spin" />}
              {uploading ? "Uploading…" : "Use image"}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ImageUploadDialog;
