import { normalizeUrl } from "@/lib/tree";
import type { SocialIcon } from "@/utils/types";

export interface SocialNetwork {
  id: string;
  label: string;
  /** Everything before the handle. Empty means a full address is needed. */
  prefix: string;
}

export const socialNetworks: SocialNetwork[] = [
  { id: "instagram", label: "Instagram", prefix: "https://instagram.com/" },
  { id: "x", label: "X", prefix: "https://x.com/" },
  { id: "youtube", label: "YouTube", prefix: "https://youtube.com/@" },
  { id: "tiktok", label: "TikTok", prefix: "https://tiktok.com/@" },
  { id: "linkedin", label: "LinkedIn", prefix: "https://linkedin.com/in/" },
  { id: "github", label: "GitHub", prefix: "https://github.com/" },
  { id: "facebook", label: "Facebook", prefix: "https://facebook.com/" },
  { id: "snapchat", label: "Snapchat", prefix: "https://snapchat.com/add/" },
  { id: "website", label: "Website", prefix: "" },
];

/** Typed values by network id: a handle, or a whole pasted address. */
export type SocialHandles = Record<string, string>;

const toUrl = ({ prefix }: SocialNetwork, value: string) => {
  const typed = value.trim();
  if (!prefix || typed.includes("/")) return normalizeUrl(typed);
  return prefix + typed.replace(/^@/, "");
};

const matches = (network: SocialNetwork, name: string) =>
  network.id === name.toLowerCase() ||
  (network.id === "x" && name.toLowerCase() === "twitter");

export const toSocialIcons = (handles: SocialHandles): SocialIcon[] =>
  socialNetworks
    .filter(({ id }) => handles[id]?.trim())
    .map((network) => ({
      name: network.id,
      icon: network.id,
      url: toUrl(network, handles[network.id]),
    }));

export const toHandles = (icons: SocialIcon[] = []): SocialHandles =>
  Object.fromEntries(
    socialNetworks.flatMap((network) => {
      const icon = icons.find(({ name }) => matches(network, name));
      if (!icon) return [];
      const { prefix } = network;
      const isHandle = prefix && icon.url.startsWith(prefix);
      return [[network.id, isHandle ? icon.url.slice(prefix.length) : icon.url]];
    })
  );

/** The name people read, for a stored icon name such as "tiktok". */
export const socialLabel = (name: string) =>
  socialNetworks.find((network) => matches(network, name))?.label ?? name;

/** Icons for networks this app has no field for; editing must keep them. */
export const otherSocialIcons = (icons: SocialIcon[] = []) =>
  icons.filter(
    ({ name }) => !socialNetworks.some((network) => matches(network, name))
  );
