import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "react-router";
import { useCreateRewardMutation, useGetRewardQuery, useUpdateRewardMutation } from "../../store/rewardsApi";
import { useAppDispatch } from "../../store";
import { showToast } from "../../store/uiSlice";
import { RARITIES, RARITY_INFO, makeRewardFormSchema, type RewardFormValues } from "../../lib/reward-schema";
import { CATEGORIES, CATEGORY_INFO } from "../../lib/quest-schema";
import { errorMessage, fieldErrors } from "../../lib/errors";
import { FieldError, Spinner } from "../../components/ui";

const EMPTY: RewardFormValues = {
  name: "",
  description: "",
  icon: "🏅",
  rarity: "comun",
  requiredXp: 0,
  requiredQuests: 1,
  category: "",
  isSecret: false,
  availableUntil: "",
};

export function RewardFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [serverError, setServerError] = useState("");
  const schema = useMemo(() => makeRewardFormSchema(isNew), [isNew]);
  const { data: reward, isLoading, error: loadError } = useGetRewardQuery(id ?? "", { skip: isNew });
  const [createReward] = useCreateRewardMutation();
  const [updateReward] = useUpdateRewardMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RewardFormValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (!reward) return;
    reset({
      name: reward.name,
      description: reward.description,
      icon: reward.icon,
      rarity: reward.rarity,
      requiredXp: reward.requiredXp,
      requiredQuests: reward.requiredQuests,
      category: reward.category ?? "",
      isSecret: reward.isSecret,
      availableUntil: reward.availableUntil ? reward.availableUntil.slice(0, 10) : "",
    });
  }, [reward, reset]);

  async function onSubmit(values: RewardFormValues) {
    setServerError("");
    const body: Record<string, unknown> = {
      ...values,
      category: values.category || null,
      availableUntil: values.availableUntil ? new Date(`${values.availableUntil}T23:59:59`).toISOString() : null,
    };
    try {
      if (isNew) await createReward(body).unwrap();
      else await updateReward({ id: id!, body }).unwrap();
      dispatch(showToast(isNew ? "Logro creado" : "Cambios guardados"));
      navigate("/admin/logros");
    } catch (e) {
      setServerError(errorMessage(e, "No se pudo guardar"));
      Object.entries(fieldErrors(e)).forEach(([field, msgs]) => {
        if (msgs?.length && field in EMPTY) {
          setError(field as keyof RewardFormValues, { type: "server", message: msgs[0] });
        }
      });
    }
  }

  if (isLoading) return <Spinner />;
  if (loadError) return <div className="alert">No se encontró el logro.</div>;

  return (
    <div className="form-page">
      <Link to="/admin/logros" className="back-link">
        ← Volver a logros
      </Link>
      <h1>{isNew ? "Nuevo logro" : "Editar logro"}</h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="form form-grid">
        <label>
          Nombre
          <input {...register("name")} aria-invalid={!!errors.name} placeholder="Ave nocturna" />
          <FieldError message={errors.name?.message} />
        </label>
        <label>
          Ícono (emoji)
          <input {...register("icon")} aria-invalid={!!errors.icon} placeholder="🦉" />
          <FieldError message={errors.icon?.message} />
        </label>
        <label className="span-2">
          Descripción
          <textarea rows={3} {...register("description")} aria-invalid={!!errors.description} />
          <FieldError message={errors.description?.message} />
        </label>
        <label>
          Rareza
          <select {...register("rarity")} aria-invalid={!!errors.rarity}>
            {RARITIES.map((r) => (
              <option key={r} value={r}>
                {RARITY_INFO[r].label}
              </option>
            ))}
          </select>
          <FieldError message={errors.rarity?.message} />
        </label>
        <label>
          Categoría de misiones que cuentan
          <select {...register("category")}>
            <option value="">Cualquier categoría</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_INFO[c].emoji} {CATEGORY_INFO[c].label}
              </option>
            ))}
          </select>
        </label>
        <label>
          XP requerida
          <input type="number" min={0} step={10} {...register("requiredXp", { valueAsNumber: true })} aria-invalid={!!errors.requiredXp} />
          <FieldError message={errors.requiredXp?.message} />
        </label>
        <label>
          Misiones completadas requeridas
          <input
            type="number"
            min={0}
            {...register("requiredQuests", { valueAsNumber: true })}
            aria-invalid={!!errors.requiredQuests}
          />
          <FieldError message={errors.requiredQuests?.message} />
        </label>
        <label>
          Disponible hasta (opcional)
          <input type="date" {...register("availableUntil")} aria-invalid={!!errors.availableUntil} />
          <FieldError message={errors.availableUntil?.message} />
        </label>
        <label className="check">
          <input type="checkbox" {...register("isSecret")} /> 🤫 Logro secreto (oculta la descripción hasta desbloquearlo)
        </label>
        {serverError && <div className="alert span-2">{serverError}</div>}
        <div className="span-2 form-actions">
          <Link to="/admin/logros" className="btn btn-ghost">
            Cancelar
          </Link>
          <button className="btn" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : isNew ? "Crear logro" : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}
