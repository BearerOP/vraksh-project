import { Branch, SocialIcon } from "@/utils/types";
import axiosInstance from "./axiosInstance";
import { Link } from "@/context/LinkContext";
import { readToken } from "./session-token";

export const getMe = async () => {
  const response = await axiosInstance.get("/api/me");
  return response;
};

export const checkUsername = async (username: string) => {
  const response = await axiosInstance.get(
    `/api/check-username?username=${encodeURIComponent(username)}`
  );
  return response;
};

export const getBranches = async () => {
  const response = await axiosInstance.get("/api/branches");
  return response;
};

export interface NewBranch {
  name: string;
  description: string;
  templateId: string;
  imageUrl: string;
  socialIcons: SocialIcon[];
  links: { title: string; url: string }[];
}

export const createBranch = async (data: NewBranch) => {
  const response = await axiosInstance.post<{ data: Branch }>(
    "/api/branch",
    data
  );
  return response;
};

export const getBranch = async (username: string) => {
  const response = await axiosInstance.get(`/api/branch/username/${username}`);
  return response;
};

export const cloudinarySign = async (
  publicId: string,
  uploadPreset: string
) => {
  const response = await axiosInstance.post("/api/cloudinary-signature", {
    public_id: publicId,
    upload_preset: uploadPreset,
  });
  return response;
};

// For changes that block others, or a dialog, until they are answered. Long
// enough for a sleeping server to wake up.
const mustAnswer = { timeout: 60000 };

export const updateBranch = async (
  branchId: string,
  updates: {
    name?: string;
    description?: string;
    socialIcons?: SocialIcon[];
    templateId?: string;
    imageUrl?: string;
    backgroundImageUrl?: string;
    titleColor?: string;
    descriptionColor?: string;
    linkTextColor?: string;
    linkBorderSize?: string;
    linkBackgroundColor?: string;
    titleFont?: string;
    descriptionFont?: string;
    buttonTextFont?: string;
    avatarRounded?: string;
  }
) => {
  const response = await axiosInstance.put(
    `/api/branch/${branchId}`,
    updates,
    mustAnswer
  );
  return response;
};

/** Adds a link at the end, and answers with the ids of all links in order. */
export const addItemToBranch = async (
  branchId: string,
  link: Omit<Link, "id">
): Promise<string[]> => {
  const { title, url, active, style, description, iconUrl, imageUrl, publisher } =
    link;
  const { data } = await axiosInstance.post<{
    data: (string | { _id: string })[];
  }>(
    `/api/branch/${branchId}/item`,
    { title, url, active, style, description, iconUrl, imageUrl, publisher },
    mustAnswer
  );
  return data.data.map((item) => (typeof item === "string" ? item : item._id));
};

/** Send only what changed, so it cannot undo another change on its way. */
export const updateLink = async ({
  id,
  ...changes
}: Partial<Link> & Pick<Link, "id">) => {
  const response = await axiosInstance.put(
    `/api/branch/item/${id}`,
    changes,
    mustAnswer
  );
  return response;
};

export const deleteLink = async (branchId: string, itemId: string) => {
  const response = await axiosInstance.delete(
    `/api/branch/${branchId}/${itemId}`,
    mustAnswer
  );
  return response;
};

export const reorderLinks = async (branchId: string, itemIds: string[]) => {
  const response = await axiosInstance.put(
    `/api/branch/reorder/${branchId}`,
    { itemIds },
    mustAnswer
  );
  return response;
};

export const refreshToken = async () => {
  const response = await axiosInstance.get("/api/auth/refresh", {
    headers: { Authorization: `Bearer ${readToken()}` },
  });
  return response;
};

export const logout = async () => {
  const response = await axiosInstance.post("/api/auth/logout");
  return response;
};

export const deleteBranch = async (branchId: string) => {
  const response = await axiosInstance.delete(
    `/api/branch/${branchId}`,
    mustAnswer
  );
  return response;
};
