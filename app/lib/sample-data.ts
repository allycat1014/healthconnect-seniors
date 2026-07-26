import type { ImpactMetrics, Workshop, WorkshopSurvey } from "../types/platform";

export const sampleWorkshops: Workshop[] = [
  { id:"ws-1", title:"Smartphone Basics for Health", date:"2026-08-12", time:"10:00", location:"Cedar Grove Library", capacity:16, topic:"Phone basics", facilitator:"Maya Patel", registeredUserIds:["demo-senior","senior-2","senior-3","senior-4","senior-5","senior-6","senior-7","senior-8"], attendedUserIds:["senior-2","senior-3","senior-4","senior-5","senior-6","senior-7"] },
  { id:"ws-2", title:"Telehealth Made Easy", date:"2026-08-19", time:"14:00", location:"Riverside Senior Center", capacity:20, topic:"Telehealth", facilitator:"Jordan Kim", registeredUserIds:["senior-9","senior-10","senior-11","senior-12","senior-13"], attendedUserIds:[] },
  { id:"ws-3", title:"Staying Safe Online", date:"2026-08-26", time:"11:00", location:"Community Room A", capacity:14, topic:"Online safety", facilitator:"Alex Rivera", registeredUserIds:["senior-14","senior-15","senior-16"], attendedUserIds:[] },
];

export const sampleSurveys: WorkshopSurvey[] = [
  { id:"sv-1",workshopId:"ws-0",userId:"s1",beforeConfidence:2,afterConfidence:4,helpfulness:5,comments:"I can join a video visit by myself now.",createdAt:"2026-07-12" },
  { id:"sv-2",workshopId:"ws-0",userId:"s2",beforeConfidence:1,afterConfidence:4,helpfulness:5,comments:"The printed steps were very clear.",createdAt:"2026-07-12" },
  { id:"sv-3",workshopId:"ws-0",userId:"s3",beforeConfidence:3,afterConfidence:5,helpfulness:5,comments:"Patient and friendly help.",createdAt:"2026-07-12" },
  { id:"sv-4",workshopId:"ws-0",userId:"s4",beforeConfidence:2,afterConfidence:4,helpfulness:4,comments:"I would attend another class.",createdAt:"2026-07-12" },
];

export const sampleImpact: ImpactMetrics = {
  seniorsHelped: 87,
  workshopsCompleted: 24,
  volunteerHours: 320,
  attendanceRate: 88,
  satisfaction: 94,
};
