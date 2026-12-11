import { NavLink, Outlet } from "react-router";

const LINKS = [
  { to: "/admin", label: "🗺️ Misiones", end: true },
  { to: "/admin/lugares", label: "📍 Lugares" },
  { to: "/admin/logros", label: "🏅 Logros" },
  { to: "/admin/usuarios", label: "👥 Usuarios y sesiones" },
];

/** Marco del panel de administración: sub-menú con cada modelo + la pantalla elegida. */
export function AdminLayout() {
  return (
    <>
      <nav className="admin-nav" aria-label="Administración">
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end}>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  );
}
