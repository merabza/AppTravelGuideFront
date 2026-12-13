//RecommendedPlaceCard.tsx

import type { FC } from "react";
import { Button, Card } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import type { RecommendedPlaceModel } from "../redux/types/routeTypes";
import type { VisitNavigationState } from "../visits/visitNavigation";
import { formatDistance, formatRoadTime, safeExternalUrl } from "./routeFormatters";

interface RecommendedPlaceCardProps {
    place: RecommendedPlaceModel;
}

// სიის ერთი ლოკაცია: სახელი, რეგიონი, გზის დრო და მანძილი, ვიზიტების რაოდენობა და ბმულები. ვიზიტის ფორმასა და
// ვიზიტების გვერდს navigate-ის state-ით გადაეცემა ადგილის სახელი და სიის მისამართი ფილტრით (visitNavigation.ts)
const RecommendedPlaceCard: FC<RecommendedPlaceCardProps> = ({ place }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const siteUrl = safeExternalUrl(place.siteUrl);
    const directionsUrl = safeExternalUrl(place.directionsUrl);
    const area = [place.regionName, place.municipalityName].filter((part) => !!part).join(", ");
    const state: VisitNavigationState = { caption: place.caption, routesUrl: location.pathname + location.search };
    const navigationState = { state };

    return (
        <Card className="mb-2 recommended-place">
            <Card.Body>
                <Card.Title as="h6">
                    {place.caption}
                    {place.locationsCount > 1 && (
                        <small className="text-muted">
                            {" "}
                            · ლოკაცია {place.locationNumber}/{place.locationsCount}
                        </small>
                    )}
                </Card.Title>
                {area && <Card.Subtitle className="mb-2 text-muted">{area}</Card.Subtitle>}
                <div className="small mb-2">
                    {place.roadTimeMinutes !== null && place.roadDistanceKm !== null
                        ? `${formatRoadTime(place.roadTimeMinutes)}, ${formatDistance(place.roadDistanceKm)}`
                        : "მარშრუტი დათვლილი არ არის"}
                    {` · ვიზიტები: ${place.visitsCount}`}
                </div>
                <div className="d-flex flex-wrap gap-2">
                    {siteUrl && (
                        <Button href={siteUrl} target="_blank" rel="noopener noreferrer" size="sm" variant="outline-secondary">
                            საიტზე
                        </Button>
                    )}
                    {directionsUrl && (
                        <Button href={directionsUrl} target="_blank" rel="noopener noreferrer" size="sm" variant="outline-primary">
                            მარშრუტი
                        </Button>
                    )}
                    <Button size="sm" variant="success" onClick={() => navigate(`/visitNew/${place.locationId}`, navigationState)}>
                        ვიზიტი
                    </Button>
                    {place.visitsCount > 0 && (
                        <Button
                            size="sm"
                            variant="outline-success"
                            onClick={() => navigate(`/locationVisits/${place.locationId}`, navigationState)}
                        >
                            ვიზიტები ({place.visitsCount})
                        </Button>
                    )}
                </div>
            </Card.Body>
        </Card>
    );
};

export default RecommendedPlaceCard;
