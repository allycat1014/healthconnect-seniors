import { HealthConnectApp } from "../components/HealthConnectApp";
import { AuthProvider } from "../providers/AuthProvider";

export default function Page() {
  return <AuthProvider><HealthConnectApp /></AuthProvider>;
}
