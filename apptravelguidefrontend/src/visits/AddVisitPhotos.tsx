//AddVisitPhotos.tsx

import { useState, type ChangeEvent, type FC } from "react";
import { Form } from "react-bootstrap";
import { useAddVisitImageMutation } from "../redux/api/visitsApi";
import { uploadPhotos } from "./uploadPhotos";

interface AddVisitPhotosProps {
    visitId: number;
    locationId: number;
}

// არსებულ ვიზიტს ფოტოების დამატება (მოგვიანებით ან ვიზიტის ფორმაში ვერ ატვირთულის ხელახლა); ფოტოები არჩევისთანავე
// მცირდება და იტვირთება, სია კი ახალი ფოტოებით თვითონ განახლდება
const AddVisitPhotos: FC<AddVisitPhotosProps> = ({ visitId, locationId }) => {
    const [addVisitImage] = useAddVisitImageMutation();
    const [progress, setProgress] = useState<string | null>(null);
    const [failed, setFailed] = useState<string[]>([]);

    async function upload(event: ChangeEvent<HTMLInputElement>) {
        const photos = Array.from(event.target.files ?? []);
        event.target.value = "";
        if (photos.length === 0) return;
        setFailed([]);
        const notUploaded = await uploadPhotos(
            photos,
            (image, fileName) => addVisitImage({ visitId, locationId, image, fileName }).unwrap(),
            (done, total) => setProgress(done < total ? `ფოტოები: ${done}/${total}` : null)
        );
        setFailed(notUploaded);
    }

    return (
        <div className="add-visit-photos mt-2">
            <Form.Label className="btn btn-sm btn-outline-primary mb-0">
                ფოტოს დამატება
                <Form.Control
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    aria-label="ფოტოს დამატება"
                    disabled={progress !== null}
                    onChange={upload}
                />
            </Form.Label>
            {progress && <span className="small ms-2">{progress}</span>}
            {failed.length > 0 && <div className="small text-danger mt-1">ვერ აიტვირთა: {failed.join(", ")}</div>}
        </div>
    );
};

export default AddVisitPhotos;
