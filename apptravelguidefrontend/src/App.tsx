//App.tsx

import "./App.css";

import {
    createBrowserRouter,
    createRoutesFromElements,
    Outlet,
    Route,
    RouterProvider,
} from "react-router-dom";
import { QueryParamProvider } from "use-query-params";
import { ReactRouter6Adapter } from "use-query-params/adapters/react-router-6";

import ChangeRequiredPasswordPage from "./appcarcass/common/ChangeRequiredPasswordPage";
import ConfirmEmailPage from "./appcarcass/common/ConfirmEmailPage";
import ForgotPasswordPage from "./appcarcass/common/ForgotPasswordPage";
import LoginPage from "./appcarcass/common/LoginPage";
import PrivateApp from "./appcarcass/common/PrivateApp";
import RegistrationPage from "./appcarcass/common/RegistrationPage";
import ResetPasswordPage from "./appcarcass/common/ResetPasswordPage";

import { library } from "@fortawesome/fontawesome-svg-core";
import {
    faCheckSquare,
    faCoffee,
    faCopy,
    faSync,
    faSave,
    faSignOutAlt,
    faHome,
    faAlignLeft,
    faBarcode,
    faArrowsAltH,
    faLongArrowAltDown,
    faSquare,
    faMicroscope,
    faFolder,
    faFolderOpen,
    faEdit,
    faTrash,
    faPlus,
    faPlusSquare,
    faMinusSquare,
    faWindowClose,
    faSignInAlt,
    faUserPlus,
    faUser,
    faUserMinus,
    faKey,
    faFileAlt,
    faMinus,
    faBezierCurve,
    faShapes,
    faArrowDown,
    faArrowUp,
    faChevronLeft,
    faFileExport,
    faFileWord,
    faFileExcel,
    faTimes,
    faCheck,
    faUsersCog,
    faStream,
    faCheckCircle,
    faRobot,
    faPaperclip,
    faAngleLeft,
    faAngleDoubleLeft,
    faAngleRight,
    faAngleDoubleRight,
    faSort,
    faSortUp,
    faSortDown,
    faRoute,
} from "@fortawesome/free-solid-svg-icons";
import Layout from "./appcarcass/common/Layout";
import Profile from "./appcarcass/user/Profile";
import FrmRights from "./appcarcass/rights/FrmRights";
import Home from "./pages/Home";
import RoutesPage from "./routes/RoutesPage";
import LocationVisits from "./visits/LocationVisits";
import VisitForm from "./visits/VisitForm";
import MdItemEdit from "./appcarcass/masterdata/MdItemEdit";
import PageNotFound from "./appcarcass/common/PageNotFound";
import { FC } from "react";
import MdList from "./appcarcass/masterdata/MdList";

// appcarcass-ის კომპონენტები ხატულებს სახელით იყენებენ, ამიტომ ისინი აქ ერთხელ რეგისტრირდება
library.add(
    faCheckSquare,
    faCoffee,
    faCopy,
    faSync,
    faSave,
    faSignOutAlt,
    faHome,
    faAlignLeft,
    faBarcode,
    faArrowsAltH,
    faLongArrowAltDown,
    faSquare,
    faMicroscope,
    faFolder,
    faFolderOpen,
    faEdit,
    faTrash,
    faPlus,
    faPlusSquare,
    faMinusSquare,
    faWindowClose,
    faSignInAlt,
    faUserPlus,
    faUser,
    faUserMinus,
    faKey,
    faFileAlt,
    faMinus,
    faBezierCurve,
    faShapes,
    faArrowDown,
    faArrowUp,
    faChevronLeft,
    faFileExport,
    faFileWord,
    faFileExcel,
    faTimes,
    faCheck,
    faUsersCog,
    faStream,
    faCheckCircle,
    faRobot,
    faPaperclip,
    faAngleLeft,
    faAngleDoubleLeft,
    faAngleRight,
    faAngleDoubleRight,
    faSort,
    faSortUp,
    faSortDown,
    // მარშრუტების მენიუს პუნქტის ხატულა (MenIconName = "route")
    faRoute
);

// მენიუში არმყოფი გვერდების სათაურები ბრაუზერის ჩანართისთვის (გასაღები მისამართის პირველი ნაწილია)
const pageTitles: Record<string, string> = {
    visitNew: "ახალი ვიზიტი",
    locationVisits: "ვიზიტები",
};

// მონაცემების როუტერი (createBrowserRouter), როგორც errata-სა და GanmartebaGe-ში: რედაქტორებს useBlocker დასჭირდებათ
const router = createBrowserRouter(
    createRoutesFromElements(
        <Route
            element={
                <QueryParamProvider adapter={ReactRouter6Adapter}>
                    <Outlet />
                </QueryParamProvider>
            }
        >
            <Route path="/" element={<PrivateApp />}>
                <Route path="/*" element={<Layout pageTitles={pageTitles} />}>
                    <Route index element={<Home />} />

                    <Route path="profile" element={<Profile />} />

                    <Route
                        path="Rights/:rView/:dtTable/:key"
                        element={<FrmRights />}
                    />
                    <Route
                        path="Rights/:rView/:dtTable"
                        element={<FrmRights />}
                    />
                    <Route
                        path="Rights/:rView"
                        element={<FrmRights />}
                    />
                    <Route path="Rights" element={<FrmRights />} />

                    <Route
                        path="mdList/:tableName/:recName"
                        element={<MdList />}
                    />
                    <Route
                        path="mdList/:tableName"
                        element={<MdList />}
                    />

                    <Route
                        path="mdItemEdit/:tableName/:mdIdValue"
                        element={<MdItemEdit />}
                    />
                    <Route
                        path="mdItemEdit/:tableName"
                        element={<MdItemEdit />}
                    />

                    {/* Project AppRoutes start */}

                    {/* TravelGuide (TravelGuide#2): მარშრუტების სია, ვიზიტის დაფიქსირება ფოტოებით, ლოკაციის ვიზიტები */}
                    <Route path="routes" element={<RoutesPage />} />
                    <Route path="visitNew/:locationId" element={<VisitForm />} />
                    <Route path="locationVisits/:locationId" element={<LocationVisits />} />

                    {/* Project AppRoutes finish */}

                    {/* მხოლოდ მაშინ, როცა სხვა მარშრუტი არ ემთხვევა */}
                    <Route path="*" element={<PageNotFound />} />
                </Route>
            </Route>
            <Route path="login" element={<LoginPage />} />
            <Route path="registration" element={<RegistrationPage />} />
            {/* BackendCarcass-ის შესვლის დამატებითი ნაბიჯები (ელფოსტის დადასტურება, პაროლის შეცვლა და აღდგენა):
                მათ გარეშე ასეთი შესვლა ისევ /login-ზე ბრუნდება */}
            <Route path="confirm-email" element={<ConfirmEmailPage />} />
            <Route path="change-required-password" element={<ChangeRequiredPasswordPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="reset-password" element={<ResetPasswordPage />} />
        </Route>,
    ),
);

const App: FC = () => {
    return <RouterProvider router={router} />;
};

export default App;
