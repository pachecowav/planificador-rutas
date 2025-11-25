import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import 'leaflet/dist/leaflet.css';
import './Mapa.css'; // Importa los estilos oscuros
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { Trash2, Save, PlayCircle } from 'lucide-react'; 

let DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const ESTACIONES_L4 = [
    { name: "Tobalaba", coords: [-33.41734, -70.60199] },
    { name: "Cristóbal Colón", coords: [-33.42418, -70.59829] },
    { name: "Francisco Bilbao", coords: [-33.43135, -70.59410] },
    { name: "Príncipe de Gales", coords: [-33.43859, -70.58988] },
    { name: "Simón Bolívar", coords: [-33.44686, -70.58410] },
    { name: "Plaza Egaña", coords: [-33.45264, -70.57981] },
    { name: "Los Orientales", coords: [-33.46083, -70.57597] },
    { name: "Grecia", coords: [-33.46789, -70.57352] },
    { name: "Los Presidentes", coords: [-33.47647, -70.57864] },
    { name: "Quilín", coords: [-33.48394, -70.57931] },
    { name: "Las Torres", coords: [-33.49322, -70.58353] },
    { name: "Macul", coords: [-33.50150, -70.58825] },
    { name: "Vicuña Mackenna", coords: [-33.51733, -70.59792] },
    { name: "Vicente Valdés", coords: [-33.52517, -70.59756] },
    { name: "Rojas Magallanes", coords: [-33.53581, -70.59592] },
    { name: "Trinidad", coords: [-33.54453, -70.59464] },
    { name: "San José de la Estrella", coords: [-33.55397, -70.59250] },
    { name: "Los Quillayes", coords: [-33.56158, -70.59017] },
    { name: "Elisa Correa", coords: [-33.57097, -70.58814] },
    { name: "Hosp. Sótero del Río", coords: [-33.58239, -70.58528] },
    { name: "Protectora de la Infancia", coords: [-33.59325, -70.58219] },
    { name: "Las Mercedes", coords: [-33.60156, -70.57983] },
    { name: "Plaza de Puente Alto", coords: [-33.61058, -70.57625] }
];
const TRAZADO_COMPLETO = ESTACIONES_L4.map(e => e.coords);

function FlyToLocation({ center }) { const map = useMap(); if (center) map.flyTo(center, 13); return null; }

