import { useRef } from "react";
import { Plus, X } from "lucide-react";
import SocialFields from "@/components/form/SocialFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type DraftLink, linkProblem, newLink } from "@/lib/onboarding-draft";
import { cn } from "@/lib/utils";
import type { StepProps } from "./types";

const SocialsStep = ({
  draft,
  update,
  showProblems,
}: StepProps & { showProblems: boolean }) => {
  const { links } = draft;
  const addedKey = useRef<string>();
  const addRef = useRef<HTMLButtonElement>(null);

  const change = (key: string, changes: Partial<DraftLink>) =>
    update({
      links: links.map((link) =>
        link.key === key ? { ...link, ...changes } : link
      ),
    });

  const add = () => {
    const link = newLink();
    addedKey.current = link.key;
    update({ links: [...links, link] });
  };

  const remove = (key: string) => {
    update({ links: links.filter((link) => link.key !== key) });
    // The removed row had the focus.
    addRef.current?.focus();
  };

  return (
    <div className="space-y-10">
      <fieldset>
        <legend className="sr-only">Links</legend>
        <ul className="space-y-4 sm:space-y-2">
          {links.map((link, index) => {
            const problem = showProblems ? linkProblem(link) : undefined;
            const id = `link-${link.key}`;
            // Rows line up as a table on wide screens, so one heading is enough.
            const label = cn(index > 0 && "sm:sr-only");
            return (
              <li key={link.key}>
                <div className="flex items-end gap-2">
                  <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[2fr_3fr]">
                    <div className="space-y-2">
                      <Label htmlFor={`${id}-title`} className={label}>
                        Title<span className="sr-only"> of link {index + 1}</span>
                      </Label>
                      <Input
                        id={`${id}-title`}
                        value={link.title}
                        onChange={(event) =>
                          change(link.key, { title: event.target.value })
                        }
                        maxLength={50}
                        autoFocus={link.key === addedKey.current}
                        placeholder="My portfolio"
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`${id}-url`} className={label}>
                        URL<span className="sr-only"> of link {index + 1}</span>
                      </Label>
                      <Input
                        id={`${id}-url`}
                        value={link.url}
                        onChange={(event) =>
                          change(link.key, { url: event.target.value })
                        }
                        inputMode="url"
                        autoCapitalize="none"
                        autoComplete="off"
                        spellCheck={false}
                        aria-invalid={!!problem}
                        aria-describedby={problem ? `${id}-problem` : undefined}
                        placeholder="yoursite.com"
                        className="h-11"
                      />
                    </div>
                  </div>
                  {links.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-11"
                      aria-label={`Remove link ${index + 1}`}
                      onClick={() => remove(link.key)}
                    >
                      <X />
                    </Button>
                  )}
                </div>
                {problem && (
                  <p
                    id={`${id}-problem`}
                    role="alert"
                    className="mt-2 text-sm text-destructive"
                  >
                    {problem}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <Button
          ref={addRef}
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={add}
        >
          <Plus />
          Add another link
        </Button>
      </fieldset>

      <SocialFields
        value={draft.handles}
        onChange={(handles) => update({ handles })}
      />
    </div>
  );
};

export default SocialsStep;
