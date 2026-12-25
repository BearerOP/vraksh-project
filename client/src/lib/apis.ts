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
  const response = await axiosInstance.put(`/api/branch/${branchId}`, updates);
  return response;
};

export const addItemToBranch = async (
  branchId: string,
  title: string,
  url: string,
  icon?: string,
  description?: string,
  image?: string,
  publisher?: string
) => {
  const response = await axiosInstance.post(`/api/branch/${branchId}/item`, {
    title,
    url,
    active: true,
    style: "classic",
    description: description,
    iconUrl: icon,
    imageUrl: image,
    publisher: publisher,
  });
  return response;
};

export const updateLink = async (item: Link) => {
  const response = await axiosInstance.put(`/api/branch/item/${item.id}`, item);
  return response;
};

export const deleteLink = async (branchId: string, itemId: string) => {
  const response = await axiosInstance.delete(
    `/api/branch/${branchId}/${itemId}`
  );
  return response;
};

export const reorderLinks = async (branchId: string, itemIds: string[]) => {
  const response = await axiosInstance.put(`/api/branch/reorder/${branchId}`, {
    itemIds,
  });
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
  const response = await axiosInstance.delete(`/api/branch/${branchId}`);
  return response;
};
