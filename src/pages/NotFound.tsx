import { Link } from "react-router-dom"

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link to="/" className="mt-4 inline-block text-sm hover:underline">
        Go to the landing page
      </Link>
    </main>
  )
}
