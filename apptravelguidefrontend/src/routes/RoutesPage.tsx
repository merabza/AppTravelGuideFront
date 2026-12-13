//RoutesPage.tsx

import type { ChangeEvent, FC } from "react";
import { Col, Form, Row } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import AlertMessages from "../appcarcass/common/AlertMessages";
import WaitPage from "../appcarcass/common/WaitPage";
import { useAlert } from "../appcarcass/hooks/useAlert";
import { useAppSelector } from "../appcarcass/redux/hooks";
import { EAlertKind } from "../appcarcass/redux/slices/alertSlice";
import { useGetRoadTimeIntervalsQuery, useGetStartPointsQuery } from "../redux/api/routesApi";
import RecommendedPlacesList from "./RecommendedPlacesList";
import { formatInterval } from "./routeFormatters";

// მენიუს პუნქტი, რომელიც ამ გვერდს ხსნის (200_carcass_menu_roles_rights.sql: MenKey = "Routes", MenLinkKey = "routes");
// ვიზიტის ფორმა და ვიზიტების გვერდი იმავე უფლებით იხსნება
export const routesMenuKey = "Routes";

// ფილტრი მისამართშია (?fromPoint=&interval=&maxVisits=), რომ ვიზიტის ფორმიდან დაბრუნებისას იგივე სია გამოჩნდეს
function readNumber(searchParams: URLSearchParams, name: string): number | undefined {
    const value = searchParams.get(name);
    if (value === null || value.trim() === "") return undefined;
    const parsed = Number(value);
    return Number.isInteger(parsed) ? parsed : undefined;
}

// მარშრუტების სია: საწყისი წერტილიდან არჩეულ გზის დროის ინტერვალში მოხვედრილი ადგილები, ნაკლებად ნანახი პირველ რიგში
const RoutesPage: FC = () => {
    const { isMenuLoading, flatMenu } = useAppSelector((state) => state.navMenuState);
    const isValidPage = !!flatMenu?.find((f) => f.menKey === routesMenuKey);
    const [searchParams, setSearchParams] = useSearchParams();

    const { data: startPoints, isLoading: startPointsLoading } = useGetStartPointsQuery(undefined, {
        skip: !isValidPage,
    });
    const { data: intervals, isLoading: intervalsLoading } = useGetRoadTimeIntervalsQuery(undefined, {
        skip: !isValidPage,
    });

    const [ApiLoadHaveErrors] = useAlert(EAlertKind.ApiLoad);

    if (ApiLoadHaveErrors)
        return (
            <div>
                <h5>ჩატვირთვის პრობლემა</h5>
                <AlertMessages alertKind={EAlertKind.ApiLoad} />
            </div>
        );

    if (isMenuLoading || startPointsLoading || intervalsLoading) return <WaitPage />;

    if (!flatMenu || !isValidPage || !startPoints || !intervals) return <div></div>;

    if (startPoints.length === 0)
        return (
            <div className="routes-page">
                <h4>მარშრუტები</h4>
                <p>მდებარეობიანი საწყისი წერტილი ჯერ არ არის: CLI-ში FromPoints-ს მდებარეობა დაუმატე.</p>
            </div>
        );

    // მისამართის მნიშვნელობა მხოლოდ მაშინ გამოიყენება, თუ სიაშია; თორემ პირველი
    const requestedFromPointId = readNumber(searchParams, "fromPoint");
    const fromPointId =
        startPoints.find((s) => s.fromPointId === requestedFromPointId)?.fromPointId ?? startPoints[0].fromPointId;
    const requestedInterval = readNumber(searchParams, "interval");
    const minRoadTimeMinutes =
        intervals.find((i) => i.minRoadTimeMinutes === requestedInterval)?.minRoadTimeMinutes ??
        intervals[0]?.minRoadTimeMinutes ??
        0;
    const maxVisitsCount = Math.max(0, readNumber(searchParams, "maxVisits") ?? 0);

    function setFilter(name: string, value: string) {
        const next = new URLSearchParams(searchParams);
        next.set(name, value);
        setSearchParams(next, { replace: true });
    }

    return (
        <div className="routes-page">
            <h4>მარშრუტები</h4>
            <Form className="mb-3">
                <Row className="g-2">
                    <Col xs={12} md={5}>
                        <Form.Group controlId="routesFromPoint">
                            <Form.Label>საწყისი წერტილი</Form.Label>
                            <Form.Select
                                value={fromPointId}
                                onChange={(e: ChangeEvent<HTMLSelectElement>) => setFilter("fromPoint", e.target.value)}
                            >
                                {startPoints.map((s) => (
                                    <option key={s.fromPointId} value={s.fromPointId}>
                                        {s.name}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col xs={7} md={4}>
                        <Form.Group controlId="routesInterval">
                            <Form.Label>გზის დრო</Form.Label>
                            <Form.Select
                                value={minRoadTimeMinutes}
                                onChange={(e: ChangeEvent<HTMLSelectElement>) => setFilter("interval", e.target.value)}
                            >
                                {intervals.map((i) => (
                                    <option key={i.minRoadTimeMinutes} value={i.minRoadTimeMinutes}>
                                        {formatInterval(i)}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col xs={5} md={3}>
                        <Form.Group controlId="routesMaxVisits">
                            <Form.Label>ვიზიტები მაქს.</Form.Label>
                            <Form.Control
                                type="number"
                                min={0}
                                inputMode="numeric"
                                value={maxVisitsCount}
                                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                    setFilter("maxVisits", String(Math.max(0, Math.trunc(Number(e.target.value) || 0))))
                                }
                            />
                        </Form.Group>
                    </Col>
                </Row>
            </Form>
            <RecommendedPlacesList
                key={`${fromPointId}-${minRoadTimeMinutes}-${maxVisitsCount}`}
                fromPointId={fromPointId}
                minRoadTimeMinutes={minRoadTimeMinutes}
                maxVisitsCount={maxVisitsCount}
            />
        </div>
    );
};

export default RoutesPage;
