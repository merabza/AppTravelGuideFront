//RecommendedPlacesList.tsx

import { useState, type FC } from "react";
import RecommendedPlacesBlock from "./RecommendedPlacesBlock";

// ერთ ჯერზე ამდენი ადგილი (სერვერის ზღვარი 50-ია)
export const recommendedPlacesPageSize = 20;

interface RecommendedPlacesListProps {
    fromPointId: number;
    minRoadTimeMinutes: number;
    maxVisitsCount: number;
}

// სია პორციებად: „მეტის ჩატვირთვა“ ახალ პორციას ამატებს. ფილტრის შეცვლისას მშობელი ამ კომპონენტს key-ით
// თავიდან ქმნის, ამიტომ სია ისევ პირველი პორციიდან იწყება
const RecommendedPlacesList: FC<RecommendedPlacesListProps> = ({ fromPointId, minRoadTimeMinutes, maxVisitsCount }) => {
    const [pagesCount, setPagesCount] = useState(1);

    return (
        <div className="recommended-places">
            {Array.from({ length: pagesCount }, (_, page) => (
                <RecommendedPlacesBlock
                    key={page}
                    request={{
                        fromPointId,
                        minRoadTimeMinutes,
                        maxVisitsCount,
                        skip: page * recommendedPlacesPageSize,
                        take: recommendedPlacesPageSize,
                    }}
                    isLast={page === pagesCount - 1}
                    onMore={() => setPagesCount((count) => count + 1)}
                />
            ))}
        </div>
    );
};

export default RecommendedPlacesList;
