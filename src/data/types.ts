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
  /** About how many people their event space holds. Set on Host partners with event space. */
  capacity?: number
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
  /** Training requests: questions the partner's claimants keep asking. */
  questions?: TrainingQuestions
  /** Event support requests. */
  event?: EventRequestDetails
  /** ISO 8601 timestamp. Set on Closed requests. */
  closedAt?: string
}

// Fields below were added for the CRM. Existing partner and request fields above are unchanged.

/** Asked of a Training request: questions the partner's claimants keep asking. */
export type TrainingQuestions = string[]

/** Details on an Event support request. */
export interface EventRequestDetails {
  reason: string
  /** YYYY-MM-DD, local date */
  preferredDate: string
  expectedAttendance: number
}

export interface PrsStaff {
  id: string
  name: string
  /** Short name for greetings. */
  firstName: string
  email: string
}

export const PREFERRED_METHODS = ["call", "email", "text"] as const
export type PreferredMethod = (typeof PREFERRED_METHODS)[number]

export interface Contact {
  id: string
  partnerId: string
  name: string
  role: string
  email: string
  phone: string
  preferredMethod: PreferredMethod
  /** Exactly one per partner; matches Partner.contact. */
  primary: boolean
}

export interface PartnerLocation {
  partnerId: string
  street: string
  city: string
  state: "MI"
  lat: number
  lng: number
}

/** "request update" covers status changes and support tickets: logged, but not a contact. */
export const ACTIVITY_TYPES = ["call", "email", "meeting", "training assigned", "event", "request update"] as const
export type ActivityType = (typeof ACTIVITY_TYPES)[number]

export interface Activity {
  id: string
  partnerId: string
  type: ActivityType
  /** ISO 8601 timestamp */
  at: string
  summary: string
  /** PrsStaff id */
  loggedBy: string
  /** Set on "training assigned" entries. */
  moduleId?: string
  /** The request this entry is about, when there is one. */
  requestId?: string
}

/** An internal ticket asking the agency to support a partner event. */
export interface SupportTicket {
  id: string
  requestId: string
  hostPartnerId: string
  /** ISO 8601 timestamp */
  createdAt: string
  /** PrsStaff id */
  createdBy: string
  status: "Open"
}

export interface TrainingModule {
  id: string
  title: string
  /** Tiers the module is meant for. */
  tiers: Tier[]
  minutes: number
  topics: string[]
  /** Phrases in claimant questions that this module answers; used to recommend it. */
  answers: string[]
}

export const EVENT_TYPES = ["Pop-up clinic", "Partner forum"] as const
export type EventType = (typeof EVENT_TYPES)[number]

export const EVENT_STATUSES = ["Planning", "Scheduled", "Completed", "Canceled"] as const
export type EventStatus = (typeof EVENT_STATUSES)[number]

export interface PartnerEvent {
  id: string
  title: string
  /** YYYY-MM-DD, local date */
  date: string
  hostPartnerId: string
  region: Region
  type: EventType
  status: EventStatus
  expectedAttendance: number
}

export const PIPELINE_SOURCES = ["Email inquiry", "Referral", "Event"] as const
export type PipelineSource = (typeof PIPELINE_SOURCES)[number]

export const PIPELINE_STAGES = ["New inquiry", "Intro scheduled", "Onboarding", "Training", "Active"] as const
export type PipelineStage = (typeof PIPELINE_STAGES)[number]

export interface Prospect {
  id: string
  orgName: string
  city: string
  region: Region
  /** Tier they're likely to join as. */
  likelyTier: Tier
  contact: { name: string; email: string; phone: string }
  source: PipelineSource
  stage: PipelineStage
  nextStep: string
  /** YYYY-MM-DD, local date */
  nextStepDate: string
  /** PrsStaff id */
  owner: string
  /** Every stage the prospect has been in, oldest first; the last entry is the current stage. */
  history: StageMove[]
}

export interface StageMove {
  stage: PipelineStage
  /** ISO 8601 timestamp */
  at: string
  /** PrsStaff id */
  by: string
}
