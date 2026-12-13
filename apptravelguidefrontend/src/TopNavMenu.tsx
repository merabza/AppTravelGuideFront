//TopNavMenu.tsx

import { Route, Routes } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Navbar, Button } from "react-bootstrap";

import { useAppDispatch } from "./appcarcass/redux/hooks";
import { toggleactive } from "./appcarcass/redux/slices/navMenuSlice";
import RightsTopNavMenu from "./appcarcass/rights/RightsTopNavMenu";
import ProfileTopNavMenu from "./appcarcass/user/ProfileTopNavMenu";
import { FC } from "react";

// ზედა ზოლი: მენიუს ღილაკი და გვერდის საკუთარი ხელსაწყოები (appcarcass-ის Layout მას ფიქსირებული გზით იძახებს)
const TopNavMenu: FC = () => {
    const dispatch = useAppDispatch();

    return (
        <Navbar bg="light" expand="lg">
            <Button
                className="btn-space"
                variant="sidebar"
                onClick={() => dispatch(toggleactive())}
            >
                <FontAwesomeIcon icon="align-left" />
                <span> მენიუ</span>
            </Button>
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse id="basic-navbar-nav">
                <Routes>
                    {/* Home */}
                    <Route path="/" element={<div />} />
                    {/* Carcass */}
                    <Route
                        path="/Rights/:rView/:dtTable/:key"
                        element={<RightsTopNavMenu />}
                    />
                    <Route
                        path="/Rights/:rView/:dtTable"
                        element={<RightsTopNavMenu />}
                    />
                    <Route
                        path="/Rights/:rView"
                        element={<RightsTopNavMenu />}
                    />
                    <Route path="/Rights" element={<RightsTopNavMenu />} />
                    <Route path="/profile" element={<ProfileTopNavMenu />} />
                    {/* Project: TravelGuide-ის გვერდების ხელსაწყოები მე-3 ეტაპზე ემატება (TravelGuide#2) */}
                </Routes>
            </Navbar.Collapse>
        </Navbar>
    );
};

export default TopNavMenu;
