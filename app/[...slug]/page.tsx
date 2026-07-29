import { HealthConnectApp } from "../components/HealthConnectApp";
import { AuthProvider } from "../providers/AuthProvider";

const routes = [
  "login",
  "dashboard",
  "help-contacts",
  "admin",
  "workshops",
  "wellness-tracker",
  "medication-reminders",
  "appointments",
  "learn",
  "volunteer",
  "about",
  "contact",
];

export function generateStaticParams() {
  return routes.map((route) => ({ slug: [route] }));
}

export const dynamicParams = false;

export default function Page() {
  return <AuthProvider><HealthConnectApp /></AuthProvider>;
}
