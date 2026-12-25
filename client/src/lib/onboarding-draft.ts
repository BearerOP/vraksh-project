import type { Page } from "@/context/LinkContext";
import type { NewBranch } from "@/lib/apis";
import { type SocialHandles, toSocialIcons } from "@/lib/socials";
import { DEFAULT_TEMPLATE_ID } from "@/lib/templates";
import { isValidUrl, normalizeUrl } from "@/lib/tree";

export interface DraftLink {
  key: string;
  title: string;
  url: string;
}

export interface TreeDraft {
  step: number;
  name: string;
  templateId: string;
  links: DraftLink[];
  handles: SocialHandles;
  description: string;
  imageUrl: string;
}

export const DEFAULT_BIO = "All my links in one place";

export const newLink = (): DraftLink => ({
  key: crypto.randomUUID(),
  title: "",
  url: "",
});

// The sign-up site stores the name claimed there in this cookie, on the
// domain both sites share.
const CLAIM_COOKIE = "vraksh_claim";

const readClaimedName = () => {
  const row = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${CLAIM_COOKIE}=`));
  if (!row) return "";
  return decodeURIComponent(row.slice(CLAIM_COOKIE.length + 1)).toLowerCase();
};

const clearClaimedName = () => {
  const parent = window.location.hostname.split(".").slice(-2).join(".");
  for (const domain of ["", `; domain=.${parent}`]) {
    document.cookie = `${CLAIM_COOKIE}=; path=/; max-age=0${domain}`;
  }
};

// Kept per user and per browser tab, so a refresh or a look at another tree
// does not lose what was typed.
const storageKey = (userId: string) => `vraksh:new-tree:${userId}`;

const emptyDraft = (): TreeDraft => ({
  step: 0,
  name: readClaimedName(),
  templateId: DEFAULT_TEMPLATE_ID,
  links: [newLink()],
  handles: {},
  description: "",
  imageUrl: "",
});

export const loadDraft = (userId: string): TreeDraft => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey(userId)));
    return { ...emptyDraft(), ...saved };
  } catch {
    return emptyDraft();
  }
};

export const saveDraft = (userId: string, draft: TreeDraft) =>
  sessionStorage.setItem(storageKey(userId), JSON.stringify(draft));

export const clearDraft = (userId: string) => {
  sessionStorage.removeItem(storageKey(userId));
  clearClaimedName();
};

const isFilled = ({ title, url }: DraftLink) => !!(title.trim() || url.trim());

/** What is wrong with a link row, if anything. Empty rows are ignored. */
export const linkProblem = (link: DraftLink) => {
  if (!isFilled(link)) return undefined;
  if (!link.url.trim()) return "Add an address for this link.";
  if (!isValidUrl(link.url)) return "This does not look like a web address.";
  return undefined;
};

const finishedLinks = (draft: TreeDraft) =>
  draft.links
    .filter((link) => isFilled(link) && !linkProblem(link))
    .map(({ key, title, url }) => {
      const address = normalizeUrl(url.trim());
      const site = new URL(address).hostname.replace(/^www\./, "");
      return { key, title: title.trim() || site, url: address };
    });

export const toNewBranch = (draft: TreeDraft): NewBranch => ({
  name: draft.name,
  templateId: draft.templateId,
  description: draft.description.trim() || DEFAULT_BIO,
  imageUrl: draft.imageUrl,
  socialIcons: toSocialIcons(draft.handles),
  links: finishedLinks(draft).map(({ title, url }) => ({ title, url })),
});

const sampleLinks = ["Your first link", "Your second link", "Your third link"];

/** The draft as a tree, for the live preview. */
export const toDraftPage = (draft: TreeDraft, showSamples: boolean): Page => {
  const links = finishedLinks(draft).map(({ key, title, url }) => ({
    id: key,
    title,
    url,
    active: true,
  }));
  const samples = sampleLinks.map((title) => ({
    id: title,
    title,
    url: "",
    active: true,
  }));

  return {
    id: "draft",
    title: draft.name || "yourname",
    description: draft.description || DEFAULT_BIO,
    templateId: draft.templateId,
    imageUrl: draft.imageUrl,
    socialIcons: toSocialIcons(draft.handles),
    links: links.length || !showSamples ? links : samples,
    titleColor: "",
    descriptionColor: "",
    linkTextColor: "",
    linkBorderSize: "",
    linkBackgroundColor: "",
    titleFont: "",
    descriptionFont: "",
    buttonTextFont: "",
    avatarRounded: "",
  };
};
