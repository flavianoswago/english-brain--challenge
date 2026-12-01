import MapExplorer from "./map-explorer";
import "./map.css";

export const metadata = {
  title: "English on the Map | English Brain Challenge",
  description: "Explore places on Google Maps and practise describing them in English.",
};

export default function MapPage() {
  return <MapExplorer />;
}
