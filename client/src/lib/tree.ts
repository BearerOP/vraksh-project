import type { Link, Page } from "@/context/LinkContext";
import type { Branch, BranchItem } from "@/utils/types";

/** The API calls a tree a "branch" and its name "name"; the app uses Page. */
export const toLink = (item: BranchItem): Link => ({
  id: item._id,
  title: item.title,
  url: item.url,
  active: item.active,
  style: item.style,
  iconUrl: item.iconUrl,
  imageUrl: item.imageUrl,
  description: item.description,
  publisher: item.publisher,
});

export const toPage = (branch: Branch): Page => ({
  id: branch._id,
  title: branch.name,
  // A tree that was just created comes back with item ids instead of items.
  links: (branch.items ?? [])
    .filter((item) => typeof item === "object")
    .map(toLink),
  templateId: branch.templateId,
  imageUrl: branch.imageUrl,
  backgroundImageUrl: branch.backgroundImageUrl,
  description: branch.description,
  socialIcons: branch.socialIcons,
  titleColor: branch.titleColor,
  titleFont: branch.titleFont,
  descriptionColor: branch.descriptionColor,
  descriptionFont: branch.descriptionFont,
  linkTextColor: branch.linkTextColor,
  linkBorderSize: branch.linkBorderSize,
  linkBackgroundColor: branch.linkBackgroundColor,
  buttonTextFont: branch.buttonTextFont,
  avatarRounded: branch.avatarRounded,
});

export const normalizeUrl = (url?: string | null) => {
  if (!url) return "#";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

export const isValidUrl = (value: string) => {
  try {
    return new URL(normalizeUrl(value.trim())).hostname.includes(".");
  } catch {
    return false;
  }
};

const APP_URL: string =
  import.meta.env.VITE_VRAKSH_APP_URL || window.location.origin;

/** Public address of a tree, for copying and sharing. */
export const treeUrl = (name: string) => `${APP_URL}/${name}`;

/** The same address as people read it, without the protocol. */
export const treeAddress = (name: string) =>
  treeUrl(name).replace(/^https?:\/\//, "");

export const linkCount = (page: Page) =>
  `${page.links.length} ${page.links.length === 1 ? "link" : "links"}`;
