import { Check } from "lucide-react";
import { getTemplate, templateConfigs, templateArt } from "@/lib/templates";
import { cn } from "@/lib/utils";

interface TemplateSelectorProps {
  value?: string;
  onChange: (templateId: string) => void;
}

const TemplateSelector = ({ value, onChange }: TemplateSelectorProps) => {
  const selected = getTemplate(value).id;

  return (
    <fieldset>
      <legend className="sr-only">Template</legend>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {templateConfigs.map((template) => (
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
                "relative flex aspect-[3/4] flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-cover bg-center px-3 outline outline-2 outline-offset-2 outline-transparent transition-transform duration-150 active:scale-[0.97] peer-checked:outline-primary peer-focus-visible:outline-ring",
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
    </fieldset>
  );
};

export default TemplateSelector;
