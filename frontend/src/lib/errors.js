// Turns a failed request into a message fit for the ErrorState panel.
export function loadErrorMessage(err) {
  if (err?.response?.status === 403) return "You don't have access to this page"
  return err?.response?.data?.message || 'Something went wrong while loading this page'
}
