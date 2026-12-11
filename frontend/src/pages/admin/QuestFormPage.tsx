import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "react-router";
import { useCreateQuestMutation, useGetQuestQuery, useUpdateQuestMutation } from "../../store/questsApi";
import { useAppDispatch } from "../../store";
import { showToast } from "../../store/uiSlice";
import { errorMessage, fieldErrors } from "../../lib/errors";
import { CATEGORIES, CATEGORY_INFO, makeQuestFormSchema, type QuestFormValues } from "../../lib/quest-schema";
import { FieldError, Spinner } from "../../components/ui";

const EMPTY: QuestFormValues = {
  title: "",
  description: "",
  category: "gastronomia",
  neighborhood: "",
  difficulty: 1,
  xp: 100,
  estimatedMinutes: 60,
  deadline: "",
  isNight: false,
  isActive: true,
  imageUrl: "",
};

export function QuestFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [serverError, setServerError] = useState("");
  const schema = useMemo(() => makeQuestFormSchema(isNew), [isNew]);
  const { data: quest, isLoading, error: loadError } = useGetQuestQuery(id ?? "", { skip: isNew });
  const [createQuest] = useCreateQuestMutation();
  const [updateQuest] = useUpdateQuestMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<QuestFormValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  // Cuando llega la misión desde la API (o la caché de RTK Query), carga el formulario.
  useEffect(() => {
    if (!quest) return;
    reset({
      title: quest.title,
      description: quest.description,
      category: quest.category,
      neighborhood: quest.neighborhood,
      difficulty: quest.difficulty,
      xp: quest.xp,
      estimatedMinutes: quest.estimatedMinutes,
      deadline: quest.deadline ? quest.deadline.slice(0, 10) : "",
      isNight: quest.isNight,
      isActive: quest.isActive,
      imageUrl: quest.imageUrl ?? "",
    });
  }, [quest, reset]);

  async function onSubmit(values: QuestFormValues) {
    setServerError("");
    const payload: Record<string, unknown> = {
      ...values,
      deadline: values.deadline ? new Date(`${values.deadline}T23:59:59`).toISOString() : null,
    };
    if (isNew && !payload.deadline) delete payload.deadline;
    try {
      if (isNew) await createQuest(payload).unwrap();
      else await updateQuest({ id: id!, body: payload }).unwrap();
      dispatch(showToast(isNew ? "Misión publicada" : "Cambios guardados"));
      navigate("/admin");
    } catch (e) {
      setServerError(errorMessage(e, "No se pudo guardar"));
      // Muestra debajo de cada campo los errores 400 que devuelve la API.
      Object.entries(fieldErrors(e)).forEach(([field, msgs]) => {
        if (msgs?.length && field in EMPTY) {
          setError(field as keyof QuestFormValues, { type: "server", message: msgs[0] });
        }
      });
    }
  }

  if (isLoading) return <Spinner />;
  if (loadError) return <div className="alert">No se encontró la misión.</div>;

  return (
    <div className="form-page">
      <Link to="/admin" className="back-link">
        ← Volver al panel
      </Link>
      <h1>{isNew ? "Nueva misión" : "Editar misión"}</h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="form form-grid">
        <label className="span-2">
          Título
          <input {...register("title")} aria-invalid={!!errors.title} placeholder="El lomito definitivo" />
          <FieldError message={errors.title?.message} />
        </label>
        <label className="span-2">
          Descripción
          <textarea rows={4} {...register("description")} aria-invalid={!!errors.description} />
          <FieldError message={errors.description?.message} />
        </label>
        <label>
          Categoría
          <select {...register("category")} aria-invalid={!!errors.category}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_INFO[c].emoji} {CATEGORY_INFO[c].label}
              </option>
            ))}
          </select>
          <FieldError message={errors.category?.message} />
        </label>
        <label>
          Barrio
          <input {...register("neighborhood")} aria-invalid={!!errors.neighborhood} placeholder="Pichincha" />
          <FieldError message={errors.neighborhood?.message} />
        </label>
        <label>
          Dificultad (1–5)
          <input type="number" min={1} max={5} {...register("difficulty", { valueAsNumber: true })} aria-invalid={!!errors.difficulty} />
          <FieldError message={errors.difficulty?.message} />
        </label>
        <label>
          XP (10–1000)
          <input type="number" min={10} max={1000} step={10} {...register("xp", { valueAsNumber: true })} aria-invalid={!!errors.xp} />
          <FieldError message={errors.xp?.message} />
        </label>
        <label>
          Duración estimada (minutos)
          <input
            type="number"
            min={5}
            max={600}
            {...register("estimatedMinutes", { valueAsNumber: true })}
            aria-invalid={!!errors.estimatedMinutes}
          />
          <FieldError message={errors.estimatedMinutes?.message} />
        </label>
        <label>
          Fecha límite (opcional, si es de temporada)
          <input type="date" {...register("deadline")} aria-invalid={!!errors.deadline} />
          <FieldError message={errors.deadline?.message} />
        </label>
        <label className="span-2">
          URL de imagen (opcional)
          <input type="url" {...register("imageUrl")} aria-invalid={!!errors.imageUrl} placeholder="https://..." />
          <FieldError message={errors.imageUrl?.message} />
        </label>
        <label className="check">
          <input type="checkbox" {...register("isNight")} /> 🌙 Misión nocturna
        </label>
        <label className="check">
          <input type="checkbox" {...register("isActive")} /> Activa (visible en el tablero)
        </label>
        {serverError && <div className="alert span-2">{serverError}</div>}
        <div className="span-2 form-actions">
          <Link to="/admin" className="btn btn-ghost">
            Cancelar
          </Link>
          <button className="btn" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : isNew ? "Publicar misión" : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}
