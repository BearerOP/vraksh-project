import { useState } from "react";
import type { Page } from "@/context/LinkContext";
import { getTemplate, templateArt } from "@/lib/templates";
import { cn } from "@/lib/utils";

interface TreeAvatarProps {
  page: Pick<Page, "title" | "imageUrl" | "templateId">;
  className?: string;
}

/** A tree at a glance: its picture, or its initial, on its own colours. */
const TreeAvatar = ({ page, className }: TreeAvatarProps) => {
  const [failedUrl, setFailedUrl] = useState<string>();
  const template = getTemplate(page.templateId);
  const showImage = page.imageUrl && page.imageUrl !== failedUrl;

  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-cover bg-center text-sm uppercase",
        template.className,
        template.titleClass,
        "border-0 shadow-none outline outline-1 -outline-offset-1 outline-black/10",
        className,
      )}
      style={{ backgroundImage: templateArt(template, { thumb: true }) }}
    >
      {showImage ? (
        <img
          src={page.imageUrl}
          alt=""
          onError={() => setFailedUrl(page.imageUrl)}
          className="size-[68%] rounded-full object-cover"
        />
      ) : (
        page.title.charAt(0)
      )}
    </span>
  );
};

export default TreeAvatar;
