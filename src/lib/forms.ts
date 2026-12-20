/** Focuses the first field with aria-invalid inside a container, after React renders the errors. */
export function focusFirstInvalid(container: ParentNode = document) {
  requestAnimationFrame(() => container.querySelector<HTMLElement>("[aria-invalid=true]")?.focus())
}

// Everything in Partner Desk is fictional, so forms only accept fictional contact details.
export const FICTIONAL_PHONE = /^\(\d{3}\) 555-01\d{2}$/
export const FICTIONAL_EMAIL = /^[^\s@]+@([a-z0-9-]+\.)*example\.org$/i
export const PHONE_HINT = "Fictional numbers only: (NNN) 555-0100 to 555-0199."
export const EMAIL_HINT = "Fictional addresses only: ending in example.org."
export const PHONE_ERROR = "Use the format (616) 555-0123, with 555-0100 to 555-0199."
export const EMAIL_ERROR = "Use an email address ending in example.org."
