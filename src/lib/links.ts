/** Where a request opens. /requests isn't built yet, so requests open in Today's request panel. */
export const requestHref = (requestId: string) => `/dashboard?request=${requestId}`

export const partnerHref = (partnerId: string) => `/partners/${partnerId}`
