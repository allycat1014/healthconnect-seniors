import { HealthConnectApp } from "./components/HealthConnectApp";
import { AuthProvider } from "./providers/AuthProvider";

export default function Home() {
  return <AuthProvider><HealthConnectApp /></AuthProvider>;
}
