const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export default function GoogleMapView({ center, zoom = 12 }) {
  const [lat = 0, lng = 0] = Array.isArray(center) ? center : [];

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="map-fallback">
        Set VITE_GOOGLE_MAPS_API_KEY in frontend/.env.local to load Google
        Maps.
      </div>
    );
  }

  const src = `https://www.google.com/maps/embed/v1/view?key=${encodeURIComponent(
    GOOGLE_MAPS_API_KEY
  )}&center=${encodeURIComponent(`${lat},${lng}`)}&zoom=${zoom}&maptype=roadmap`;

  return (
    <iframe
      title="Google Map"
      className="map-canvas"
      loading="lazy"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
      src={src}
    />
  );
}
