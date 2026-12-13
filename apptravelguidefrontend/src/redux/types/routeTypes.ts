//routeTypes.ts

// AppTravelGuideShared.Contracts.Models-ის მარშრუტების სიის მოდელები (camelCase JSON)

export interface StartPointModel {
    fromPointId: number;
    name: string;
}

// გზის დროის ინტერვალი წუთებში; ბოლოს ზედა ზღვარი არ აქვს
export interface RoadTimeIntervalModel {
    minRoadTimeMinutes: number;
    maxRoadTimeMinutes: number | null;
}

// სიის ერთი ჩანაწერი: ადგილის ერთი ლოკაცია (ვიზიტი ლოკაციაზე ფიქსირდება)
export interface RecommendedPlaceModel {
    placeId: number;
    locationId: number;
    caption: string;
    locationNumber: number;
    locationsCount: number;
    regionName: string | null;
    municipalityName: string | null;
    siteUrl: string | null;
    latitude: number;
    longitude: number;
    roadTimeMinutes: number | null;
    roadDistanceKm: number | null;
    visitsCount: number;
    directionsUrl: string;
}

export interface RecommendedPlacesPageModel {
    items: RecommendedPlaceModel[];
    hasMore: boolean;
}

export interface RecommendedPlacesRequest {
    fromPointId: number;
    minRoadTimeMinutes: number;
    maxVisitsCount: number;
    skip: number;
    take: number;
}
