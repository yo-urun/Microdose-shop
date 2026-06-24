import { useEffect, useRef, useState } from "react";
import { MapPin, Crosshair, Loader } from "lucide-react";
import "leaflet/dist/leaflet.css";

type ThemeColors = {
  bg: string;
  bgCard: string;
  bgMechanism: string;
  border: string;
  headline: string;
  cardText: string;
  mechanismLabel: string;
  accent: string;
};

type Props = {
  address: string;
  coords: [number, number] | null;
  onPick: (coords: [number, number], address: string) => void;
  t: ThemeColors;
  theme: "dark" | "light";
};

const DEFAULT_CENTER: [number, number] = [55.751244, 37.618423]; // Moscow

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=ru`,
      { headers: { "Accept-Language": "ru" } }
    );
    const data = await res.json();
    const a = data.address || {};
    const parts = [
      a.road || a.pedestrian || a.footway,
      a.house_number,
      a.city || a.town || a.village || a.county,
    ].filter(Boolean);
    return parts.length ? parts.join(", ") : data.display_name?.split(",").slice(0, 3).join(", ") || "";
  } catch {
    return "";
  }
}

export function LocationPicker({ address, coords, onPick, t, theme }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);

  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;

    import("leaflet").then((L) => {
      const map = L.map(mapRef.current!, {
        center: coords || DEFAULT_CENTER,
        zoom: coords ? 15 : 11,
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer(
        theme === "dark"
          ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        { maxZoom: 19 }
      ).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      const pinIcon = L.divIcon({
        className: "",
        html: `<div style="
          width: 28px; height: 28px;
          background: ${t.accent};
          border: 3px solid white;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          box-shadow: 0 2px 8px rgba(0,0,0,0.35);
        "></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });

      if (coords) {
        markerRef.current = L.marker(coords, { icon: pinIcon }).addTo(map);
      }

      map.on("click", async (e) => {
        const { lat, lng } = e.latlng;
        setLoading(true);

        if (markerRef.current) {
          markerRef.current.remove();
        }
        markerRef.current = L.marker([lat, lng], { icon: pinIcon }).addTo(map);

        const addr = await reverseGeocode(lat, lng);
        onPick([lat, lng], addr);
        setLoading(false);
      });

      leafletMap.current = map;
    });

    return () => {
      leafletMap.current?.remove();
      leafletMap.current = null;
    };
  }, []);

  async function useMyLocation() {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords: c }) => {
        const pos: [number, number] = [c.latitude, c.longitude];
        import("leaflet").then(async (L) => {
          leafletMap.current?.setView(pos, 16);
          if (markerRef.current) markerRef.current.remove();
          const pinIcon = L.divIcon({
            className: "",
            html: `<div style="
              width: 28px; height: 28px;
              background: ${t.accent};
              border: 3px solid white;
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              box-shadow: 0 2px 8px rgba(0,0,0,0.35);
            "></div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 28],
          });
          markerRef.current = L.marker(pos, { icon: pinIcon }).addTo(leafletMap.current!);
        });
        const addr = await reverseGeocode(pos[0], pos[1]);
        onPick(pos, addr);
        setGeoLoading(false);
      },
      () => setGeoLoading(false)
    );
  }

  return (
    <div className="flex flex-col gap-0">
      {/* Map container */}
      <div className="relative overflow-hidden" style={{ borderRadius: "2px 2px 0 0", border: `1px solid ${t.border}`, borderBottom: "none" }}>
        <div ref={mapRef} style={{ height: 220, width: "100%" }} />

        {/* Geolocation button */}
        <button
          onClick={useMyLocation}
          className="absolute top-3 right-3 z-[1000] flex items-center gap-1.5 px-3 py-2 cursor-pointer transition-opacity hover:opacity-80"
          style={{
            background: t.bg,
            border: `1px solid ${t.border}`,
            borderRadius: 2,
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            fontFamily: "'Inter', sans-serif",
            fontWeight: 300,
            fontSize: "0.72rem",
            color: t.cardText,
          }}
        >
          {geoLoading ? <Loader size={12} className="animate-spin" /> : <Crosshair size={12} style={{ color: t.accent }} />}
          Моя локация
        </button>

        {/* Hint overlay (shown when no marker) */}
        {!coords && (
          <div
            className="absolute inset-0 z-[999] flex items-end justify-center pb-4 pointer-events-none"
          >
            <div
              className="flex items-center gap-2 px-4 py-2"
              style={{
                background: t.bg,
                border: `1px solid ${t.border}`,
                borderRadius: 2,
                boxShadow: "0 2px 12px rgba(0,0,0,0.2)",
                opacity: 0.92,
              }}
            >
              <MapPin size={12} style={{ color: t.accent }} />
              <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.72rem", color: t.mechanismLabel }}>
                Нажмите на карту, чтобы поставить точку
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Address display */}
      <div
        className="flex items-start gap-3 px-4 py-3"
        style={{
          background: t.bgMechanism,
          border: `1px solid ${t.border}`,
          borderRadius: "0 0 2px 2px",
          minHeight: 48,
        }}
      >
        <MapPin size={13} className="mt-0.5 shrink-0" style={{ color: coords ? t.accent : t.border }} />
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="flex items-center gap-2">
              <Loader size={11} className="animate-spin" style={{ color: t.accent }} />
              <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.78rem", color: t.mechanismLabel }}>
                Определяем адрес…
              </span>
            </div>
          ) : address ? (
            <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.82rem", lineHeight: 1.5, color: t.cardText }}>
              {address}
            </p>
          ) : (
            <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.78rem", color: t.mechanismLabel }}>
              Адрес будет определён автоматически
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
