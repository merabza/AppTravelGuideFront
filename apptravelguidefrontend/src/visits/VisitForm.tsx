//VisitForm.tsx

import { useState, type ChangeEvent, type FC, type FormEvent } from "react";
import { Alert, Button, Form, Spinner } from "react-bootstrap";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import AlertMessages from "../appcarcass/common/AlertMessages";
import WaitPage from "../appcarcass/common/WaitPage";
import { useAlert } from "../appcarcass/hooks/useAlert";
import { useAppSelector } from "../appcarcass/redux/hooks";
import { EAlertKind } from "../appcarcass/redux/slices/alertSlice";
import { useAddVisitImageMutation, useCreateVisitMutation, useGetMotorcyclesQuery } from "../redux/api/visitsApi";
import { routesMenuKey } from "../routes/RoutesPage";
import PhotoPreview from "./PhotoPreview";
import { uploadPhotos } from "./uploadPhotos";
import { todayIso } from "./visitFormatters";
import { goBackOr, readVisitNavigationState } from "./visitNavigation";

// Visits.Comment-ის სიგრძე (სერვერის CreateVisitCommandValidator.CommentMaxLength)
const commentMaxLength = 1000;

// ვიზიტის დაფიქსირება ლოკაციაზე: თარიღი, მოტოციკლი, კომენტარი და ფოტოები. ვიზიტი ჯერ ინახება, მერე ფოტოები
// სათითაოდ (შემცირებული) იტვირთება; ყველაფრის შემდეგ ლოკაციის ვიზიტების გვერდი იხსნება
const VisitForm: FC = () => {
    const { locationId: locationIdParam } = useParams();
    const locationId = Number(locationIdParam);
    const navigate = useNavigate();
    const navigationState = readVisitNavigationState(useLocation().state);
    const caption = navigationState.caption;

    const { isMenuLoading, flatMenu } = useAppSelector((state) => state.navMenuState);
    const isValidPage =
        !!flatMenu?.find((f) => f.menKey === routesMenuKey) && Number.isInteger(locationId) && locationId > 0;

    const { data: motorcycles, isLoading } = useGetMotorcyclesQuery(undefined, { skip: !isValidPage });
    const [createVisit] = useCreateVisitMutation();
    const [addVisitImage] = useAddVisitImageMutation();

    const [visitDate, setVisitDate] = useState(() => todayIso());
    const [selectedMotorcycleId, setSelectedMotorcycleId] = useState<number | undefined>(undefined);
    const [comment, setComment] = useState("");
    const [photos, setPhotos] = useState<File[]>([]);
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);
    const [progress, setProgress] = useState<string | null>(null);
    const [failedPhotos, setFailedPhotos] = useState<string[] | null>(null);

    const [ApiLoadHaveErrors] = useAlert(EAlertKind.ApiLoad);

    if (ApiLoadHaveErrors)
        return (
            <div>
                <h5>ჩატვირთვის პრობლემა</h5>
                <AlertMessages alertKind={EAlertKind.ApiLoad} />
            </div>
        );

    if (isMenuLoading || isLoading) return <WaitPage />;

    if (!flatMenu || !isValidPage || !motorcycles) return <div></div>;

    const motorcycleId = selectedMotorcycleId ?? motorcycles[0]?.motorcycleId;
    const dateError = !visitDate
        ? "თარიღი შევსებული უნდა იყოს"
        : visitDate > todayIso()
          ? "თარიღი მომავალში არ შეიძლება იყოს"
          : null;
    const motorcycleError = motorcycleId === undefined ? "მოტოციკლი არჩეული უნდა იყოს" : null;
    const commentError =
        comment.trim().length > commentMaxLength
            ? `კომენტარი ${commentMaxLength} სიმბოლოზე გრძელი არ შეიძლება იყოს`
            : null;
    const visitsState = { replace: true, state: navigationState };

    function addPhotos(event: ChangeEvent<HTMLInputElement>) {
        const chosen = Array.from(event.target.files ?? []);
        setPhotos((current) => [...current, ...chosen]);
        // იგივე ფაილის ხელახლა არჩევაც შეიძლებოდეს
        event.target.value = "";
    }

    async function save(event: FormEvent) {
        event.preventDefault();
        setSubmitted(true);
        if (dateError || motorcycleError || commentError || motorcycleId === undefined) return;

        setSaving(true);
        try {
            const visitId = await createVisit({
                locationId,
                motorcycleId,
                visitDate,
                comment: comment.trim() || null,
            }).unwrap();

            const failed = await uploadPhotos(
                photos,
                (image, fileName) => addVisitImage({ visitId, locationId, image, fileName }).unwrap(),
                (done, total) => setProgress(total === 0 ? null : `ფოტოები: ${done}/${total}`)
            );
            if (failed.length === 0) {
                navigate(`/locationVisits/${locationId}`, visitsState);
                return;
            }
            setFailedPhotos(failed);
        } catch {
            // ვიზიტის შენახვის შეცდომა ფორმის შეტყობინებაში ჩანს (EAlertKind.ApiMutation)
        } finally {
            setSaving(false);
            setProgress(null);
        }
    }

    if (failedPhotos !== null)
        return (
            <div className="visit-form">
                <h4>ვიზიტი შეინახა</h4>
                <Alert variant="warning">
                    ეს ფოტოები ვერ აიტვირთა: {failedPhotos.join(", ")}. ვიზიტების გვერდზე მათი ხელახლა დამატება შეიძლება.
                </Alert>
                <Button variant="success" onClick={() => navigate(`/locationVisits/${locationId}`, visitsState)}>
                    ვიზიტების ნახვა
                </Button>
            </div>
        );

    return (
        <div className="visit-form">
            <h4>ახალი ვიზიტი{caption ? `: ${caption}` : ""}</h4>
            <AlertMessages alertKind={EAlertKind.ApiMutation} />
            <Form noValidate onSubmit={save}>
                <Form.Group className="mb-3" controlId="visitDate">
                    <Form.Label>თარიღი</Form.Label>
                    <Form.Control
                        type="date"
                        value={visitDate}
                        max={todayIso()}
                        isInvalid={submitted && !!dateError}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => setVisitDate(e.target.value)}
                    />
                    <Form.Control.Feedback type="invalid">{dateError}</Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3" controlId="visitMotorcycle">
                    <Form.Label>მოტოციკლი</Form.Label>
                    <Form.Select
                        value={motorcycleId ?? ""}
                        isInvalid={submitted && !!motorcycleError}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) => setSelectedMotorcycleId(Number(e.target.value))}
                    >
                        {motorcycles.map((m) => (
                            <option key={m.motorcycleId} value={m.motorcycleId}>
                                {m.description ? `${m.motorcycleKey} (${m.description})` : m.motorcycleKey}
                            </option>
                        ))}
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">{motorcycleError}</Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3" controlId="visitComment">
                    <Form.Label>კომენტარი</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={3}
                        value={comment}
                        isInvalid={submitted && !!commentError}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => setComment(e.target.value)}
                    />
                    <Form.Control.Feedback type="invalid">{commentError}</Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3" controlId="visitPhotos">
                    <Form.Label>ფოტოები</Form.Label>
                    <Form.Control type="file" accept="image/*" multiple disabled={saving} onChange={addPhotos} />
                    {photos.length > 0 && (
                        <div className="photo-previews d-flex flex-wrap gap-2 mt-2">
                            {photos.map((photo, index) => (
                                <PhotoPreview
                                    key={`${index}-${photo.name}-${photo.size}`}
                                    photo={photo}
                                    onRemove={() => setPhotos((current) => current.filter((_, i) => i !== index))}
                                />
                            ))}
                        </div>
                    )}
                </Form.Group>
                <div className="d-flex gap-2 align-items-center">
                    <Button type="submit" variant="success" disabled={saving}>
                        {saving && <Spinner animation="border" size="sm" className="me-1" />}
                        შენახვა
                    </Button>
                    <Button
                        variant="outline-secondary"
                        disabled={saving}
                        onClick={() => goBackOr(navigate, navigationState.routesUrl ?? "/routes")}
                    >
                        გაუქმება
                    </Button>
                    {progress && <span className="small">{progress}</span>}
                </div>
            </Form>
        </div>
    );
};

export default VisitForm;
