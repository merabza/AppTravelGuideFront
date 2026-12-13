//RecommendedPlacesBlock.tsx

import type { FC } from "react";
import { Button, Spinner } from "react-bootstrap";
import { useGetRecommendedPlacesQuery } from "../redux/api/routesApi";
import type { RecommendedPlacesRequest } from "../redux/types/routeTypes";
import RecommendedPlaceCard from "./RecommendedPlaceCard";

interface RecommendedPlacesBlockProps {
    request: RecommendedPlacesRequest;
    // მხოლოდ ბოლო პორციას აქვს „მეტის ჩატვირთვა“
    isLast: boolean;
    onMore: () => void;
}

// სიის ერთი პორცია (skip/take): თითო პორცია თავის მოთხოვნას აგზავნის, წინა პორციები კი ადგილზე რჩება
const RecommendedPlacesBlock: FC<RecommendedPlacesBlockProps> = ({ request, isLast, onMore }) => {
    const { data, isFetching, isError } = useGetRecommendedPlacesQuery(request);

    if (isFetching && !data)
        return (
            <div className="text-center my-3">
                <Spinner animation="border" size="sm" role="status" aria-label="იტვირთება" />
            </div>
        );

    if (isError || !data) return null;

    if (request.skip === 0 && data.items.length === 0)
        return <p className="text-muted my-3">ამ ინტერვალში შესაფერისი ადგილი არ არის.</p>;

    return (
        <>
            {data.items.map((place) => (
                <RecommendedPlaceCard key={`${place.placeId}-${place.locationId}`} place={place} />
            ))}
            {isLast && data.hasMore && (
                <div className="d-grid my-3">
                    <Button variant="outline-secondary" onClick={onMore}>
                        მეტის ჩატვირთვა
                    </Button>
                </div>
            )}
        </>
    );
};

export default RecommendedPlacesBlock;
