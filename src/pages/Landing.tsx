import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

export default function Landing() {
  return (
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col justify-center gap-6 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Partner Desk</h1>
      <p className="text-lg leading-relaxed text-muted-foreground">
        Partner Desk: a working prototype inspired by my Navigator Program work
        with a state unemployment agency. Names, data, and details are
        fictional. Not an official agency product.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link to="/before">See the before screen</Link>
        </Button>
        <Button asChild>
          <Link to="/dashboard">Open the dashboard</Link>
        </Button>
      </div>
    </main>
  )
}
