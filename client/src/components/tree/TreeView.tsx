import { useState } from "react";
import { ExternalLink, Share2 } from "lucide-react";
import { iconMap } from "@/components/ui/social-icons";
import type { Link, Page } from "@/context/LinkContext";
import { copyText } from "@/lib/copy";
import { getTemplate, templateArt } from "@/lib/templates";
import { socialLabel } from "@/lib/socials";
import { normalizeUrl } from "@/lib/tree";
import { cn } from "@/lib/utils";

interface TreeViewProps {
  page: Page;
  /** `phone` is the small dashboard preview, `page` is what visitors see. */
  variant: "phone" | "page";
}

const shareLink = async (link: Link) => {
  const url = normalizeUrl(link.url);
  if (!navigator.share) return copyText(url, "Link copied");
  try {
    await navigator.share({ title: link.title, url });
  } catch {
    // The visitor closed the share sheet.
  }
};

const TreeLink = ({
  link,
  page,
  variant,
  index,
}: TreeViewProps & { link: Link; index: number }) => {
  const isPage = variant === "page";
  const featured = link.style === "featured" && link.imageUrl;
  const border = parseInt(page.linkBorderSize, 10);

  return (
    <li
      className={cn(
        "relative overflow-hidden rounded-xl transition-transform duration-150 ease-out active:scale-[0.98]",
        getTemplate(page.templateId).linkClass,
        isPage &&
          "animate-slide-up hover:-translate-y-0.5",
      )}
      style={{
        animationDelay: isPage ? `${Math.min(index, 5) * 45}ms` : undefined,
        backgroundColor: page.linkBackgroundColor || undefined,
        color: page.linkTextColor || undefined,
        fontFamily: page.buttonTextFont || undefined,
        borderWidth: border || undefined,
        borderStyle: border ? "solid" : undefined,
      }}
    >
      <a
        href={normalizeUrl(link.url)}
        target="_blank"
        rel="noopener noreferrer"
        className="block focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        {featured && (
          <img
            src={link.imageUrl}
            alt=""
            className="aspect-[1.91] w-full object-cover"
          />
        )}
        <span
          className={cn(
            "relative flex flex-col items-center justify-center text-center",
            isPage
              ? "min-h-14 px-14 py-3 text-[15px]"
              : "min-h-11 px-10 py-2 text-xs",
          )}
        >
          {link.iconUrl && (
            <img
              src={link.iconUrl}
              alt=""
              className={cn(
                "absolute top-1/2 -translate-y-1/2 rounded object-contain",
                isPage ? "left-4 size-6" : "left-3 size-5",
              )}
            />
          )}
          <span className="line-clamp-2 break-words font-medium [overflow-wrap:anywhere]">
            {link.title}
          </span>
          {featured && link.description && (
            <span className="mt-1 line-clamp-2 text-[0.85em] opacity-75">
              {link.description}
            </span>
          )}
        </span>
      </a>
      {isPage && (
        <button
          type="button"
          aria-label={`Share ${link.title}`}
          onClick={() => shareLink(link)}
          className="absolute bottom-0 right-1 grid h-14 w-11 place-items-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4"
        >
          <Share2 className="size-4" />
        </button>
      )}
    </li>
  );
};

/** Draws a tree. Every place that shows one uses this. */
const TreeView = ({ page, variant }: TreeViewProps) => {
  const [failedUrl, setFailedUrl] = useState<string>();
  const template = getTemplate(page.templateId);
  const isPage = variant === "page";
  const Name = isPage ? "h1" : "p";
  const background = page.backgroundImageUrl
    ? `url(${page.backgroundImageUrl})`
    : templateArt(template);
  const links = page.links.filter((link) => link.active);
  const showImage = page.imageUrl && page.imageUrl !== failedUrl;

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center bg-cover bg-center",
        template.className,
        "border-0 shadow-none",
        isPage
          ? "min-h-dvh bg-fixed px-6 pb-8 pt-20"
          : "h-full overflow-y-auto px-5 pb-6 pt-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      )}
      style={{ backgroundImage: background }}
    >
      <div className="flex w-full max-w-md flex-1 flex-col items-center">
        <div
          className={cn(
            "grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold uppercase",
            isPage ? "size-24 text-3xl" : "size-16 text-xl",
            template.profileClass,
          )}
          style={{ borderRadius: page.avatarRounded || undefined }}
        >
          {showImage ? (
            <img
              src={page.imageUrl}
              alt=""
              onError={() => setFailedUrl(page.imageUrl)}
              className="size-full object-cover"
            />
          ) : (
            page.title.charAt(0)
          )}
        </div>

        {/* In the preview this sits inside a page that has its own h1. */}
        <Name
          className={cn(
            "mt-4 max-w-full text-balance text-center [overflow-wrap:anywhere]",
            isPage ? "text-2xl" : "text-base",
            template.titleClass,
          )}
          style={{
            color: page.titleColor || undefined,
            fontFamily: page.titleFont || undefined,
          }}
        >
          {page.title}
        </Name>
        {page.description && (
          <p
            className={cn(
              "mt-1 max-w-full text-pretty text-center [overflow-wrap:anywhere]",
              isPage ? "text-base" : "text-xs",
              template.subtitleClass,
            )}
            style={{
              color: page.descriptionColor || undefined,
              fontFamily: page.descriptionFont || undefined,
            }}
          >
            {page.description}
          </p>
        )}

        {!!page.socialIcons?.length && (
          <ul
            className={cn(
              "mt-3 flex flex-wrap justify-center",
              isPage ? "gap-1" : "gap-0.5",
              template.titleClass,
            )}
            style={{ color: page.titleColor || undefined }}
          >
            {page.socialIcons.map((social) => (
              <li key={social.name + social.url}>
                <a
                  href={normalizeUrl(social.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={socialLabel(social.name)}
                  className={cn(
                    "grid place-items-center rounded-full transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2",
                    isPage ? "size-11 [&_svg]:size-5" : "size-8 [&_svg]:size-4",
                  )}
                >
                  {iconMap[
                    social.name.toLowerCase() as keyof typeof iconMap
                  ] ?? <ExternalLink />}
                </a>
              </li>
            ))}
          </ul>
        )}

        <ul
          className={cn("w-full", isPage ? "mt-8 space-y-3" : "mt-5 space-y-2")}
        >
          {links.map((link, index) => (
            <TreeLink
              key={link.id}
              link={link}
              page={page}
              variant={variant}
              index={index}
            />
          ))}
        </ul>

        <a
          href={import.meta.env.VITE_VRAKSH_URL}
          className={cn(
            "mt-auto flex items-center gap-1.5 rounded-sm pt-10 transition-opacity hover:opacity-80 focus-visible:underline focus-visible:outline-none",
            isPage ? "text-sm" : "text-[11px]",
            template.subtitleClass,
          )}
        >
          {/* On white, so the logo reads on every template. */}
          <img
            src="/icon.svg"
            alt=""
            className="size-[1.35em] rounded-[0.3em] bg-white p-[0.2em]"
          />
          Made with Vraksh
        </a>
      </div>
    </div>
  );
};

export default TreeView;
