export const requestHref = (requestId: string) => `/requests/${requestId}`

export const partnerHref = (partnerId: string) => `/partners/${partnerId}`

/** Request IDs as people see them: "r-003" → "REQ-003". URLs and data keep the internal ID. */
export const formatRequestId = (id: string) => id.replace(/^r-/, "REQ-")
