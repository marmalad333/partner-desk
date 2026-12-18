import { Link } from "react-router-dom"

export default function Before() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <Link to="/" className="text-sm text-muted-foreground hover:underline">
        ← Back
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Before</h1>
      <p className="mt-2 text-muted-foreground">Placeholder for the "before" screen.</p>
    </main>
  )
}
