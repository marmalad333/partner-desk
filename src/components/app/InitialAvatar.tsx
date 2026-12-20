import { Avatar, AvatarFallback } from "@/components/ui/avatar"

/** First letters of the first two words: "Huron Shore Family Center" → "HS". */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("")
}

/** Decorative initials for a partner or person. The name is always shown next to it, so it's hidden from screen readers. */
export default function InitialAvatar({ name, size = "sm" }: { name: string; size?: "sm" | "default" }) {
  return (
    <Avatar size={size} aria-hidden="true">
      <AvatarFallback className="bg-secondary font-medium text-secondary-foreground">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
