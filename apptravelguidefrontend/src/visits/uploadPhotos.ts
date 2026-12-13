//uploadPhotos.ts

import { shrinkImage } from "./shrinkImage";

// ფოტოები სათითაოდ მცირდება და იტვირთება (ტელეფონის ინტერნეტს ერთდროულად რამდენიმე დიდი მოთხოვნა არ სჭირდება).
// ერთი ფოტოს შეცდომა დანარჩენებს არ აჩერებს; ბრუნდება ვერ ატვირთული ფოტოების სახელები
export async function uploadPhotos(
    photos: File[],
    upload: (image: Blob, fileName: string) => Promise<unknown>,
    onProgress: (done: number, total: number) => void
): Promise<string[]> {
    const failed: string[] = [];
    for (let index = 0; index < photos.length; index++) {
        onProgress(index, photos.length);
        const photo = photos[index];
        try {
            await upload(await shrinkImage(photo), photo.name);
        } catch {
            failed.push(photo.name);
        }
    }
    onProgress(photos.length, photos.length);
    return failed;
}
