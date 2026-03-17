import { createUploadthing, type FileRouter } from "uploadthing/next";
import { getTokenFromCookies, verifyToken } from "@/lib/auth";

const f = createUploadthing();

export const uploadRouter = {
  receiptUploader: f({ image: { maxFileSize: "8MB", maxFileCount: 5 }, pdf: { maxFileSize: "16MB", maxFileCount: 5 } })
    .middleware(async () => {
      const token   = getTokenFromCookies();
      if (!token) throw new Error("Unauthorized");
      const payload = await verifyToken(token);
      if (!payload) throw new Error("Unauthorized");
      return { userId: payload.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url, name: file.name, type: file.type, userId: metadata.userId };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;
