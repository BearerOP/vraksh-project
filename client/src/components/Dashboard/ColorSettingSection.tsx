import { RotateCcw } from "lucide-react";
import ColorPicker from "@/components/ColorPicker";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { type Page, useLinks } from "@/context/LinkContext";
import SettingsSection from "./SettingsSection";

const colors = [
  { key: "titleColor", label: "Name", fallback: "rgba(0,0,0,1)" },
  { key: "descriptionColor", label: "Bio", fallback: "rgba(107,114,128,1)" },
  { key: "linkTextColor", label: "Link text", fallback: "rgba(0,0,0,1)" },
  {
    key: "linkBackgroundColor",
    label: "Link background",
    fallback: "rgba(255,255,255,1)",
  },
] as const;

const BORDER_MAX = 8;

const ColorSettingsSection = ({ page }: { page: Page }) => {
  const { updatePage } = useLinks();
  const border = parseInt(page.linkBorderSize, 10) || 0;

  return (
    <SettingsSection title="Colours">
      <ul className="divide-y">
        {colors.map(({ key, label, fallback }) => (
          <li key={key} className="flex min-h-14 items-center gap-2 py-2">
            <span className="mr-auto text-sm">{label}</span>
            {page[key] && (
              <Button
                variant="ghost"
                size="icon"
                className="size-9"
                aria-label={`Use the template’s ${label.toLowerCase()} colour`}
                onClick={() => updatePage(page.id, { [key]: "" })}
              >
                <RotateCcw />
              </Button>
            )}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-36 justify-start"
                  aria-label={`${label} colour: ${page[key] ? "custom" : "from template"}`}
                >
                  {page[key] && (
                    <span
                      className="size-4 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
                      style={{ backgroundColor: page[key] }}
                    />
                  )}
                  {page[key] ? "Custom" : "From template"}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72">
                <ColorPicker
                  label={label}
                  color={page[key]}
                  fallback={fallback}
                  onChange={(color) => updatePage(page.id, { [key]: color })}
                />
              </PopoverContent>
            </Popover>
          </li>
        ))}
        <li className="flex min-h-14 items-center gap-4 py-2">
          <span className="mr-auto text-sm">Link border</span>
          <Slider
            value={[border]}
            max={BORDER_MAX}
            step={1}
            onValueChange={([size]) =>
              updatePage(page.id, { linkBorderSize: String(size) })
            }
            aria-label="Link border"
            className="w-36"
          />
          <span className="w-8 text-right text-sm tabular-nums text-muted-foreground">
            {border} px
          </span>
        </li>
      </ul>
    </SettingsSection>
  );
};

export default ColorSettingsSection;
