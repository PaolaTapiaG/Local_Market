// BAD SMELL: Dead Code / componente sobrante.
// El componente existe, pero no esta referenciado por la aplicacion.

import { useEffect } from "react";

export function RealtimeLocationMap() {
  useEffect(() => {
    const interval = window.setInterval(() => {
      // Simula actualizacion de ubicacion sin uso real.
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section>
      <h2>Mapa en tiempo real</h2>
      <div id="realtime-map">Componente no utilizado</div>
    </section>
  );
}
