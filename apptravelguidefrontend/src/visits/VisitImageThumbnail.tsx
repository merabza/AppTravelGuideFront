//VisitImageThumbnail.tsx

import { useEffect, useState, type FC } from "react";
import { Spinner } from "react-bootstrap";
import { useGetVisitImageQuery } from "../redux/api/visitsApi";
import type { VisitImageModel } from "../redux/types/visitTypes";

interface VisitImageThumbnailProps {
    visitId: number;
    image: VisitImageModel;
    onOpen: (url: string, fileName: string) => void;
}

// ვიზიტის ფოტოს ესკიზი. ფაილი ტოკენით მოდის (Blob) და object URL-ით ჩანს; URL ეფექტში იქმნება და იშლება
const VisitImageThumbnail: FC<VisitImageThumbnailProps> = ({ visitId, image, onOpen }) => {
    const { data, isLoading, isError } = useGetVisitImageQuery({ visitId, visitImageId: image.visitImageId });
    const [url, setUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!data) return;
        const objectUrl = URL.createObjectURL(data);
        // object URL ეფექტის რესურსია (აქ იქმნება, cleanup-ში იშლება), ამიტომ state-ში ეფექტიდან იწერება
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [data]);

    if (isError) return <span className="visit-image-missing small text-danger">ფოტო ვერ ჩაიტვირთა</span>;

    if (isLoading || !url) return <Spinner animation="border" size="sm" role="status" aria-label="იტვირთება" />;

    return (
        <button type="button" className="visit-image-thumb" onClick={() => onOpen(url, image.fileName)}>
            <img src={url} alt={image.fileName} />
        </button>
    );
};

export default VisitImageThumbnail;
