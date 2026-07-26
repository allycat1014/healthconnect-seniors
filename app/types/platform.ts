export type UserRole = "senior" | "volunteer";

export interface PlatformUser {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  demo?: boolean;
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
  isDefault?: boolean;
}

export interface ImpactMetrics {
  seniorsHelped: number;
  workshopsCompleted: number;
  volunteerHours: number;
  attendanceRate: number;
  satisfaction: number;
}
