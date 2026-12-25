import Field from "@/components/form/Field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type Page, useLinks } from "@/context/LinkContext";
import { fonts } from "@/utils/constant";
import SettingsSection from "./SettingsSection";

const settings = [
  { key: "titleFont", label: "Name" },
  { key: "descriptionFont", label: "Bio" },
  { key: "buttonTextFont", label: "Links" },
] as const;

// An option cannot have an empty value, which is what the tree stores.
const FROM_TEMPLATE = "template";

const TypographySettings = ({ page }: { page: Page }) => {
  const { updatePage } = useLinks();

  return (
    <SettingsSection title="Fonts">
      <div className="grid gap-4 sm:grid-cols-3">
        {settings.map(({ key, label }) => {
          const font = page[key];
          // A font chosen before the list changed stays selected.
          const options = font && !fonts.includes(font) ? [...fonts, font] : fonts;
          return (
            <Field key={key} id={key} label={label}>
              <Select
                value={font || FROM_TEMPLATE}
                onValueChange={(next) =>
                  updatePage(page.id, {
                    [key]: next === FROM_TEMPLATE ? "" : next,
                  })
                }
              >
                <SelectTrigger id={key}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={FROM_TEMPLATE}>From template</SelectItem>
                  {options.map((option) => (
                    <SelectItem
                      key={option}
                      value={option}
                      style={{ fontFamily: option }}
                    >
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          );
        })}
      </div>
    </SettingsSection>
  );
};

export default TypographySettings;
