import { RotateCcw } from "lucide-react";
import ColorPicker from "@/components/ColorPicker";
import { Button } from "@/components/ui/button";
import LinkBorderSlider from "@/components/ui/link-border-slider";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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

const ColorSettingsSection = ({ page }: { page: Page }) => {
  const { updatePage } = useLinks();

  return (
    <SettingsSection title="Colours">
      <ul className="divide-y">
        {colors.map(({ key, label, fallback }) => (
          <li key={key} className="flex h-14 items-center gap-2">
            <span className="mr-auto text-sm">{label}</span>
            {page[key] && (
              <Button
                variant="ghost"
                size="icon"
                className="size-9"
                aria-label={`Use the template's ${label.toLowerCase()} colour`}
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
                  className="w-32 justify-start"
                >
                  {page[key] && (
                    <span
                      className="size-4 rounded-full border"
                      style={{ backgroundColor: page[key] }}
                    />
                  )}
                  {page[key] ? "Custom" : "From template"}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-64">
                <ColorPicker
                  color={page[key] || fallback}
                  onChange={(color) => updatePage(page.id, { [key]: color })}
                />
              </PopoverContent>
            </Popover>
          </li>
        ))}
      </ul>
      <div className="mt-4 max-w-56">
        <LinkBorderSlider
          pageId={page.id}
          activePage={page}
          updatePage={updatePage}
        />
      </div>
    </SettingsSection>
  );
};

export default ColorSettingsSection;
