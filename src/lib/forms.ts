/** Focuses the first field with aria-invalid inside a container, after React renders the errors. */
export function focusFirstInvalid(container: ParentNode = document) {
  requestAnimationFrame(() => container.querySelector<HTMLElement>("[aria-invalid=true]")?.focus())
}
