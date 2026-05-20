import { startTransition, useDeferredValue, useEffect, useRef, useState } from 'react'
import {
  buscarProductosCercanos,
  buscarProductosCercanosPorUbicacion,
  crearPagoLocal,
  obtenerCategorias,
} from '../services/api'
import type { ModoEntrega, ProductoMarketplace, RespuestaPagoLocal } from '../types/marketplace'
import type { UbicacionTiempoReal } from '../components/RealTimeLocationMap'

const direccionPredeterminada = 'Plaza Luis de Fuentes, Tarija, Bolivia'
const etiquetaUbicacionActual = 'Ubicacion actual en tiempo real'
const cambioMinimoUbicacion = 0.0003

export function useMercadoArtesanal() {
  const [direccion, setDireccion] = useState(direccionPredeterminada)
  const [categoria, setCategoria] = useState('')
  const [categorias, setCategorias] = useState<string[]>([])
  const [productos, setProductos] = useState<ProductoMarketplace[]>([])
  const [productoSeleccionado, setProductoSeleccionado] = useState<ProductoMarketplace | null>(null)
  const [resultadoPago, setResultadoPago] = useState<RespuestaPagoLocal | null>(null)
  const [modoEntrega, setModoEntrega] = useState<ModoEntrega>('entrega')
  const [posicion, setPosicion] = useState<UbicacionTiempoReal | null>(null)
  const [cargando, setCargando] = useState(true)
  const [pagando, setPagando] = useState(false)
  const [error, setError] = useState('')
  const ultimaBusquedaPorUbicacionRef = useRef<UbicacionTiempoReal | null>(null)
  const categoriaDiferida = useDeferredValue(categoria)

  useEffect(() => {
    void cargarCategorias()
    void buscarProductos(direccionPredeterminada, '')
  }, [])

  async function cargarCategorias() {
    try {
      const resultado = await obtenerCategorias()
      setCategorias(resultado)
    } catch (requestError) {
      setError('No se pudieron cargar las categorias. Verifica que la API este encendida.')
      console.error(requestError)
    }
  }

  async function buscarProductos(
    nuevaDireccion: string,
    nuevaCategoria: string,
    nuevaPosicion: UbicacionTiempoReal | null = posicion,
  ) {
    try {
      setError('')
      setCargando(true)

      const resultado = nuevaPosicion
        ? await buscarProductosCercanosPorUbicacion({
            direccion: nuevaDireccion,
            categoria: nuevaCategoria,
            latitud: nuevaPosicion.latitud,
            longitud: nuevaPosicion.longitud,
          })
        : await buscarProductosCercanos({
            direccion: nuevaDireccion,
            categoria: nuevaCategoria,
          })

      startTransition(() => {
        setProductos(resultado.productos)
        setProductoSeleccionado(resultado.productos[0] ?? null)
      })
    } catch (requestError) {
      setError('No se pudo conectar con el backend. Abre tambien la API en http://localhost:5169.')
      console.error(requestError)
    } finally {
      setCargando(false)
    }
  }

  async function buscar() {
    await buscarProductos(direccion, categoriaDiferida)
  }

  async function registrarUbicacionTiempoReal(ubicacion: UbicacionTiempoReal) {
    setPosicion(ubicacion)
    setDireccion(etiquetaUbicacionActual)

    if (!debeActualizarProductosCercanos(ubicacion, ultimaBusquedaPorUbicacionRef.current)) {
      return
    }

    ultimaBusquedaPorUbicacionRef.current = ubicacion
    await buscarProductos(etiquetaUbicacionActual, categoriaDiferida, ubicacion)
  }

  async function pagarProductoSeleccionado() {
    if (!productoSeleccionado) {
      return
    }

    try {
      setPagando(true)
      setError('')
      const resultado = await crearPagoLocal({
        idProducto: productoSeleccionado.idProducto,
        nombreCliente: 'Paola Andrea',
        emailCliente: 'paola.tapia@example.com',
        direccionCliente: direccion,
        modoEntrega,
        latitud: posicion?.latitud,
        longitud: posicion?.longitud,
      })

      setResultadoPago(resultado)
    } catch (requestError) {
      setError('No se pudo generar el pago local. Verifica que el backend este encendido.')
      console.error(requestError)
    } finally {
      setPagando(false)
    }
  }

  return {
    direccion,
    categoria,
    categorias,
    productos,
    productoSeleccionado,
    resultadoPago,
    modoEntrega,
    cargando,
    pagando,
    error,
    setDireccion,
    setCategoria,
    setProductoSeleccionado,
    setModoEntrega,
    buscar,
    registrarUbicacionTiempoReal,
    pagarProductoSeleccionado,
  }
}

function debeActualizarProductosCercanos(
  ubicacion: UbicacionTiempoReal,
  ultimaUbicacion: UbicacionTiempoReal | null,
) {
  if (!ultimaUbicacion) {
    return true
  }

  const diferenciaLatitud = Math.abs(ubicacion.latitud - ultimaUbicacion.latitud)
  const diferenciaLongitud = Math.abs(ubicacion.longitud - ultimaUbicacion.longitud)

  return diferenciaLatitud > cambioMinimoUbicacion || diferenciaLongitud > cambioMinimoUbicacion
}

export const useMarketplace = useMercadoArtesanal
