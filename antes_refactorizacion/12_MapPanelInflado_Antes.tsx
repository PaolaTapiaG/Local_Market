// BAD SMELL: componente inflado.
// MapPanel maneja iconos, distancia, tiendas visibles, tarjetas y rutas.

import { useMemo, useState } from "react";

type Store = { id: number; name: string; latitude: number; longitude: number };

export function MapPanel({ stores }: { stores: Store[] }) {
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);
  const [radiusKm, setRadiusKm] = useState(5);
  const [userLatitude] = useState(-21.5355);
  const [userLongitude] = useState(-64.7296);

  const visibleStores = useMemo(() => {
    return stores.filter((store) =>
      calculateDistanceKm(userLatitude, userLongitude, store.latitude, store.longitude) <= radiusKm
    );
  }, [stores, radiusKm, userLatitude, userLongitude]);

  function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const r = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

    return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function buildSellerIcon(store: Store) {
    return `icon-${store.id}-${store.name}`;
  }

  return (
    <section>
      <h2>Tiendas cercanas</h2>
      <input type="number" value={radiusKm} onChange={(event) => setRadiusKm(Number(event.target.value))} />
      <div id="map">Mapa Leaflet</div>
      {visibleStores.map((store) => (
        <article key={store.id}>
          <h3>{store.name}</h3>
          <p>{buildSellerIcon(store)}</p>
          <button onClick={() => setSelectedStoreId(store.id)}>Ver ruta</button>
        </article>
      ))}
      <p>Tienda seleccionada: {selectedStoreId ?? "ninguna"}</p>
    </section>
  );
}
