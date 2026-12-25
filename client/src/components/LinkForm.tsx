import { type FormEvent, useEffect, useRef, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLinks } from "@/context/LinkContext";
import { addItemToBranch } from "@/lib/apis";
import { fetchLinkDetails, popularApps, siteName, urlProblem } from "@/lib/links";
import { clearErrors, showError } from "@/lib/notify";
import { normalizeUrl } from "@/lib/tree";

const NewLinkForm = ({
  pageId,
  onDone,
}: {
  pageId: string;
  onDone: () => void;
}) => {
  const { addLink } = useLinks();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [problem, setProblem] = useState<string>();
  const [adding, setAdding] = useState(false);
  const urlRef = useRef<HTMLInputElement>(null);

  const changeUrl = (value: string) => {
    setUrl(value);
    setProblem(undefined);
  };

  const startFrom = (app: (typeof popularApps)[number]) => {
    changeUrl(app.url);
    setTitle(app.name);
    // The rest of the URL, the profile itself, is still to be typed.
    urlRef.current?.focus();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (adding) return;

    const found = urlProblem(url);
    if (found) {
      setProblem(found);
      urlRef.current?.focus();
      return;
    }

    setAdding(true);
    try {
      const address = normalizeUrl(url.trim());
      const details = await fetchLinkDetails(address);
      const link = {
        ...details,
        // A typed title always wins over the site's own.
        title: title.trim() || details.title || siteName(address),
        url: address,
        style: "classic",
        active: true,
      };
      const id = (await addItemToBranch(pageId, link)).pop();
      addLink(pageId, { ...link, id });
      clearErrors();
      toast.success(`${link.title} added`);
      onDone();
    } catch (error) {
      console.error("Adding the link failed:", error);
      showError("The link was not added. Check your connection and try again.");
      setAdding(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && !adding && onDone()}
      className="space-y-6 rounded-xl border bg-background p-4"
    >
      <div className="space-y-4">
        <Field id="new-link-url" label="URL" error={problem}>
          <Input
            ref={urlRef}
            id="new-link-url"
            value={url}
            onChange={(event) => changeUrl(event.target.value)}
            inputMode="url"
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            autoFocus
            aria-invalid={!!problem}
            aria-describedby="new-link-url-note"
            placeholder="yoursite.com"
          />
        </Field>
        <Field
          id="new-link-title"
          label="Title"
          hint="Leave this empty to use the site’s own title."
        >
          <Input
            id="new-link-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-describedby="new-link-title-note"
            placeholder="My portfolio"
          />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">
          Start from a popular app
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {popularApps.map((app) => (
            <button
              key={app.name}
              type="button"
              onClick={() => startFrom(app)}
              className="flex min-w-0 flex-col items-center gap-1.5 rounded-lg bg-accent/60 px-2 py-3 text-xs font-medium transition-[background-color,transform] duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
            >
              <img src={app.icon} alt="" className="size-6" />
              {app.name}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onDone}
          disabled={adding}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={adding}>
          {adding && <Loader2 className="animate-spin" />}
          {adding ? "Adding…" : "Add link"}
        </Button>
      </div>
    </form>
  );
};

const LinkForm = ({ pageId }: { pageId: string }) => {
  const [open, setOpen] = useState(false);
  const wasOpen = useRef(false);
  const openRef = useRef<HTMLButtonElement>(null);

  // The form is gone once it closes, so the keyboard goes back to its button.
  useEffect(() => {
    if (wasOpen.current && !open) openRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  if (open) return <NewLinkForm pageId={pageId} onDone={() => setOpen(false)} />;

  return (
    <Button
      ref={openRef}
      size="lg"
      className="w-full rounded-xl"
      onClick={() => setOpen(true)}
    >
      <Plus />
      Add a link
    </Button>
  );
};

export default LinkForm;
