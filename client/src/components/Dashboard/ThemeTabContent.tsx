import BackgroundSettings from "./BackgroundSettings";
import ColorSettingsSection from "./ColorSettingSection";
import ProfileSettings from "./ProfileSettings";
import SettingsSection from "./SettingsSection";
import TypographySettings from "./TypographySettings";
import TemplateSelector from "@/components/TemplateSelector";
import { type Page, useLinks } from "@/context/LinkContext";

const ThemeTabContent = ({ page }: { page: Page }) => {
  const { updatePage } = useLinks();

  return (
    <div className="space-y-10">
      <SettingsSection title="Template">
        <TemplateSelector
          collapsible
          value={page.templateId}
          onChange={(templateId) => updatePage(page.id, { templateId })}
        />
      </SettingsSection>
      <SettingsSection title="Images">
        <div className="grid gap-6 sm:grid-cols-2">
          <ProfileSettings page={page} />
          <BackgroundSettings page={page} />
        </div>
      </SettingsSection>
      <ColorSettingsSection page={page} />
      <TypographySettings page={page} />
    </div>
  );
};

export default ThemeTabContent;
