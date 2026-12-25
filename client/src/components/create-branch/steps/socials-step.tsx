import { Plus, X } from "lucide-react";
import SocialFields from "@/components/form/SocialFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type DraftLink, linkProblem, newLink } from "@/lib/onboarding-draft";
import type { StepProps } from "./types";

const SocialsStep = ({
  draft,
  update,
  showProblems,
}: StepProps & { showProblems: boolean }) => {
  const { links } = draft;

  const change = (key: string, changes: Partial<DraftLink>) =>
    update({
      links: links.map((link) =>
        link.key === key ? { ...link, ...changes } : link
      ),
    });

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Links</legend>
        <ul className="space-y-3">
          {links.map((link, index) => {
            const problem = showProblems ? linkProblem(link) : undefined;
            return (
              <li key={link.key}>
                <div className="flex items-center gap-2">
                  <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[2fr_3fr]">
                    <Input
                      value={link.title}
                      onChange={(event) =>
                        change(link.key, { title: event.target.value })
                      }
                      maxLength={50}
                      aria-label={`Title of link ${index + 1}`}
                      placeholder="Title"
                      className="h-11"
                    />
                    <Input
                      value={link.url}
                      onChange={(event) =>
                        change(link.key, { url: event.target.value })
                      }
                      inputMode="url"
                      autoCapitalize="none"
                      autoComplete="off"
                      spellCheck={false}
                      aria-label={`Address of link ${index + 1}`}
                      aria-invalid={!!problem}
                      placeholder="yoursite.com"
                      className="h-11"
                    />
                  </div>
                  {links.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove link ${index + 1}`}
                      onClick={() =>
                        update({
                          links: links.filter(({ key }) => key !== link.key),
                        })
                      }
                    >
                      <X />
                    </Button>
                  )}
                </div>
                {problem && (
                  <p role="alert" className="mt-1.5 text-sm text-red-700">
                    {problem}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-ml-3 mt-2"
          onClick={() => update({ links: [...links, newLink()] })}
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
