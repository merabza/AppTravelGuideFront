//LocationVisits.tsx

import { useState, type FC } from "react";
import { Button, Card, Modal } from "react-bootstrap";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import AlertMessages from "../appcarcass/common/AlertMessages";
import WaitPage from "../appcarcass/common/WaitPage";
import { useAlert } from "../appcarcass/hooks/useAlert";
import { useAppSelector } from "../appcarcass/redux/hooks";
import { EAlertKind } from "../appcarcass/redux/slices/alertSlice";
import { useGetLocationVisitsQuery } from "../redux/api/visitsApi";
import { routesMenuKey } from "../routes/RoutesPage";
import AddVisitPhotos from "./AddVisitPhotos";
import VisitImageThumbnail from "./VisitImageThumbnail";
import { formatVisitDate } from "./visitFormatters";
import { readVisitNavigationState } from "./visitNavigation";

// ლოკაციის ვიზიტები ფოტოებით, ახლიდან ძველისკენ; ფოტოზე დაჭერა მას დიდად აჩვენებს
const LocationVisits: FC = () => {
    const { locationId: locationIdParam } = useParams();
    const locationId = Number(locationIdParam);
    const navigate = useNavigate();
    const navigationState = readVisitNavigationState(useLocation().state);
    const caption = navigationState.caption;

    const { isMenuLoading, flatMenu } = useAppSelector((state) => state.navMenuState);
    const isValidPage =
        !!flatMenu?.find((f) => f.menKey === routesMenuKey) && Number.isInteger(locationId) && locationId > 0;

    const { data: visits, isLoading } = useGetLocationVisitsQuery(locationId, { skip: !isValidPage });
    const [openedImage, setOpenedImage] = useState<{ url: string; fileName: string } | null>(null);

    const [ApiLoadHaveErrors] = useAlert(EAlertKind.ApiLoad);

    if (ApiLoadHaveErrors)
        return (
            <div>
                <h5>ჩატვირთვის პრობლემა</h5>
                <AlertMessages alertKind={EAlertKind.ApiLoad} />
            </div>
        );

    if (isMenuLoading || isLoading) return <WaitPage />;

    if (!flatMenu || !isValidPage || !visits) return <div></div>;

    return (
        <div className="location-visits">
            <h4>ვიზიტები{caption ? `: ${caption}` : ""}</h4>
            <div className="d-flex gap-2 mb-3">
                <Button variant="success" onClick={() => navigate(`/visitNew/${locationId}`, { state: navigationState })}>
                    ახალი ვიზიტი
                </Button>
                <Button variant="outline-secondary" onClick={() => navigate(navigationState.routesUrl ?? "/routes")}>
                    მარშრუტები
                </Button>
            </div>
            <AlertMessages alertKind={EAlertKind.ApiMutation} />
            {visits.length === 0 && <p className="text-muted">ამ ლოკაციაზე ვიზიტი ჯერ არ არის.</p>}
            {visits.map((visit) => (
                <Card key={visit.visitId} className="mb-2">
                    <Card.Body>
                        <Card.Title as="h6">
                            {formatVisitDate(visit.visitDate)} · {visit.motorcycleKey}
                        </Card.Title>
                        {visit.comment && <Card.Text className="visit-comment">{visit.comment}</Card.Text>}
                        {visit.images.length > 0 && (
                            <div className="visit-images d-flex flex-wrap gap-2">
                                {visit.images.map((image) => (
                                    <VisitImageThumbnail
                                        key={image.visitImageId}
                                        visitId={visit.visitId}
                                        image={image}
                                        onOpen={(url, fileName) => setOpenedImage({ url, fileName })}
                                    />
                                ))}
                            </div>
                        )}
                        <AddVisitPhotos visitId={visit.visitId} locationId={locationId} />
                    </Card.Body>
                </Card>
            ))}
            <Modal show={openedImage !== null} onHide={() => setOpenedImage(null)} size="xl" centered>
                <Modal.Header closeButton>
                    <Modal.Title as="h6">{openedImage?.fileName}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-center">
                    {openedImage && <img src={openedImage.url} alt={openedImage.fileName} className="img-fluid" />}
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default LocationVisits;