const Mapa = ({ user }) => {
  const { t } = useTranslation();
  const isGuest = user.username === 'invitado';

  const [origen, setOrigen] = useState(null);
  const [destino, setDestino] = useState(null);
  const [busquedaOrigen, setBusquedaOrigen] = useState("");
  const [busquedaDestino, setBusquedaDestino] = useState("");
  const [infoRuta, setInfoRuta] = useState(null);
  const [rutaMetro, setRutaMetro] = useState([]); 
  const [estacionEntrada, setEstacionEntrada] = useState(null);
  const [estacionSalida, setEstacionSalida] = useState(null);

  const [savedPlaces, setSavedPlaces] = useState([]);
  const [savedRoutes, setSavedRoutes] = useState([]);
  const [newPlaceName, setNewPlaceName] = useState("");
  const [newRouteName, setNewRouteName] = useState("");

  useEffect(() => {
    if (!isGuest) { fetchPlaces(); fetchRoutes(); } 
    else { setSavedPlaces([]); setSavedRoutes([]); }
  }, [user]);

  const fetchPlaces = async () => { try { const res = await axios.get(`http://localhost:3000/api/places?userId=${user.id}`); setSavedPlaces(res.data.data); } catch(e) {} };
  const fetchRoutes = async () => { try { const res = await axios.get(`http://localhost:3000/api/myroutes?userId=${user.id}`); setSavedRoutes(res.data.data); } catch(e) {} };

  const saveCurrentPlace = async () => {
    if (!origen) return alert(t('alerts.fix_origin_first'));
    if (!newPlaceName) return alert(t('alerts.write_name'));
    if (!window.confirm(`${t('alerts.confirm_save_place_title')}\n🏷️: ${newPlaceName}`)) return;
    if (isGuest) { setSavedPlaces([...savedPlaces, { id: Date.now(), name: newPlaceName, lat: origen[0], lon: origen[1] }]); alert("✅ Temp Saved"); } 
    else { try { await axios.post('http://localhost:3000/api/places', { userId: user.id, name: newPlaceName, lat: origen[0], lon: origen[1] }); fetchPlaces(); alert(t('alerts.success_place')); } catch (e) { alert("Error DB"); } }
    setNewPlaceName("");
  };

  const saveCurrentRoute = async () => {
    if (!origen || !destino) return alert(t('alerts.fix_both'));
    if (!newRouteName) return alert(t('alerts.write_name'));
    if (!window.confirm(`${t('alerts.confirm_save_route_title')}\n🛣️: ${newRouteName}`)) return;
    if (isGuest) { setSavedRoutes([...savedRoutes, { id: Date.now(), name: newRouteName, origin_lat: origen[0], origin_lon: origen[1], dest_lat: destino[0], dest_lon: destino[1] }]); alert("✅ Temp Saved"); } 
    else { try { await axios.post('http://localhost:3000/api/myroutes', { userId: user.id, name: newRouteName, origin_lat: origen[0], origin_lon: origen[1], dest_lat: destino[0], dest_lon: destino[1] }); fetchRoutes(); alert(t('alerts.success_route')); } catch (e) { alert("Error DB"); } }
    setNewRouteName("");
  };

  const deletePlace = async (id) => {
    if(!window.confirm(t('alerts.confirm_delete_place'))) return;
    if (isGuest) setSavedPlaces(savedPlaces.filter(p => p.id !== id));
    else { await axios.delete(`http://localhost:3000/api/places/${id}`); fetchPlaces(); }
  };
  const deleteRoute = async (id) => {
    if(!window.confirm(t('alerts.confirm_delete_route'))) return;
    if (isGuest) setSavedRoutes(savedRoutes.filter(r => r.id !== id));
    else { await axios.delete(`http://localhost:3000/api/myroutes/${id}`); fetchRoutes(); }
  };
  const loadRoute = (route) => { setOrigen([route.origin_lat, route.origin_lon]); setDestino([route.dest_lat, route.dest_lon]); setTimeout(() => calcularRutaInteligente([route.origin_lat, route.origin_lon], [route.dest_lat, route.dest_lon]), 100); };
  
  const buscarLugar = async (texto, setPosicion) => {
    if (!texto) return;
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${texto}&countrycodes=cl&format=json&limit=1`;
      const response = await axios.get(url);
      if (response.data && response.data.length > 0) { setPosicion([parseFloat(response.data[0].lat), parseFloat(response.data[0].lon)]); } 
      else { alert(t('alerts.not_found')); }
    } catch (err) {}
  };

  const calcularRutaInteligente = (posA = origen, posB = destino) => {
    if (!posA || !posB) return;
    const deg2rad = (deg) => deg * (Math.PI/180);
    const getDistanciaKm = (lat1, lon1, lat2, lon2) => { const R = 6371; const dLat = deg2rad(lat2 - lat1); const dLon = deg2rad(lon2 - lon1); const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2); const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); return R * c; };
    const encontrarMejorEstacion = (miPosicion) => { let mejorEstacion = null; let menorDistancia = Infinity; let mejorIndice = -1; ESTACIONES_L4.forEach((estacion, index) => { const dist = getDistanciaKm(miPosicion[0], miPosicion[1], estacion.coords[0], estacion.coords[1]); if (dist < menorDistancia) { menorDistancia = dist; mejorEstacion = estacion; mejorIndice = index; } }); return { estacion: mejorEstacion, distancia: menorDistancia, index: mejorIndice }; };
    
    const dataEntrada = encontrarMejorEstacion(posA);
    const dataSalida = encontrarMejorEstacion(posB);
    setEstacionEntrada(dataEntrada.estacion);
    setEstacionSalida(dataSalida.estacion);
    
    let estacionesTramo = [];
    if (dataEntrada.index <= dataSalida.index) { estacionesTramo = ESTACIONES_L4.slice(dataEntrada.index, dataSalida.index + 1); } 
    else { estacionesTramo = ESTACIONES_L4.slice(dataSalida.index, dataEntrada.index + 1).reverse(); }
    setRutaMetro(estacionesTramo);
    
    let tiempoCaminata1 = Math.ceil(dataEntrada.distancia / 0.083); if(tiempoCaminata1<1) tiempoCaminata1=1;
    let tiempoMetro = Math.ceil((estacionesTramo.length * 1.5)); 
    let tiempoCaminata2 = Math.ceil(dataSalida.distancia / 0.083); if(tiempoCaminata2<1) tiempoCaminata2=1;
    const totalMinutos = tiempoCaminata1 + 5 + tiempoMetro + tiempoCaminata2; 
    setInfoRuta({ mensaje: `${t('results.walk_to')} ${dataEntrada.estacion.name} (${tiempoCaminata1} ${t('results.min')})\n${t('results.metro_to')} ${dataSalida.estacion.name} (${tiempoMetro} ${t('results.min')})\n${t('results.walk_dest')} (${tiempoCaminata2} ${t('results.min')})\n${t('results.total')}: ${totalMinutos} ${t('results.min')}`, color: 'var(--accent-green)' });
  };

  return (
    <div className="dashboard-container">
      {/* PANEL CONTROL */}
      <div className="panel-control">
        <h2 className="panel-header">🚇 {t('panel.title')}</h2>
        
        <section>
            <h4 className="section-title">{t('panel.section_new')}</h4>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                <div style={{display: 'flex', gap: '5px'}}>
                    <input type="text" className="input-dark" placeholder={t('panel.origin')} value={busquedaOrigen} onChange={(e)=>setBusquedaOrigen(e.target.value)} />
                    <button onClick={() => buscarLugar(busquedaOrigen, setOrigen)} className="btn-icon btn-blue">{t('panel.btn_fix_a')}</button>
                </div>
                <div style={{display: 'flex', gap: '5px'}}>
                    <input type="text" className="input-dark" placeholder={t('panel.destination')} value={busquedaDestino} onChange={(e)=>setBusquedaDestino(e.target.value)} />
                    <button onClick={() => buscarLugar(busquedaDestino, setDestino)} className="btn-icon btn-red">{t('panel.btn_fix_b')}</button>
                </div>
                <button onClick={() => calcularRutaInteligente()} disabled={!origen || !destino} 
                    style={{padding: '12px', background: 'var(--primary-color)', color: 'var(--bg-panel)', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '5px'}}>
                    {t('panel.calc_btn')}
                </button>
            </div>
            {infoRuta && <div className="result-box" style={{borderLeft: `4px solid ${infoRuta.color}`}}>{infoRuta.mensaje}</div>}
        </section>

        <section style={{borderTop: '1px solid var(--border-color)', paddingTop: '10px'}}>
            <h4 className="section-title">{t('panel.section_saved')} {isGuest && <small style={{color: 'var(--accent-blue)'}}>(Temp)</small>}</h4>
            <div style={{display: 'flex', gap: '5px', marginBottom: '10px'}}>
                <input type="text" className="input-dark" placeholder={t('panel.save_route_ph')} value={newRouteName} onChange={(e)=>setNewRouteName(e.target.value)} />
                <button onClick={saveCurrentRoute} disabled={!infoRuta} className="btn-icon btn-green"><Save size={16}/></button>
            </div>
            <div style={{maxHeight: '150px', overflowY: 'auto'}}>
                {savedRoutes.map(route => (
                    <div key={route.id} className="list-item">
                        <span style={{fontSize: '0.9em'}}>{route.name}</span>
                        <div style={{display: 'flex', gap: '5px'}}>
                            <button onClick={() => loadRoute(route)} className="btn-icon" style={{color: 'var(--accent-blue)'}}><PlayCircle size={18}/></button>
                            <button onClick={() => deleteRoute(route.id)} className="btn-icon" style={{color: 'var(--accent-red)'}}><Trash2 size={18}/></button>
                        </div>
                    </div>
                ))}
            </div>
        </section>

        <section style={{borderTop: '1px solid var(--border-color)', paddingTop: '10px'}}>
            <h4 className="section-title">{t('panel.section_favorites')} {isGuest && <small style={{color: 'var(--accent-blue)'}}>(Temp)</small>}</h4>
            <div style={{display: 'flex', gap: '5px', marginBottom: '10px'}}>
                <input type="text" className="input-dark" placeholder={t('panel.save_place_ph')} value={newPlaceName} onChange={(e)=>setNewPlaceName(e.target.value)} />
                <button onClick={saveCurrentPlace} disabled={!origen} className="btn-icon btn-yellow"><Save size={16}/></button>
            </div>
            <div style={{maxHeight: '150px', overflowY: 'auto'}}>
                {savedPlaces.map(place => (
                    <div key={place.id} className="list-item">
                        <span style={{fontSize: '0.9em'}}>{place.name}</span>
                        <div style={{display: 'flex', gap: '5px'}}>
                            <button onClick={() => {setOrigen([place.lat, place.lon]); setBusquedaOrigen(place.name)}} className="btn-icon" style={{color: 'var(--accent-blue)', fontSize: '0.8em'}}>A</button>
                            <button onClick={() => {setDestino([place.lat, place.lon]); setBusquedaDestino(place.name)}} className="btn-icon" style={{color: 'var(--accent-red)', fontSize: '0.8em'}}>B</button>
                            <button onClick={() => deletePlace(place.id)} className="btn-icon" style={{color: 'var(--accent-red)'}}><Trash2 size={16}/></button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
      </div>

      {/* MAPA */}
      <div className="mapa-wrapper">
        <MapContainer center={[-33.51, -70.58]} zoom={11} style={{ height: "100%", width: "100%" }}>
          <TileLayer attribution='&copy; CARTO' url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
          {origen && <FlyToLocation center={origen} />}
          <Polyline positions={TRAZADO_COMPLETO} pathOptions={{color: '#BDC3C7', weight: 4}} />
          {ESTACIONES_L4.map((est, idx) => (<CircleMarker key={idx} center={est.coords} radius={3} pathOptions={{color: '#BDC3C7', fillColor: 'white', fillOpacity: 1}} />))}
          {rutaMetro.length > 0 && (<><Polyline positions={rutaMetro.map(e => e.coords)} pathOptions={{color: '#2ecc71', weight: 6}} />{rutaMetro.map((est, idx) => (<CircleMarker key={`act-${idx}`} center={est.coords} radius={5} pathOptions={{color: '#27ae60', fillColor: '#2ecc71', fillOpacity: 1}}><Popup>🟢 {est.name}</Popup></CircleMarker>))}</>)}
          {origen && estacionEntrada && <Polyline positions={[origen, estacionEntrada.coords]} pathOptions={{color: '#e67e22', dashArray: '10, 10'}} />}
          {destino && estacionSalida && <Polyline positions={[estacionSalida.coords, destino]} pathOptions={{color: '#e67e22', dashArray: '10, 10'}} />}
          {origen && <Marker position={origen}><Popup>{t('panel.origin')}</Popup></Marker>}
          {destino && <Marker position={destino}><Popup>{t('panel.destination')}</Popup></Marker>}
          {savedPlaces.map(p => (<Marker key={`p-${p.id}`} position={[p.lat, p.lon]} opacity={0.6}><Popup>⭐ {p.name}</Popup></Marker>))}
        </MapContainer>
      </div>
    </div>
  );
};

export default Mapa;