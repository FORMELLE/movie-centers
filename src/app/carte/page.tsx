import type { Metadata } from "next";
import { preconnect } from "react-dom";
import CustomMap from "../../components/CustomMap";

export const metadata: Metadata = {
  title: "Carte",
};

export default function CartePage() {
  // Ouvre les connexions vers Mapbox dès l'arrivée sur la page (gagne quelques centaines de ms).
  preconnect("https://api.mapbox.com");
  preconnect("https://events.mapbox.com");

  return (
    <div className="map-wrap">
      <CustomMap />
    </div>
  );
}
