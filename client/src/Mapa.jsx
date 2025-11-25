import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { Trash2, Save, PlayCircle } from 'lucide-react'; 

// --- CONFIGURACIÓN LEAFLET ---
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// --- DATOS LÍNEA 4 ---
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
const TRAZADO_COMPLETO = ESTACIONES_L4.map(e => e.coords);

// --- COMPONENTES AUXILIARES MAPA ---
function FlyToLocation({ center }) {
  const map = useMap();
  if (center) map.flyTo(center, 13);
  return null;
}

const Mapa = () => {
  // ESTADOS DE RUTA
  const [origen, setOrigen] = useState(null);
  const [destino, setDestino] = useState(null);
  const [busquedaOrigen, setBusquedaOrigen] = useState("");
  const [busquedaDestino, setBusquedaDestino] = useState("");
  const [infoRuta, setInfoRuta] = useState(null);
  const [rutaMetro, setRutaMetro] = useState([]); 
  const [estacionEntrada, setEstacionEntrada] = useState(null);
  const [estacionSalida, setEstacionSalida] = useState(null);

  // ESTADOS CRUD
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [savedRoutes, setSavedRoutes] = useState([]);
  const [newPlaceName, setNewPlaceName] = useState("");
  const [newRouteName, setNewRouteName] = useState("");

  // --- CARGAR DATOS ---
  useEffect(() => {
    fetchPlaces();
    fetchRoutes();
  }, []);

  const fetchPlaces = async () => {
    try {
        const res = await axios.get('http://localhost:3000/api/places');
        setSavedPlaces(res.data.data);
    } catch(e) { console.error(e); }
  };

  const fetchRoutes = async () => {
    try {
        const res = await axios.get('http://localhost:3000/api/myroutes');
        setSavedRoutes(res.data.data);
    } catch(e) { console.error(e); }
  };

  // --- NUEVA LÓGICA DE GUARDADO CON CONFIRMACIÓN ---

  const saveCurrentPlace = async () => {
    // 1. Validar que exista un punto seleccionado
    if (!origen) return alert("⚠️ Primero debes buscar o fijar un punto 'A' (Origen) en el mapa.");
    if (!newPlaceName) return alert("⚠️ Debes escribir un nombre para guardar este lugar.");

    // 2. Pedir Confirmación al usuario mostrando los datos
    const confirmacion = window.confirm(
        `¿Estás seguro de que deseas guardar este punto favorito?\n\n` +
        `🏷️ Nombre: ${newPlaceName}\n` +
        `📍 Coordenadas: [${origen[0].toFixed(5)}, ${origen[1].toFixed(5)}]\n\n` +
        `Presiona Aceptar para guardar.`
    );

    // 3. Si cancela, salimos de la función
    if (!confirmacion) return;

    // 4. Si acepta, guardamos
    try {
        await axios.post('http://localhost:3000/api/places', {
            name: newPlaceName, lat: origen[0], lon: origen[1]
        });
        setNewPlaceName("");
        fetchPlaces();
        alert("✅ Lugar guardado correctamente.");
    } catch (e) { alert("Error al conectar con la base de datos."); }
  };

  const saveCurrentRoute = async () => {
    // 1. Validar
    if (!origen || !destino) return alert("⚠️ Debes tener un Origen (A) y Destino (B) definidos.");
    if (!newRouteName) return alert("⚠️ Debes escribir un nombre para tu ruta.");

    // 2. Pedir Confirmación
    const confirmacion = window.confirm(
        `¿Estás seguro de que deseas guardar esta ruta?\n\n` +
        `🛣️ Nombre: ${newRouteName}\n` +
        `🟢 Desde: [${origen[0].toFixed(4)}, ${origen[1].toFixed(4)}]\n` +
        `🔴 Hasta: [${destino[0].toFixed(4)}, ${destino[1].toFixed(4)}]\n\n` +
        `Presiona Aceptar para guardar.`
    );

    if (!confirmacion) return;

    try {
        await axios.post('http://localhost:3000/api/myroutes', {
            name: newRouteName,
            origin_lat: origen[0], origin_lon: origen[1],
            dest_lat: destino[0], dest_lon: destino[1]
        });
        setNewRouteName("");
        fetchRoutes();
        alert("✅ Ruta guardada correctamente.");
    } catch (e) { alert("Error al conectar con la base de datos."); }
  };

  const deletePlace = async (id) => {
    if(!window.confirm("¿Borrar este lugar favorito?")) return;
    await axios.delete(`http://localhost:3000/api/places/${id}`);
    fetchPlaces();
  };

  const deleteRoute = async (id) => {
    if(!window.confirm("¿Borrar esta ruta guardada?")) return;
    await axios.delete(`http://localhost:3000/api/myroutes/${id}`);
    fetchRoutes();
  };

  const loadRoute = (route) => {
    setOrigen([route.origin_lat, route.origin_lon]);
    setDestino([route.dest_lat, route.dest_lon]);
    setTimeout(() => calcularRutaInteligente([route.origin_lat, route.origin_lon], [route.dest_lat, route.dest_lon]), 100);
  };

  // --- BUSCADOR ---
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
    } catch (err) { console.error(err); }
  };

  // --- CÁLCULO DE RUTA ---
  const calcularRutaInteligente = (posA = origen, posB = destino) => {
    if (!posA || !posB) return;

    const deg2rad = (deg) => deg * (Math.PI/180);
    const getDistanciaKm = (lat1, lon1, lat2, lon2) => {
        const R = 6371; 
        const dLat = deg2rad(lat2 - lat1);
        const dLon = deg2rad(lon2 - lon1);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2); 
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
        return R * c;
    };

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

    const dataEntrada = encontrarMejorEstacion(posA);
    const dataSalida = encontrarMejorEstacion(posB);

    setEstacionEntrada(dataEntrada.estacion);
    setEstacionSalida(dataSalida.estacion);

    let estacionesTramo = [];
    if (dataEntrada.index <= dataSalida.index) {
        estacionesTramo = ESTACIONES_L4.slice(dataEntrada.index, dataSalida.index + 1);
    } else {
        estacionesTramo = ESTACIONES_L4.slice(dataSalida.index, dataEntrada.index + 1).reverse();
    }
    setRutaMetro(estacionesTramo);

    let tiempoCaminata1 = Math.ceil(dataEntrada.distancia / 0.083); if(tiempoCaminata1<1) tiempoCaminata1=1;
    let tiempoMetro = Math.ceil((estacionesTramo.length * 1.5)); 
    let tiempoCaminata2 = Math.ceil(dataSalida.distancia / 0.083); if(tiempoCaminata2<1) tiempoCaminata2=1;

    const totalMinutos = tiempoCaminata1 + 5 + tiempoMetro + tiempoCaminata2; 

    setInfoRuta({
        mensaje: `🚶 Camina a ${dataEntrada.estacion.name} (${tiempoCaminata1} min)
                  🚇 Metro a ${dataSalida.estacion.name} (${tiempoMetro} min)
                  🚶 Camina a destino (${tiempoCaminata2} min)
                  🏁 Total: ${totalMinutos} min`,
        color: '#27ae60'
    });
  };


  // --- LAYOUT PRINCIPAL ---
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '20px', height: '85vh', marginTop: '20px' }}>
      
      {/* PANEL IZQUIERDO */}
      <div style={{ 
          background: '#f8f9fa', 
          padding: '20px', 
          borderRadius: '10px', 
          border: '1px solid #ddd', 
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
      }}>
        <h2 style={{margin: 0, color: '#2c3e50', borderBottom: '2px solid #ddd', paddingBottom: '10px'}}>
            🚇 Control de Rutas
        </h2>

        {/* 1. BUSCADOR */}
        <section>
            <h4 style={{margin: '0 0 10px 0', color: '#444'}}>📍 Nueva Ruta</h4>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                <div style={{display: 'flex', gap: '5px'}}>
                    <input type="text" placeholder="Origen" value={busquedaOrigen} onChange={(e)=>setBusquedaOrigen(e.target.value)} style={{flex:1, padding:'8px'}} />
                    <button onClick={() => buscarLugar(busquedaOrigen, setOrigen)} style={{background:'#3498db', color:'white', border:'none', borderRadius:'4px', cursor:'pointer'}}>A</button>
                </div>
                <div style={{display: 'flex', gap: '5px'}}>
                    <input type="text" placeholder="Destino" value={busquedaDestino} onChange={(e)=>setBusquedaDestino(e.target.value)} style={{flex:1, padding:'8px'}} />
                    <button onClick={() => buscarLugar(busquedaDestino, setDestino)} style={{background:'#e74c3c', color:'white', border:'none', borderRadius:'4px', cursor:'pointer'}}>B</button>
                </div>
                <button onClick={() => calcularRutaInteligente()} disabled={!origen || !destino} 
                    style={{padding: '10px', background: '#2c3e50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold'}}>
                    Calcular Ruta
                </button>
            </div>
            {infoRuta && (
                <div style={{marginTop: '10px', padding: '10px', background: '#fff', borderLeft: '4px solid #27ae60', fontSize: '0.9em', color: '#333'}}>
                    {infoRuta.mensaje}
                </div>
            )}
        </section>

        {/* 2. GUARDAR RUTAS */}
        <section style={{borderTop: '1px solid #ccc', paddingTop: '10px'}}>
            <h4 style={{margin: '0 0 10px 0', color: '#444'}}>💾 Rutas Guardadas</h4>
            <div style={{display: 'flex', gap: '5px', marginBottom: '10px'}}>
                <input type="text" placeholder="Nombre de ruta actual" value={newRouteName} onChange={(e)=>setNewRouteName(e.target.value)} style={{flex:1, padding:'8px'}} />
                <button onClick={saveCurrentRoute} disabled={!infoRuta} style={{background: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}><Save size={16}/></button>
            </div>
            <div style={{maxHeight: '150px', overflowY: 'auto'}}>
                {savedRoutes.map(route => (
                    <div key={route.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '8px', marginBottom: '5px', borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
                        <span style={{fontSize: '0.9em', color: '#333'}}>{route.name}</span>
                        <div style={{display: 'flex', gap: '5px'}}>
                            <button onClick={() => loadRoute(route)} style={{background: 'none', border: 'none', cursor: 'pointer', color: '#3498db'}}><PlayCircle size={16}/></button>
                            <button onClick={() => deleteRoute(route.id)} style={{background: 'none', border: 'none', cursor: 'pointer', color: '#e74c3c'}}><Trash2 size={16}/></button>
                        </div>
                    </div>
                ))}
            </div>
        </section>

        {/* 3. PUNTOS FAVORITOS */}
        <section style={{borderTop: '1px solid #ccc', paddingTop: '10px'}}>
            <h4 style={{margin: '0 0 10px 0', color: '#444'}}>⭐ Puntos Favoritos</h4>
            <div style={{display: 'flex', gap: '5px', marginBottom: '10px'}}>
                <input type="text" placeholder="Nombre punto (Origen actual)" value={newPlaceName} onChange={(e)=>setNewPlaceName(e.target.value)} style={{flex:1, padding:'8px'}} />
                <button onClick={saveCurrentPlace} disabled={!origen} style={{background: '#f39c12', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}><Save size={16}/></button>
            </div>
            <div style={{maxHeight: '150px', overflowY: 'auto'}}>
                {savedPlaces.map(place => (
                    <div key={place.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '8px', marginBottom: '5px', borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
                        <span style={{fontSize: '0.9em', color: '#333'}}>{place.name}</span>
                        <div style={{display: 'flex', gap: '5px'}}>
                            <button onClick={() => {setOrigen([place.lat, place.lon]); setBusquedaOrigen(place.name)}} style={{background: 'none', border: 'none', cursor: 'pointer', color: '#3498db', fontSize: '0.8em'}}>Fijar A</button>
                            <button onClick={() => {setDestino([place.lat, place.lon]); setBusquedaDestino(place.name)}} style={{background: 'none', border: 'none', cursor: 'pointer', color: '#e74c3c', fontSize: '0.8em'}}>Fijar B</button>
                            <button onClick={() => deletePlace(place.id)} style={{background: 'none', border: 'none', cursor: 'pointer', color: '#e74c3c'}}><Trash2 size={16}/></button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
      </div>

      {/* MAPA DERECHO */}
      <div style={{ height: "100%", width: "100%", borderRadius: "10px", overflow: "hidden", border: "2px solid #2c3e50", position: 'relative' }}>
        <MapContainer center={[-33.51, -70.58]} zoom={11} style={{ height: "100%", width: "100%" }}>
          <TileLayer attribution='&copy; CARTO' url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
          
          {origen && <FlyToLocation center={origen} />}

          <Polyline positions={TRAZADO_COMPLETO} pathOptions={{color: '#BDC3C7', weight: 4}} />
          {ESTACIONES_L4.map((est, idx) => (
             <CircleMarker key={idx} center={est.coords} radius={3} pathOptions={{color: '#BDC3C7', fillColor: 'white', fillOpacity: 1}} />
          ))}

          {rutaMetro.length > 0 && (
              <>
                <Polyline positions={rutaMetro.map(e => e.coords)} pathOptions={{color: '#2ecc71', weight: 6}} />
                {rutaMetro.map((est, idx) => (
                    <CircleMarker key={`act-${idx}`} center={est.coords} radius={5} pathOptions={{color: '#27ae60', fillColor: '#2ecc71', fillOpacity: 1}}>
                        <Popup>🟢 {est.name}</Popup>
                    </CircleMarker>
                ))}
              </>
          )}

          {origen && estacionEntrada && <Polyline positions={[origen, estacionEntrada.coords]} pathOptions={{color: '#e67e22', dashArray: '10, 10'}} />}
          {destino && estacionSalida && <Polyline positions={[estacionSalida.coords, destino]} pathOptions={{color: '#e67e22', dashArray: '10, 10'}} />}

          {origen && <Marker position={origen}><Popup>Origen</Popup></Marker>}
          {destino && <Marker position={destino}><Popup>Destino</Popup></Marker>}
          
          {savedPlaces.map(p => (
              <Marker key={`p-${p.id}`} position={[p.lat, p.lon]} opacity={0.6}>
                  <Popup>⭐ {p.name}</Popup>
              </Marker>
          ))}

        </MapContainer>
      </div>
    </div>
  );
};

export default Mapa;