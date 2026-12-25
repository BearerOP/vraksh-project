import { type FormEvent, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/form/Field";
import SocialFields from "@/components/form/SocialFields";
import UsernameField from "@/components/form/UsernameField";
import TreeAvatar from "@/components/tree/TreeAvatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { iconMap } from "@/components/ui/social-icons";
import { Textarea } from "@/components/ui/textarea";
import { type Page, useLinks } from "@/context/LinkContext";
import { useUsernameAvailability } from "@/hooks/use-username-availability";
import { updateBranch } from "@/lib/apis";
import { otherSocialIcons, toHandles, toSocialIcons } from "@/lib/socials";
import { treeAddress } from "@/lib/tree";

const EditProfileForm = ({
  page,
  saving,
  setSaving,
  onDone,
}: {
  page: Page;
  saving: boolean;
  setSaving: (saving: boolean) => void;
  onDone: () => void;
}) => {
  const { patchPage } = useLinks();
  const [name, setName] = useState(page.title);
  const [description, setDescription] = useState(page.description ?? "");
  const [handles, setHandles] = useState(() => toHandles(page.socialIcons));
  const [problem, setProblem] = useState<string>();
  const [showMissing, setShowMissing] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const renamed = name !== page.title;
  const checked = useUsernameAvailability(renamed ? name : "");
  const canSave =
    !renamed || checked === "available" || checked === "unknown";

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!canSave) {
      setShowMissing(true);
      nameRef.current?.focus();
      return;
    }
    setSaving(true);
    setProblem(undefined);
    const socialIcons = [
      ...toSocialIcons(handles),
      ...otherSocialIcons(page.socialIcons),
    ];
    try {
      await updateBranch(page.id, {
        // Only sent when it changes, so an unchanged name is never checked.
        ...(renamed && { name }),
        description,
        socialIcons,
      });
      patchPage(page.id, { title: name, description, socialIcons });
      toast.success("Profile saved");
      onDone();
    } catch (error) {
      const { response } = error as {
        response?: { data?: { message?: string } };
      };
      setProblem(
        response?.data?.message ??
          "The profile was not saved. Check your connection and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={save} className="space-y-6">
      <UsernameField
        ref={nameRef}
        value={name}
        onChange={(value) => {
          setName(value);
          setProblem(undefined);
        }}
        availability={checked}
        showMissing={showMissing}
      />
      {renamed && canSave && (
        <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
          {treeAddress(page.title)} will stop working, so change it wherever you
          shared it.
        </p>
      )}
      <Field id="tree-bio" label="Bio" hint={`${description.length} of 160 characters`}>
        <Textarea
          id="tree-bio"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={160}
          aria-describedby="tree-bio-note"
          rows={2}
          className="resize-none"
        />
      </Field>
      <SocialFields value={handles} onChange={setHandles} />
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <DialogFooter className="gap-2 sm:space-x-0">
        <Button
          type="button"
          variant="ghost"
          onClick={onDone}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={saving || checked === "checking"}>
          {saving
            ? "Saving…"
            : checked === "checking"
              ? "Checking name…"
              : "Save profile"}
        </Button>
      </DialogFooter>
    </form>
  );
};

export const ProfileSection = ({ page }: { page: Page }) => {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  return (
    <section className="flex items-center gap-4">
      <TreeAvatar page={page} className="size-16 rounded-2xl text-2xl" />
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-lg font-semibold">{page.title}</h2>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {page.description || "Add a bio so visitors know who you are."}
        </p>
        {!!page.socialIcons?.length && (
          <ul className="mt-2 flex flex-wrap gap-3 text-muted-foreground">
            {page.socialIcons.map((social) => (
              <li key={social.name + social.url} title={social.name}>
                {iconMap[social.name.toLowerCase() as keyof typeof iconMap]}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil />
        Edit
      </Button>

      <Dialog
        open={open}
        // Open until the save is done, so a failure has somewhere to show.
        onOpenChange={(next) => !saving && setOpen(next)}
      >
        <DialogContent
          // Not on the name: a stray key there would change the address.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
          className="max-w-lg outline-none"
        >
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              This is the top of your tree, above the links.
            </DialogDescription>
          </DialogHeader>
          <EditProfileForm
            page={page}
            saving={saving}
            setSaving={setSaving}
            onDone={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
};
