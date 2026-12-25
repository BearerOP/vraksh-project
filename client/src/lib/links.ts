import { isValidUrl, normalizeUrl } from "@/lib/tree";

export const popularApps = [
  { name: "Instagram", icon: "/icon/instagram.svg", url: "https://instagram.com/" },
  { name: "TikTok", icon: "/icon/tiktok.svg", url: "https://tiktok.com/@" },
  { name: "YouTube", icon: "/icon/youtube.svg", url: "https://youtube.com/@" },
  { name: "Spotify", icon: "/icon/spotify.svg", url: "https://open.spotify.com/" },
  { name: "Apple Music", icon: "/icon/apple-music.svg", url: "https://music.apple.com/" },
  { name: "X", icon: "/icon/x.svg", url: "https://x.com/" },
];

/** What is wrong with a typed URL, and how to fix it. */
export const urlProblem = (value: string) => {
  if (!value.trim()) return "Enter the URL this link opens, like yoursite.com.";
  if (!isValidUrl(value)) return "Enter a full URL, like yoursite.com.";
  // Picked from the popular apps, and left as it was.
  if (popularApps.some((app) => app.url === value.trim())) {
    return "Add your username or page to the end of this URL.";
  }
  return undefined;
};

/** The name of the site, for links without a title. */
export const siteName = (url: string) =>
  new URL(normalizeUrl(url.trim())).hostname.replace(/^www\./, "");

export interface LinkDetails {
  title: string;
  description: string;
  iconUrl: string;
  imageUrl: string;
  publisher: string;
}

// The server refuses longer descriptions.
const DESCRIPTION_MAX = 250;

/** What a site says about itself. Empty when it cannot be read. */
export const fetchLinkDetails = async (url: string): Promise<LinkDetails> => {
  let site: Record<string, string> = {};
  try {
    const response = await fetch(
      `${import.meta.env.VITE_VRAKSH_SERVER_URL}/api/scrape?url=${encodeURIComponent(url)}`
    );
    const answer = await response.json();
    if (response.ok && !answer.error) site = answer;
  } catch {
    // A link without details is still a good link.
  }
  return {
    title: site.title || "",
    description: (site.description || "").slice(0, DESCRIPTION_MAX),
    iconUrl: site.logo || site.image || "",
    imageUrl: site.image || "",
    publisher: site.publisher || "",
  };
};
