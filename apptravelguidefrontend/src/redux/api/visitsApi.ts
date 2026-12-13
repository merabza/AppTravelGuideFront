//visitsApi.ts

import { createApi } from "@reduxjs/toolkit/query/react";

import { jwtBaseQuery } from "../../appcarcass/redux/api/jwtBaseQuery";
import {
    clearAlert,
    EAlertKind,
    setAlertApiLoadError,
    setAlertApiMutationError,
} from "../../appcarcass/redux/slices/alertSlice";
import { buildErrorMessage, type Err } from "../../appcarcass/redux/types/errorTypes";
import type {
    AddVisitImageRequest,
    CreateVisitRequestModel,
    LocationVisitModel,
    MotorcycleListItemModel,
    VisitImageKey,
    VisitImageModel,
} from "../types/visitTypes";

type QueryLifecycle = { dispatch: (action: unknown) => unknown; queryFulfilled: Promise<unknown> };

async function showLoadError(_: unknown, { dispatch, queryFulfilled }: QueryLifecycle) {
    try {
        await queryFulfilled;
    } catch (error) {
        dispatch(setAlertApiLoadError(buildErrorMessage(error)));
    }
}

// ცვლილების შეცდომა ფორმის შეტყობინებაში ჩანს (EAlertKind.ApiMutation); ახალი მცდელობა ძველ შეცდომას შლის
function showMutationError(errorCode: string, errorMessage: string) {
    return async (_: unknown, { dispatch, queryFulfilled }: QueryLifecycle) => {
        try {
            dispatch(clearAlert(EAlertKind.ApiMutation));
            await queryFulfilled;
        } catch (error) {
            dispatch(setAlertApiMutationError(buildErrorMessage(error, { errorCode, errorMessage } as Err)));
        }
    };
}

// ვიზიტის დაფიქსირება: მოტოციკლები, ლოკაციის ვიზიტები, ახალი ვიზიტი, მისი სურათების ატვირთვა და ჩვენება
export const visitsApi = createApi({
    reducerPath: "visitsApi",
    baseQuery: jwtBaseQuery,
    tagTypes: ["LocationVisits"],
    endpoints: (builder) => ({
        // GET /api/v1/motorcycles
        getMotorcycles: builder.query<MotorcycleListItemModel[], void>({
            query() {
                return { url: "/motorcycles" };
            },
            onQueryStarted: showLoadError,
        }),
        // GET /api/v1/visits/bylocation/{locationId}
        getLocationVisits: builder.query<LocationVisitModel[], number>({
            query(locationId) {
                return { url: `/visits/bylocation/${locationId}` };
            },
            keepUnusedDataFor: 0,
            providesTags: (_result, _error, locationId) => [{ type: "LocationVisits", id: locationId }],
            onQueryStarted: showLoadError,
        }),
        // POST /api/v1/visits — ახალი ვიზიტის იდენტიფიკატორი
        createVisit: builder.mutation<number, CreateVisitRequestModel>({
            query(visit) {
                return { url: "/visits", method: "POST", body: visit };
            },
            invalidatesTags: (_result, _error, visit) => [{ type: "LocationVisits", id: visit.locationId }],
            onQueryStarted: showMutationError("createVisitFailed", "ვიზიტის შენახვა ვერ მოხერხდა"),
        }),
        // POST /api/v1/visits/{visitId}/images — ფორმით (multipart/form-data, ველი file); სახელს სერვერი თვითონ ქმნის
        addVisitImage: builder.mutation<VisitImageModel, AddVisitImageRequest>({
            query({ visitId, image, fileName }) {
                const form = new FormData();
                form.append("file", image, fileName);
                return { url: `/visits/${visitId}/images`, method: "POST", body: form };
            },
            invalidatesTags: (_result, _error, request) => [{ type: "LocationVisits", id: request.locationId }],
            onQueryStarted: showMutationError("addVisitImageFailed", "ფოტოს ატვირთვა ვერ მოხერხდა"),
        }),
        // GET /api/v1/visits/{visitId}/images/{visitImageId} — ფაილი Blob-ად: Bearer ტოკენით დაცულ მისამართს <img>
        // პირდაპირ ვერ ჩატვირთავს, ამიტომ სურათი ტოკენით მოდის და გვერდზე object URL-ით ჩანს
        getVisitImage: builder.query<Blob, VisitImageKey>({
            query({ visitId, visitImageId }) {
                return {
                    url: `/visits/${visitId}/images/${visitImageId}`,
                    responseHandler: (response: Response) => response.blob(),
                };
            },
            keepUnusedDataFor: 300,
        }),
    }),
});

export const {
    useGetMotorcyclesQuery,
    useGetLocationVisitsQuery,
    useCreateVisitMutation,
    useAddVisitImageMutation,
    useGetVisitImageQuery,
} = visitsApi;
