import { ImagePlus, X } from "lucide-react";
import Field from "@/components/form/Field";
import ImageUploadDialog from "@/components/form/ImageUploadDialog";
import TreeAvatar from "@/components/tree/TreeAvatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_BIO } from "@/lib/onboarding-draft";
import type { StepProps } from "./types";

const ProfileStep = ({ draft, update }: StepProps) => (
  <div className="space-y-6">
    <div className="flex items-center gap-4">
      <TreeAvatar
        page={{ ...draft, title: draft.name }}
        className="size-20 rounded-2xl text-3xl"
      />
      <ImageUploadDialog
        title="Tree picture"
        aspect={1}
        publicId={`vraksh/${draft.name}-profile`}
        onUploaded={(imageUrl) => update({ imageUrl })}
      >
        <Button type="button" variant="outline">
          <ImagePlus />
          {draft.imageUrl ? "Change picture" : "Add a picture"}
        </Button>
      </ImageUploadDialog>
      {draft.imageUrl && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Remove picture"
          onClick={() => update({ imageUrl: "" })}
        >
          <X />
        </Button>
      )}
    </div>
    <Field
      id="tree-bio"
      label="Bio"
      hint={`${draft.description.length} of 160 characters`}
    >
      <Textarea
        id="tree-bio"
        value={draft.description}
        onChange={(event) => update({ description: event.target.value })}
        maxLength={160}
        aria-describedby="tree-bio-note"
        rows={3}
        placeholder={DEFAULT_BIO}
        className="resize-none text-base md:text-base"
      />
    </Field>
  </div>
);

export default ProfileStep;
