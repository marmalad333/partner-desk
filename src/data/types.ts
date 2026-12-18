export const TIERS = ["Full-service", "Referral", "Host"] as const
export type Tier = (typeof TIERS)[number]

export const TRAINING_STATUSES = ["Not started", "In progress", "Complete"] as const
export type TrainingStatus = (typeof TRAINING_STATUSES)[number]

export const CONTACT_METHODS = ["call", "email", "in person", "forum"] as const
export type ContactMethod = (typeof CONTACT_METHODS)[number]

export const REQUEST_TYPES = ["Training", "Event support", "Materials", "Other"] as const
export type RequestType = (typeof REQUEST_TYPES)[number]

export const REQUEST_STATUSES = ["New", "In progress", "Waiting on agency", "Closed"] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export const REGIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const
export type Region = (typeof REGIONS)[number]

export interface PartnerContact {
  name: string
  email: string
  phone: string
}

export interface PartnerServices {
  hasEventSpace: boolean
  hasComputers: boolean
  languages: string[]
}

export interface Partner {
  id: string
  name: string
  tier: Tier
  region: Region
  city: string
  contact: PartnerContact
  services: PartnerServices
  trainingStatus: TrainingStatus
  /** ISO 8601 timestamp */
  lastContactAt: string
  lastContactMethod: ContactMethod
  claimantsServedPerMonth: number
  notes: string
}

export interface PartnerRequest {
  id: string
  partnerId: string
  /** ISO 8601 timestamp */
  submittedAt: string
  type: RequestType
  description: string
  status: RequestStatus
}
