import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getTemplate, templateConfigs, templateArt } from "@/lib/templates";
import { cn } from "@/lib/utils";

interface TemplateSelectorProps {
  value?: string;
  onChange: (templateId: string) => void;
  /** Start with a few and a button for the rest. */
  collapsible?: boolean;
}

// Fills whole rows of three and of four.
const FEW = 12;

/** The first few, and always the selected one. */
const fewTemplates = (selected: string) => {
  const first = templateConfigs.slice(0, FEW);
  return first.some(({ id }) => id === selected)
    ? first
    : [...first.slice(0, -1), getTemplate(selected)];
};

const TemplateSelector = ({
  value,
  onChange,
  collapsible = false,
}: TemplateSelectorProps) => {
  const [showAll, setShowAll] = useState(!collapsible);
  const selected = getTemplate(value).id;
  const templates = showAll ? templateConfigs : fewTemplates(selected);

  return (
    <fieldset>
      <legend className="sr-only">Template</legend>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {templates.map((template) => (
          <label key={template.id} className="group cursor-pointer">
            <input
              type="radio"
              name="template"
              value={template.id}
              checked={selected === template.id}
              onChange={() => onChange(template.id)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "relative flex aspect-[3/4] flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-cover bg-center px-3 outline outline-2 outline-offset-2 outline-transparent transition-[transform,outline-color] duration-150 active:scale-[0.97] peer-checked:outline-primary peer-focus-visible:outline-ring",
                template.className,
                "border-0 shadow-none",
              )}
              style={{
                backgroundImage: templateArt(template, { thumb: true }),
              }}
            >
              <span className={cn("mb-1 text-lg", template.titleClass)}>
                Aa
              </span>
              <span className={cn("h-2.5 w-full", template.linkClass)} />
              <span className={cn("h-2.5 w-full", template.linkClass)} />
              {selected === template.id && (
                <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3" strokeWidth={3} />
                </span>
              )}
            </span>
            <span className="mt-2 block truncate text-center text-xs text-muted-foreground peer-checked:font-medium peer-checked:text-foreground">
              {template.name}
            </span>
          </label>
        ))}
      </div>
      {collapsible && (
        <Button
          type="button"
          variant="outline"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
          className="mt-5 w-full"
        >
          {showAll
            ? "Show fewer templates"
            : `Show all ${templateConfigs.length} templates`}
        </Button>
      )}
    </fieldset>
  );
};

export default TemplateSelector;
