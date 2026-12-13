//shrinkImage.ts

// ატვირთვამდე ფოტო მცირდება: გრძელი გვერდი maxSide პიქსელამდე, JPEG ხარისხით quality (ტელეფონის 3-8 MB-იანი ფოტო
// ~300 KB-ად იქცევა, როგორც CLI-ის საქაღალდის არსებული ფოტოები). EXIF-ის მიმართულება გათვალისწინებულია, მეტამონაცემები
// (მათ შორის GPS) კი ახალ ფაილში აღარ გადადის. თუ ბრაუზერი ფოტოს ვერ კითხულობს ან ვერ ხატავს, ორიგინალი იგზავნება
export async function shrinkImage(file: File, maxSide = 1600, quality = 0.85): Promise<Blob> {
    try {
        if (typeof createImageBitmap !== "function") return file;
        const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
        try {
            const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(bitmap.width * scale));
            canvas.height = Math.max(1, Math.round(bitmap.height * scale));
            const context = canvas.getContext("2d");
            if (!context) return file;
            context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
            return blob ?? file;
        } finally {
            bitmap.close();
        }
    } catch {
        return file;
    }
}
