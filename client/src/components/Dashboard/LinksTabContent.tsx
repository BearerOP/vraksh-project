import LinkForm from "@/components/LinkForm";
import LinksList from "@/components/LinksList";
import { ProfileSection } from "@/components/LinksTabContent/ProfileSection";
import type { Page } from "@/context/LinkContext";

const LinksTabContent = ({ page }: { page: Page }) => (
  <div className="space-y-6">
    <ProfileSection page={page} />
    <LinkForm pageId={page.id} />
    {page.links.length > 0 ? (
      <LinksList pageId={page.id} links={page.links} />
    ) : (
      <p className="text-pretty py-6 text-center text-muted-foreground">
        No links yet. Add the first one and it shows up in the preview.
      </p>
    )}
  </div>
);

export default LinksTabContent;
