//store.ts

import { configureStore } from "@reduxjs/toolkit";

//Slices carcass
import alertReducer from "../appcarcass/redux/slices/alertSlice";
import appParametersReducer from "../appcarcass/redux/slices/appParametersSlice";
import dataTypesReducer from "../appcarcass/redux/slices/dataTypesSlice";
import masterDataReducer from "../appcarcass/redux/slices/masterdataSlice";
import navMenuReducer from "../appcarcass/redux/slices/navMenuSlice";
import rightsReducer from "../appcarcass/redux/slices/rightsSlice";
import userReducer from "../appcarcass/redux/slices/userSlice";
//Middlewares
import { rtkQueryErrorLogger } from "../appcarcass/redux/rtkQueryErrorLogger";

//Apis - carcass
import { authenticationApi } from "../appcarcass/redux/api/authenticationApi";
import { dataTypesApi } from "../appcarcass/redux/api/dataTypesApi";
import { masterdataApi } from "../appcarcass/redux/api/masterdataApi";
import { rightsApi } from "../appcarcass/redux/api/rightsApi";
import { userRightsApi } from "../appcarcass/redux/api/userRightsApi";

//Apis - project (reducer-შიც და middleware-შიც; src/testUtils/testStore.ts-შიც)
import { routesApi } from "./api/routesApi";
import { visitsApi } from "./api/visitsApi";

export const store = configureStore({
    reducer: {
        //reducers - carcass
        [authenticationApi.reducerPath]: authenticationApi.reducer,
        [dataTypesApi.reducerPath]: dataTypesApi.reducer,
        [masterdataApi.reducerPath]: masterdataApi.reducer,
        [rightsApi.reducerPath]: rightsApi.reducer,
        [userRightsApi.reducerPath]: userRightsApi.reducer,
        //reducers - project
        [routesApi.reducerPath]: routesApi.reducer,
        [visitsApi.reducerPath]: visitsApi.reducer,
        //states - carcass
        alertState: alertReducer,
        appParametersState: appParametersReducer,
        dataTypesState: dataTypesReducer,
        masterDataState: masterDataReducer,
        navMenuState: navMenuReducer,
        rightsState: rightsReducer,
        userState: userReducer,
    },
    devTools: process.env.NODE_ENV === "development",
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({ serializableCheck: false }).concat([
            rtkQueryErrorLogger,
            //middlewares - carcass
            authenticationApi.middleware,
            dataTypesApi.middleware,
            masterdataApi.middleware,
            rightsApi.middleware,
            userRightsApi.middleware,
            //middlewares - project
            routesApi.middleware,
            visitsApi.middleware,
        ]),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
