import { createUploadthing, type FileRouter } from "uploadthing/next";

import { getCurrentUser } from "@/lib/auth/session";

const f = createUploadthing();

export const ourFileRouter = {
  productImage: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 6,
    },
  })
    .middleware(async () => {
      const user = await getCurrentUser();

      if (user?.role !== "admin") {
        throw new Error("Unauthorized");
      }

      return { userId: user.id };
    })
    .onUploadComplete(async ({ file, metadata }) => ({
      uploadedBy: metadata.userId,
      url: file.ufsUrl,
      name: file.name,
    })),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
