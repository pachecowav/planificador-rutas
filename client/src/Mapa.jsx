import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// --- CONFIGURACIÓN DE ICONOS ---
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// --- BASE DE DATOS LÍNEA 4 (ORDENADA GEOGRÁFICAMENTE) ---
const ESTACIONES_L4 = [
    { name: "Tobalaba", coords: [-33.417998422541814, -70.60194064821003] },
    { name: "Cristóbal Colón", coords: [-33.42589959576129, -70.59146253768773] },
    { name: "Francisco Bilbao", coords: [-33.43123027504117, -70.5849125886887] },
    { name: "Príncipe de Gales", coords: [-33.43896300920925, -70.57306854635958] },
    { name: "Simón Bolívar", coords: [-33.445847583630204, -70.57194019820868] },
    { name: "Plaza Egaña", coords: [-33.45303821526689, -70.57077294277875] },
    { name: "Los Orientales", coords: [-33.46213997124496, -70.57413357519394] },
    { name: "Grecia", coords: [-33.468657876008216, -70.57628783471444] },
    { name: "Los Presidentes", coords: [-33.47963889641835, -70.57878510587828] },
    { name: "Quilín", coords: [-33.488156525282676, -70.58035057334324] },
    { name: "Las Torres", coords: [-33.49900523242853, -70.58662474820603] },
    { name: "Macul", coords: [-33.50875861346897, -70.59002094635602] },
    { name: "Vicuña Mackenna", coords: [-33.51932891201484, -70.59596171567034] },
    { name: "Vicente Valdés", coords: [-33.52631014164479, -70.59670235984815] },
    { name: "Rojas Magallanes", coords: [-33.536096887200834, -70.59247472916255] },
    { name: "Trinidad", coords: [-33.5458832848009, -70.58829343471051] },
    { name: "San José de la Estrella", coords: [-33.55346205163107, -70.58670449238139] },
    { name: "Los Quillayes", coords: [-33.56108894944743, -70.58525300402471] },
    { name: "Elisa Correa", coords: [-33.56917428415524, -70.58374335984611] },
    { name: "Hosp. Sótero del Río", coords: [-33.57673535448597, -70.58234874820207] },
    { name: "Protectora de la Infancia", coords: [-33.58939462603106, -70.57983940402315] },
    { name: "Las Mercedes", coords: [-33.601196142087616, -70.57743061751577] },
    { name: "Plaza de Puente Alto", coords: [-33.60939807333201, -70.57599583470733] }
];

// Array simple de coordenadas para dibujar la línea base azul
const TRAZADO_COMPLETO = ESTACIONES_L4.map(e => e.coords);

function FlyToLocation({ center }) {
  const map = useMap();
  if (center) map.flyTo(center, 12);
  return null;
}

