//visitTypes.ts

// AppTravelGuideShared.Contracts.Models-ის ვიზიტების მოდელები (camelCase JSON)

export interface MotorcycleListItemModel {
    motorcycleId: number;
    motorcycleKey: string;
    description: string | null;
}

export interface VisitImageModel {
    visitImageId: number;
    fileName: string;
}

export interface LocationVisitModel {
    visitId: number;
    // ISO თარიღი, დღის სიზუსტით (2026-03-05T00:00:00)
    visitDate: string;
    motorcycleKey: string;
    comment: string | null;
    images: VisitImageModel[];
}

export interface CreateVisitRequestModel {
    locationId: number;
    motorcycleId: number;
    // yyyy-MM-dd
    visitDate: string;
    comment: string | null;
}

// locationId მხოლოდ ლოკაციის ვიზიტების ქეშის გასაახლებლადაა, სერვერზე არ მიდის
export interface AddVisitImageRequest {
    visitId: number;
    locationId: number;
    image: Blob;
    fileName: string;
}

export interface VisitImageKey {
    visitId: number;
    visitImageId: number;
}
