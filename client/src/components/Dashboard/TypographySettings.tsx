import Field from "@/components/form/Field";
import { type Page, useLinks } from "@/context/LinkContext";
import { fonts } from "@/utils/constant";
import SettingsSection from "./SettingsSection";

const settings = [
  { key: "titleFont", label: "Name" },
  { key: "descriptionFont", label: "Bio" },
  { key: "buttonTextFont", label: "Links" },
] as const;

const TypographySettings = ({ page }: { page: Page }) => {
  const { updatePage } = useLinks();

  return (
    <SettingsSection title="Fonts">
      <div className="grid gap-4 sm:grid-cols-3">
        {settings.map(({ key, label }) => (
          <Field key={key} id={key} label={label}>
            <select
              id={key}
              value={page[key] || ""}
              onChange={(event) =>
                updatePage(page.id, { [key]: event.target.value })
              }
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">From template</option>
              {fonts.map((font) => (
                <option key={font} value={font}>
                  {font}
                </option>
              ))}
              {/* A font chosen before the list changed stays selected. */}
              {page[key] && !fonts.includes(page[key]) && (
                <option value={page[key]}>{page[key]}</option>
              )}
            </select>
          </Field>
        ))}
      </div>
    </SettingsSection>
  );
};

export default TypographySettings;
