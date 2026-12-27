import { Link } from 'react-router'
import { usePersona } from '../context/PersonaContext'

/** Holds the /admin route until that portal is built. */
export function PortalPending({ name }: { name: string }) {
  const { list, selection } = usePersona()
  const label = list?.admins.find((a) => String(a.admin_id) === selection.admin)?.full_name

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 text-center">
      <h1 className="text-xl font-semibold">{name} is not built yet</h1>
      <p className="mt-2 text-slate-500">You are acting as {label}. The screens for this portal come in the next part of Phase 4.</p>
      <Link to="/" className="btn btn-primary mt-6">
        Go to the storefront
      </Link>
    </main>
  )
}
