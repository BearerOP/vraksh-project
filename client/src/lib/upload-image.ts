import imageCompression from "browser-image-compression";
import { cloudinarySign } from "@/lib/apis";

const PRESET = "bg_preset";

/** Compress an image, upload it to Cloudinary and return its address. */
export const uploadImage = async (blob: Blob, publicId: string) => {
  const file = new File([blob], "image.jpg", {
    type: blob.type || "image/jpeg",
  });
  const compressed = await imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1080,
    useWebWorker: true,
  });

  const { data } = await cloudinarySign(publicId, PRESET);
  const { signature, timestamp, apiKey, cloudName } = data as {
    signature: string;
    timestamp: number;
    apiKey: string;
    cloudName: string;
  };

  const form = new FormData();
  form.append("file", compressed);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  form.append("upload_preset", PRESET);
  form.append("public_id", publicId);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: form }
  );
  const result = await response.json();
  if (!result.secure_url) throw new Error("The image was not uploaded");
  return result.secure_url as string;
};
