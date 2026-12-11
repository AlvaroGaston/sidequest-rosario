interface Props {
  trash: boolean;
  onChange: (trash: boolean) => void;
}

/** Pestañas "Activos / Papelera" de los listados de administración (baja lógica). */
export function AdminTabs({ trash, onChange }: Props) {
  return (
    <div className="tabs" role="tablist">
      <button role="tab" aria-selected={!trash} className={!trash ? "tab active" : "tab"} onClick={() => onChange(false)}>
        Activos
      </button>
      <button role="tab" aria-selected={trash} className={trash ? "tab active" : "tab"} onClick={() => onChange(true)}>
        🗑️ Papelera
      </button>
    </div>
  );
}
