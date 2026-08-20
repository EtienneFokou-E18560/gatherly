export type Visibility = "public" | "unlisted" | "private";
export type EventStatus = "draft" | "published";
export type InvitationStatus =
  | "not_sent"
  | "sent"
  | "viewed"
  | "attending"
  | "declined"
  | "maybe"
  | "no_response";
export type RsvpStatus = "yes" | "no" | "maybe";
export type QuestionType =
  | "text"
  | "long_text"
  | "yes_no"
  | "multiple_choice"
  | "dropdown"
  | "checkbox"
  | "number";

export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  plan: "free" | "plus" | "pro";
};

export type EventRow = {
  id: string;
  owner_id: string;
  event_type: string;
  title: string;
  host_name: string | null;
  description: string | null;
  slug: string | null;
  start_at: string | null;
  end_at: string | null;
  timezone: string;
  location_type: string;
  venue_name: string | null;
  address: string | null;
  virtual_url: string | null;
  visibility: Visibility;
  password_hash: string | null;
  status: EventStatus;
  template_id: string | null;
  cover_image_url: string | null;
  rsvp_deadline: string | null;
  max_party_size: number | null;
  allow_plus_ones: boolean;
  allow_unknown_guests: boolean;
  invitation_code: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type EventPageRow = {
  id: string;
  event_id: string;
  configuration: unknown;
  theme: unknown;
  version: number;
  updated_at: string;
};

export type GuestRow = {
  id: string;
  event_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  party_name: string | null;
  party_size: number;
  invitation_token: string;
  invitation_status: InvitationStatus;
  notes: string | null;
  created_at: string;
};

export type RsvpRow = {
  id: string;
  event_id: string;
  guest_id: string | null;
  attendee_name: string;
  email: string | null;
  phone: string | null;
  status: RsvpStatus;
  guest_count: number;
  message: string | null;
  submitted_at: string;
};

export type RsvpQuestionRow = {
  id: string;
  event_id: string;
  question: string;
  question_type: QuestionType;
  required: boolean;
  options: string[] | null;
  display_order: number;
};

export type EventUpdateRow = {
  id: string;
  event_id: string;
  title: string;
  message: string;
  published_at: string;
};

export type PublicInvitation = {
  event: Omit<EventRow, "password_hash" | "owner_id" | "invitation_code"> & {
    has_invitation_code: boolean;
  };
  page: EventPageRow;
  questions: RsvpQuestionRow[];
  updates: EventUpdateRow[];
  guest?: Pick<GuestRow, "id" | "name" | "email" | "party_size"> | null;
};
