import type { Metadata } from "next";
import CustomMap from "../../components/CustomMap";

export const metadata: Metadata = {
  title: "Carte interactive des archives audiovisuelles",
};

export default function CartePage() {
  return (
    <div className="map-wrap">
      <CustomMap />
    </div>
  );
}
