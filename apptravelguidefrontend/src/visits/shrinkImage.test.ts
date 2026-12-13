//shrinkImage.test.ts

import { afterEach, describe, expect, it, vi } from "vitest";
import { shrinkImage } from "./shrinkImage";

const photo = new File(["original photo"], "IMG_0001.jpg", { type: "image/jpeg" });

// jsdom has neither createImageBitmap nor a drawing canvas, so both are replaced here
function stubDrawing(width: number, height: number, result: Blob | null = new Blob(["small"], { type: "image/jpeg" })) {
    const bitmap = { width, height, close: vi.fn() };
    vi.stubGlobal("createImageBitmap", vi.fn(async () => bitmap));
    const drawImage = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
        drawImage,
    } as unknown as CanvasRenderingContext2D);
    const toBlob = vi
        .spyOn(HTMLCanvasElement.prototype, "toBlob")
        .mockImplementation((callback: BlobCallback) => callback(result));
    return { bitmap, drawImage, toBlob };
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("shrinkImage", () => {
    it("draws a large photo with its long side at 1600 pixels and returns the JPEG", async () => {
        const jpeg = new Blob(["small"], { type: "image/jpeg" });
        const { bitmap, drawImage, toBlob } = stubDrawing(4000, 3000, jpeg);

        const result = await shrinkImage(photo);

        expect(drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 1600, 1200);
        expect(toBlob).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.85);
        expect(result).toBe(jpeg);
        expect(bitmap.close).toHaveBeenCalled();
    });

    it("keeps the size of a small photo and only re-encodes it", async () => {
        const { bitmap, drawImage } = stubDrawing(800, 600);

        await shrinkImage(photo);

        expect(drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 800, 600);
    });

    it("reads the orientation of the photo from its EXIF data", async () => {
        stubDrawing(600, 800);

        await shrinkImage(photo);

        expect(createImageBitmap).toHaveBeenCalledWith(photo, { imageOrientation: "from-image" });
    });

    it("sends the original when the browser cannot read the photo", async () => {
        vi.stubGlobal(
            "createImageBitmap",
            vi.fn(async () => {
                throw new Error("unsupported format");
            })
        );

        expect(await shrinkImage(photo)).toBe(photo);
    });

    it("sends the original when the browser cannot encode the canvas", async () => {
        stubDrawing(4000, 3000, null);

        expect(await shrinkImage(photo)).toBe(photo);
    });

    it("sends the original without createImageBitmap", async () => {
        vi.stubGlobal("createImageBitmap", undefined);

        expect(await shrinkImage(photo)).toBe(photo);
    });
});
