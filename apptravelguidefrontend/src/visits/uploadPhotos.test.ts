//uploadPhotos.test.ts

import { describe, expect, it, vi } from "vitest";
import { uploadPhotos } from "./uploadPhotos";

// the shrunk photo stands in as an object that names its source photo
vi.mock("./shrinkImage", () => ({
    shrinkImage: vi.fn(async (file: File) => ({ shrunkFrom: file.name }) as unknown as Blob),
}));

const photos = [
    new File(["a"], "a.jpg", { type: "image/jpeg" }),
    new File(["b"], "b.jpg", { type: "image/jpeg" }),
    new File(["c"], "c.jpg", { type: "image/jpeg" }),
];

function shrunkFrom(image: Blob): string {
    return (image as unknown as { shrunkFrom: string }).shrunkFrom;
}

describe("uploadPhotos", () => {
    it("uploads every shrunk photo in turn and reports the progress", async () => {
        const uploaded: string[] = [];
        const progress: string[] = [];

        const failed = await uploadPhotos(
            photos,
            async (image, fileName) => {
                uploaded.push(`${fileName} <- ${shrunkFrom(image)}`);
            },
            (done, total) => progress.push(`${done}/${total}`)
        );

        expect(failed).toEqual([]);
        expect(uploaded).toEqual(["a.jpg <- a.jpg", "b.jpg <- b.jpg", "c.jpg <- c.jpg"]);
        expect(progress).toEqual(["0/3", "1/3", "2/3", "3/3"]);
    });

    it("goes on after a failed photo and returns its name", async () => {
        const uploaded: string[] = [];

        const failed = await uploadPhotos(
            photos,
            async (_, fileName) => {
                if (fileName === "b.jpg") throw new Error("413");
                uploaded.push(fileName);
            },
            () => undefined
        );

        expect(failed).toEqual(["b.jpg"]);
        expect(uploaded).toEqual(["a.jpg", "c.jpg"]);
    });
});