const Mapa = () => {
  const [origen, setOrigen] = useState(null);
  const [destino, setDestino] = useState(null);
  const [busquedaOrigen, setBusquedaOrigen] = useState("");
  const [busquedaDestino, setBusquedaDestino] = useState("");
  const [infoRuta, setInfoRuta] = useState(null);
  
  // Estado para la ruta calculada (Estaciones Específicas)
  const [rutaMetro, setRutaMetro] = useState([]); 
  const [estacionEntrada, setEstacionEntrada] = useState(null);
  const [estacionSalida, setEstacionSalida] = useState(null);

  // --- 1. FUNCIÓN DE BÚSQUEDA ---
  const buscarLugar = async (texto, setPosicion) => {
    if (!texto) return;
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${texto}&countrycodes=cl&format=json&limit=1`;
      const response = await axios.get(url);
      if (response.data && response.data.length > 0) {
        const lugar = response.data[0];
        setPosicion([parseFloat(lugar.lat), parseFloat(lugar.lon)]);
      } else {
        alert("Dirección no encontrada.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- 2. HAVERSINE ---
  const getDistanciaKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371; 
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    return R * c;
  };
  const deg2rad = (deg) => deg * (Math.PI/180);

  // --- 3. ENCONTRAR ESTACIÓN MÁS CERCANA ---
  const encontrarMejorEstacion = (miPosicion) => {
    let mejorEstacion = null;
    let menorDistancia = Infinity;
    let mejorIndice = -1;

    ESTACIONES_L4.forEach((estacion, index) => {
        const dist = getDistanciaKm(miPosicion[0], miPosicion[1], estacion.coords[0], estacion.coords[1]);
        if (dist < menorDistancia) {
            menorDistancia = dist;
            mejorEstacion = estacion;
            mejorIndice = index;
        }
    });
    return { estacion: mejorEstacion, distancia: menorDistancia, index: mejorIndice };
  };

  // --- 4. ALGORITMO DE RUTA COMPLETO ---
  const calcularRutaInteligente = () => {
    if (!origen || !destino) return;

    // A. Detectar Estación de ENTRADA (cerca de origen)
    const dataEntrada = encontrarMejorEstacion(origen);
    const estEntrada = dataEntrada.estacion;
    const idxEntrada = dataEntrada.index;

    // B. Detectar Estación de SALIDA (cerca de destino)
    const dataSalida = encontrarMejorEstacion(destino);
    const estSalida = dataSalida.estacion;
    const idxSalida = dataSalida.index;

    setEstacionEntrada(estEntrada);
    setEstacionSalida(estSalida);

    // C. Construir el TRAMO DE METRO (Array de estaciones intermedias)
    let estacionesTramo = [];
    if (idxEntrada <= idxSalida) {
        // Viaje dirección Sur (ej: Tobalaba -> Puente Alto)
        estacionesTramo = ESTACIONES_L4.slice(idxEntrada, idxSalida + 1);
    } else {
        // Viaje dirección Norte (ej: Puente Alto -> Tobalaba)
        estacionesTramo = ESTACIONES_L4.slice(idxSalida, idxEntrada + 1).reverse();
    }
    setRutaMetro(estacionesTramo);

    // D. Calcular Distancias Totales
    // 1. Caminata Inicio
    const distCaminata1 = dataEntrada.distancia;
    // 2. Viaje en Metro (Sumar distancias entre estaciones del tramo)
    let distMetroTotal = 0;
    for (let i = 0; i < estacionesTramo.length - 1; i++) {
        const p1 = estacionesTramo[i].coords;
        const p2 = estacionesTramo[i+1].coords;
        distMetroTotal += getDistanciaKm(p1[0], p1[1], p2[0], p2[1]);
    }
    // 3. Caminata Final
    const distCaminata2 = dataSalida.distancia;

    // E. Calcular Tiempos
    let tiempoCaminata1 = Math.ceil(distCaminata1 / 0.083); if(tiempoCaminata1<1) tiempoCaminata1=1;
    let tiempoMetro = Math.ceil(distMetroTotal / 0.60); // Metro un poco más lento por las paradas
    let tiempoCaminata2 = Math.ceil(distCaminata2 / 0.083); if(tiempoCaminata2<1) tiempoCaminata2=1;

    // F. Horarios
    const ahora = new Date();
    const llegadaEstacion = new Date(ahora.getTime() + (tiempoCaminata1 * 60000));
    const inicioServicio = new Date(ahora); inicioServicio.setHours(7,0,0,0);
    
    // Ciclo 7 min
    const minutosDesdeInicio = Math.floor((llegadaEstacion - inicioServicio) / 60000);
    const ciclo = 7;
    let espera = ciclo - (minutosDesdeInicio % ciclo);
    if (espera === 7) espera = 0;
    if (espera < 0) espera = 5;

    const totalMinutos = tiempoCaminata1 + espera + tiempoMetro + tiempoCaminata2;

    setInfoRuta({
        mensaje: `1️⃣ Caminas hacia Metro ${estEntrada.name} (${tiempoCaminata1} min)
                  2️⃣ Esperas el tren (${espera} min)
                  3️⃣ Viajas ${estacionesTramo.length} estaciones hasta ${estSalida.name} (${tiempoMetro} min)
                  4️⃣ Caminas a tu destino (${tiempoCaminata2} min)
                  🏁 Tiempo Total: ${totalMinutos} min`,
        color: '#27ae60'
    });
  };

  return (
    <div style={{ marginTop: "20px" }}>
      
      {/* PANEL CONTROL */}
      <div style={{
          background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '15px', border: '1px solid #ddd', color: '#333'
      }}>
        <h3 style={{color: '#2c3e50', marginTop: 0}}>🗺️ Planificador L4 Pro</h3>
        
        <div style={{display: 'flex', gap: '10px', marginBottom: '10px'}}>
            <input 
                type="text" placeholder="Origen (ej: Costanera Center)" 
                value={busquedaOrigen} onChange={(e)=>setBusquedaOrigen(e.target.value)}
                style={{flex: 1, padding: '8px', borderRadius: '5px', border: '1px solid #ccc', color: '#000', backgroundColor: '#fff'}}
            />
            <button onClick={() => buscarLugar(busquedaOrigen, setOrigen)} style={{background: '#3498db', color: 'white', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer'}}>Fijar A</button>
        </div>

        <div style={{display: 'flex', gap: '10px', marginBottom: '10px'}}>
            <input 
                type="text" placeholder="Destino (ej: Plaza de Puente Alto)" 
                value={busquedaDestino} onChange={(e)=>setBusquedaDestino(e.target.value)}
                style={{flex: 1, padding: '8px', borderRadius: '5px', border: '1px solid #ccc', color: '#000', backgroundColor: '#fff'}}
            />
            <button onClick={() => buscarLugar(busquedaDestino, setDestino)} style={{background: '#e74c3c', color: 'white', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer'}}>Fijar B</button>
        </div>

        <button onClick={calcularRutaInteligente} disabled={!origen || !destino}
            style={{width: '100%', padding: '10px', background: (!origen || !destino) ? '#ccc' : '#2c3e50', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer'}}>
            CALCULAR RUTA DETALLADA
        </button>

        {infoRuta && (
            <div style={{marginTop: '15px', padding: '10px', background: '#fff', borderLeft: `5px solid ${infoRuta.color}`, borderRadius: '4px', color: '#333'}}>
                <h4 style={{margin: '0 0 5px 0', color: '#000'}}>Itinerario:</h4>
                <p style={{margin: 0, whiteSpace: 'pre-line', lineHeight: '1.6'}}>{infoRuta.mensaje}</p>
            </div>
        )}
      </div>

      {/* MAPA */}
      <div style={{ height: "400px", width: "100%", borderRadius: "10px", overflow: "hidden", border: "2px solid #2c3e50" }}>
        <MapContainer center={[-33.51, -70.58]} zoom={11} style={{ height: "100%", width: "100%" }}>
          <TileLayer 
            attribution='&copy; CARTO'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          
          {origen && <FlyToLocation center={origen} />}
          
          {/* 1. LÍNEA BASE (Azul Pálido - Toda la red) */}
          <Polyline positions={TRAZADO_COMPLETO} pathOptions={{color: '#BDC3C7', weight: 4}} />
          
          {/* Puntos base de toda la red */}
          {ESTACIONES_L4.map((est, idx) => (
             <CircleMarker key={idx} center={est.coords} radius={3} pathOptions={{color: '#BDC3C7', fillColor: 'white', fillOpacity: 1}} />
          ))}

          {/* 2. RUTA ACTIVA (Verde Brillante - Solo tu viaje) */}
          {rutaMetro.length > 0 && (
              <>
                {/* La línea verde que sigue los rieles */}
                <Polyline 
                    positions={rutaMetro.map(e => e.coords)} 
                    pathOptions={{color: '#2ecc71', weight: 6}} 
                />
                
                {/* Los círculos verdes en cada estación de TU viaje */}
                {rutaMetro.map((est, idx) => (
                    <CircleMarker 
                        key={`active-${idx}`} 
                        center={est.coords} 
                        radius={5} 
                        pathOptions={{color: '#27ae60', fillColor: '#2ecc71', fillOpacity: 1}}
                    >
                        <Popup>🟢 Pasando por: {est.name}</Popup>
                    </CircleMarker>
                ))}
              </>
          )}

          {/* 3. CONEXIONES A PIE (Naranja Punteado) */}
          {origen && estacionEntrada && (
             <Polyline positions={[origen, estacionEntrada.coords]} pathOptions={{color: '#e67e22', dashArray: '10, 10', weight: 4}} />
          )}
          {destino && estacionSalida && (
             <Polyline positions={[estacionSalida.coords, destino]} pathOptions={{color: '#e67e22', dashArray: '10, 10', weight: 4}} />
          )}

          {/* Marcadores Inicio/Fin */}
          {origen && <Marker position={origen}><Popup>Inicio</Popup></Marker>}
          {destino && <Marker position={destino}><Popup>Destino</Popup></Marker>}

        </MapContainer>
      </div>
    </div>
  );
};

export default Mapa;