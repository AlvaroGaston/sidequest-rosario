import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "react-router";
import { useCreatePlaceMutation, useGetPlaceQuery, useUpdatePlaceMutation } from "../../store/placesApi";
import { useAppDispatch } from "../../store";
import { showToast } from "../../store/uiSlice";
import { PLACE_TYPES, PLACE_TYPE_INFO, placeFormSchema, type PlaceFormValues } from "../../lib/place-schema";
import { errorMessage, fieldErrors } from "../../lib/errors";
import { FieldError, Spinner } from "../../components/ui";

const EMPTY: PlaceFormValues = {
  name: "",
  description: "",
  type: "bar",
  neighborhood: "",
  address: "",
  rating: 4,
  priceLevel: 2,
  openLate: false,
  website: "",
  imageUrl: "",
};

export function PlaceFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [serverError, setServerError] = useState("");
  const { data: place, isLoading, error: loadError } = useGetPlaceQuery(id ?? "", { skip: isNew });
  const [createPlace] = useCreatePlaceMutation();
  const [updatePlace] = useUpdatePlaceMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PlaceFormValues>({ resolver: zodResolver(placeFormSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (!place) return;
    reset({
      name: place.name,
      description: place.description,
      type: place.type,
      neighborhood: place.neighborhood,
      address: place.address,
      rating: place.rating,
      priceLevel: place.priceLevel,
      openLate: place.openLate,
      website: place.website ?? "",
      imageUrl: place.imageUrl ?? "",
    });
  }, [place, reset]);

  async function onSubmit(values: PlaceFormValues) {
    setServerError("");
    try {
      if (isNew) await createPlace(values).unwrap();
      else await updatePlace({ id: id!, body: values }).unwrap();
      dispatch(showToast(isNew ? "Lugar creado" : "Cambios guardados"));
      navigate("/admin/lugares");
    } catch (e) {
      setServerError(errorMessage(e, "No se pudo guardar"));
      Object.entries(fieldErrors(e)).forEach(([field, msgs]) => {
        if (msgs?.length && field in EMPTY) {
          setError(field as keyof PlaceFormValues, { type: "server", message: msgs[0] });
        }
      });
    }
  }

  if (isLoading) return <Spinner />;
  if (loadError) return <div className="alert">No se encontró el lugar.</div>;

  return (
    <div className="form-page">
      <Link to="/admin/lugares" className="back-link">
        ← Volver a lugares
      </Link>
      <h1>{isNew ? "Nuevo lugar" : "Editar lugar"}</h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="form form-grid">
        <label className="span-2">
          Nombre
          <input {...register("name")} aria-invalid={!!errors.name} placeholder="Bar El Cairo" />
          <FieldError message={errors.name?.message} />
        </label>
        <label className="span-2">
          Descripción
          <textarea rows={3} {...register("description")} aria-invalid={!!errors.description} />
          <FieldError message={errors.description?.message} />
        </label>
        <label>
          Tipo
          <select {...register("type")} aria-invalid={!!errors.type}>
            {PLACE_TYPES.map((t) => (
              <option key={t} value={t}>
                {PLACE_TYPE_INFO[t].emoji} {PLACE_TYPE_INFO[t].label}
              </option>
            ))}
          </select>
          <FieldError message={errors.type?.message} />
        </label>
        <label>
          Barrio
          <input {...register("neighborhood")} aria-invalid={!!errors.neighborhood} placeholder="Centro" />
          <FieldError message={errors.neighborhood?.message} />
        </label>
        <label className="span-2">
          Dirección
          <input {...register("address")} aria-invalid={!!errors.address} placeholder="Santa Fe 581" />
          <FieldError message={errors.address?.message} />
        </label>
        <label>
          Puntuación (1–5, de a 0,5)
          <input type="number" min={1} max={5} step={0.5} {...register("rating", { valueAsNumber: true })} aria-invalid={!!errors.rating} />
          <FieldError message={errors.rating?.message} />
        </label>
        <label>
          Nivel de precio (1–4)
          <input type="number" min={1} max={4} {...register("priceLevel", { valueAsNumber: true })} aria-invalid={!!errors.priceLevel} />
          <FieldError message={errors.priceLevel?.message} />
        </label>
        <label className="span-2">
          Sitio web (opcional)
          <input type="url" {...register("website")} aria-invalid={!!errors.website} placeholder="https://..." />
          <FieldError message={errors.website?.message} />
        </label>
        <label className="span-2">
          URL de imagen (opcional)
          <input type="url" {...register("imageUrl")} aria-invalid={!!errors.imageUrl} placeholder="https://..." />
          <FieldError message={errors.imageUrl?.message} />
        </label>
        <label className="check span-2">
          <input type="checkbox" {...register("openLate")} /> 🌙 Abre hasta tarde
        </label>
        {serverError && <div className="alert span-2">{serverError}</div>}
        <div className="span-2 form-actions">
          <Link to="/admin/lugares" className="btn btn-ghost">
            Cancelar
          </Link>
          <button className="btn" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : isNew ? "Crear lugar" : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}
