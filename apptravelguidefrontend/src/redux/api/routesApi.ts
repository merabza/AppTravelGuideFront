//routesApi.ts

import { createApi } from "@reduxjs/toolkit/query/react";

import { jwtBaseQuery } from "../../appcarcass/redux/api/jwtBaseQuery";
import { setAlertApiLoadError } from "../../appcarcass/redux/slices/alertSlice";
import { buildErrorMessage } from "../../appcarcass/redux/types/errorTypes";
import type {
    RecommendedPlacesPageModel,
    RecommendedPlacesRequest,
    RoadTimeIntervalModel,
    StartPointModel,
} from "../types/routeTypes";

// ჩატვირთვის შეცდომა გვერდის საერთო შეტყობინებაში ჩანს (EAlertKind.ApiLoad)
async function showLoadError(
    _: unknown,
    { dispatch, queryFulfilled }: { dispatch: (action: unknown) => unknown; queryFulfilled: Promise<unknown> }
) {
    try {
        await queryFulfilled;
    } catch (error) {
        dispatch(setAlertApiLoadError(buildErrorMessage(error)));
    }
}

// მარშრუტების სია: საწყისი წერტილები, გზის დროის ინტერვალები და ინტერვალში მოხვედრილი ადგილები
export const routesApi = createApi({
    reducerPath: "routesApi",
    baseQuery: jwtBaseQuery,
    endpoints: (builder) => ({
        // GET /api/v1/startpoints
        getStartPoints: builder.query<StartPointModel[], void>({
            query() {
                return { url: "/startpoints" };
            },
            onQueryStarted: showLoadError,
        }),
        // GET /api/v1/roadtimeintervals
        getRoadTimeIntervals: builder.query<RoadTimeIntervalModel[], void>({
            query() {
                return { url: "/roadtimeintervals" };
            },
            onQueryStarted: showLoadError,
        }),
        // GET /api/v1/recommendedplaces — ერთი პორცია. ვიზიტების რაოდენობა ვიზიტის შემდეგ იცვლება, ამიტომ გვერდზე
        // დაბრუნებისას სია თავიდან მოდის (keepUnusedDataFor: 0)
        getRecommendedPlaces: builder.query<RecommendedPlacesPageModel, RecommendedPlacesRequest>({
            query(request) {
                return { url: "/recommendedplaces", params: { ...request } };
            },
            keepUnusedDataFor: 0,
            onQueryStarted: showLoadError,
        }),
    }),
});

export const { useGetStartPointsQuery, useGetRoadTimeIntervalsQuery, useGetRecommendedPlacesQuery } = routesApi;
