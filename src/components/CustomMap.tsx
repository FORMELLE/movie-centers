"use client"

import { useState, useCallback, useRef, useEffect } from "react";
import Map, { Source, Layer, Popup, MapMouseEvent, MapRef } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

interface PointData {
  longitude: number;
  latitude: number;
  title: string;
  description?: string;
  imageUrl?: string;
  url?: string;
}

export default function CustomMap() {
  const mapRef = useRef<MapRef>(null);
  const [selectedPoint, setSelectedPoint] = useState<PointData | null>(null);
  const [cursor, setCursor] = useState("auto");
  const [mapLoaded, setMapLoaded] = useState(false); // style prêt : on peut ajouter nos couches
  const [ready, setReady] = useState(false); // couches dessinées : on révèle la carte (fondu)

  // Dès que le style (et ses imports) est chargé, on ajoute nos couches (mer noire, points).
  const markStyleReady = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map && map.isStyleLoaded()) {
      setMapLoaded(true);
    }
  }, []);

  // La carte reste invisible (fond noir) jusqu'à ce que nos couches soient dessinées :
  // pas de flash gris avant le noir et blanc.
  useEffect(() => {
    if (!mapLoaded) return;
    const map = mapRef.current?.getMap();
    if (!map) return;
    let safety = 0;
    const reveal = () => {
      window.clearTimeout(safety);
      setReady(true);
    };
    map.once('idle', reveal);
    safety = window.setTimeout(reveal, 8000); // sécurité : on n'attend jamais plus de 8 s
    return () => {
      map.off('idle', reveal);
      window.clearTimeout(safety);
    };
  }, [mapLoaded]);


  // La carte vit dans une colonne qui s'élargit (animation) : on la redimensionne avec elle.
  useEffect(() => {
    const container = mapRef.current?.getMap()?.getContainer()?.parentElement;
    if (!container) return;
    const ro = new ResizeObserver(() => mapRef.current?.getMap()?.resize());
    ro.observe(container);
    return () => ro.disconnect();
  }, [mapLoaded]);

  const pointLayerStyle = {
    id: 'points',
    type: 'circle' as const,
    source: 'composite',
    'source-layer': 'GENERALfileWWFilmarchives-5acqbg',
    paint: {
      'circle-radius': 6,
      'circle-color': '#f2cb07',
      'circle-stroke-width': 1,
      'circle-stroke-color': '#f2cb07',
      // Le style "Standard" est en mode nuit : sans cette ligne, les couleurs sont assombries.
      'circle-emissive-strength': 1
    }
  };

  const onClick = useCallback((event: MapMouseEvent) => {
    if (!event.features || event.features.length === 0) {
      setSelectedPoint(null);
      return;
    }

    const feature = event.features[0];
    if (feature.layer?.id === 'points') {
      const [longitude, latitude] = (feature.geometry as unknown as { coordinates: number[] }).coordinates;

      const title = feature.properties?.Title || feature.properties?.Name || 'Point d\'intérêt';
      const description = feature.properties?.Description || '';
      const imageUrl = feature.properties?.imageUrl || feature.properties?.image || '';
      const url = feature.properties?.URL;

      setSelectedPoint({ longitude, latitude, title, description, imageUrl, url });
    }
  }, []);

  return (
   <>
   {!ready && <div className="map-loading" aria-label="Chargement de la carte" />}
   <Map
  ref={mapRef}
  mapboxAccessToken="pk.eyJ1IjoiaGVucmlsYW5nb2lzc2U3NSIsImEiOiJjbWJwZWtpdHYwM21mMmxxeDM3NW1ua250In0.qRt_5M_JBYslwyRZ9xhw5w"
  initialViewState={{ longitude: 2.5, latitude: 46.6, zoom: 4.2 }}
  style={{ width: "100%", height: "100%", opacity: ready ? 1 : 0, transition: "opacity 0.6s ease" }}
  mapStyle="mapbox://styles/henrilangoisse75/cm7yrjpgi00tn01scf1d40e4n"
  // Espace noir pur, sans halo d'atmosphere autour de la planete
  fog={{ color: "#000000", "high-color": "#000000", "space-color": "#000000", "horizon-blend": 0, "star-intensity": 0 }}
  onStyleData={markStyleReady}
  onLoad={() => {
    markStyleReady();
    // Filet de sécurité : le style Standard charge ses fragments après "load".
    // On attend "idle" au plus tard pour ne jamais ajouter une source trop tôt.
    mapRef.current?.getMap().once('idle', () => setMapLoaded(true));
  }}
  onError={(e) => {
    console.error("Map error:", e);
  }}
  onMouseEnter={() => setCursor("pointer")}
  onMouseLeave={() => setCursor("auto")}
  cursor={cursor}
  interactiveLayerIds={mapLoaded ? ["points"] : []}
  onClick={mapLoaded ? onClick : undefined}
>
{mapLoaded && (
<>
<Source
  id="water-source"
  type="vector"
  url="mapbox://mapbox.mapbox-streets-v8"
>
  {/* Mers et lacs en noir pur (#000000) : la mer se confond avec le fond de la page */}
  <Layer
    id="water-black"
    type="fill"
    source-layer="water"
    slot="middle"
    paint={{ "fill-color": "#000000", "fill-emissive-strength": 1 }}
  />
</Source>
{/* Les points réutilisent la source "composite" déjà chargée par le style : une requête de moins */}
<Layer {...pointLayerStyle} />
</>
)}

      {selectedPoint && (
        <Popup
          longitude={selectedPoint.longitude}
          latitude={selectedPoint.latitude}
          anchor="bottom"
          onClose={() => setSelectedPoint(null)}
          closeButton={true}
          closeOnClick={false}
          className="map-popup"
        >
          <div className="popup-content">
            <h3>{selectedPoint.title}</h3>

            {selectedPoint.description && <p>{selectedPoint.description}</p>}

            {selectedPoint.url && (
              <a href={selectedPoint.url} target="_blank" rel="noopener noreferrer">
                {selectedPoint.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
              </a>
            )}

            {selectedPoint.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selectedPoint.imageUrl} alt={selectedPoint.title} />
            )}
          </div>
        </Popup>
      )}
    </Map>
   </>
  );
}