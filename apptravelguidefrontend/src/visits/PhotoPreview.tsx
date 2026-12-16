//PhotoPreview.tsx

import { useEffect, useState, type FC } from "react";
import { Button } from "react-bootstrap";

interface PhotoPreviewProps {
    photo: File;
    onRemove: () => void;
}

// არჩეული (ჯერ ატვირთვამდე) ფოტოს ესკიზი. object URL ეფექტში იქმნება და იშლება, რომ StrictMode-ის ორმაგ ეფექტსაც გაუძლოს
const PhotoPreview: FC<PhotoPreviewProps> = ({ photo, onRemove }) => {
    const [url, setUrl] = useState<string | null>(null);

    useEffect(() => {
        const objectUrl = URL.createObjectURL(photo);
        // object URL ეფექტის რესურსია (აქ იქმნება, cleanup-ში იშლება), ამიტომ state-ში ეფექტიდან იწერება
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [photo]);

    return (
        <div className="photo-preview">
            {url && <img src={url} alt={photo.name} />}
            <Button size="sm" variant="light" aria-label={`${photo.name} — ამოღება`} onClick={onRemove}>
                ×
            </Button>
        </div>
    );
};

export default PhotoPreview;
