import { HomePageContent } from "../components/home-page-content";
import { vehicles } from "../lib/vehicles";

export default function HomePage() {
  return <HomePageContent featuredVehicles={vehicles.slice(0, 3)} />;
}
