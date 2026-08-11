export type UserRole = "senior" | "volunteer";

export interface PlatformUser {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerified?: boolean;
  accessibility?: AccessibilityPreferences;
  profileSetupStarted?: boolean;
  demo?: boolean;
}

export interface AccessibilityPreferences {
  largeText: boolean;
  simpleNavigation: boolean;
}

export interface Workshop {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  capacity: number;
  topic: string;
  facilitator: string;
  registeredUserIds: string[];
  attendedUserIds: string[];
}

export interface WorkshopSurvey {
  id: string;
  workshopId: string;
  userId: string;
  beforeConfidence: number;
  afterConfidence: number;
  helpfulness: number;
  comments: string;
  createdAt: string;
}

export interface SavedResource {
  id: string;
  title: string;
  category: string;
}

export type HelpContactCategory =
  | "Medical Support"
  | "Technology Help"
  | "Family & Friends"
  | "Community Support"
  | "Emergency";

export interface HelpContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  organization: string;
  category: HelpContactCategory;
  notes: string;
  photoUrl?: string;
  isDefault?: boolean;
}

export type HelpRequestStatus = "New" | "Matched" | "Scheduled" | "Completed";

export interface HelpRequest {
  id: string;
  seniorId: string;
  seniorName: string;
  issueType: string;
  description: string;
  preferredTime: string;
  status: HelpRequestStatus;
  assignedVolunteerId?: string;
  assignedVolunteerName?: string;
  scheduledAt?: string;
  volunteerResponse?: string;
  createdAt: string;
}

export interface ImpactMetrics {
  seniorsHelped: number;
  workshopsCompleted: number;
  volunteerHours: number;
  attendanceRate: number;
  satisfaction: number;
}
