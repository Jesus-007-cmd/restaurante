import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {avanzarPedido, CLAVE_PEDIDOS, limpiarPedidos, leerPedidos, ESTADOS, METODOS_PAGO, totalPedido} from './pedidos-demo.js';

const pesos=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0});
const fecha=new Intl.DateTimeFormat('es-MX',{dateStyle:'medium',timeStyle:'short'});
const acciones=['Poner en preparación','Marcar como entregado'];
const acceso='No se pudo acceder al historial de este navegador. Puedes intentar de nuevo o reiniciar la demo.';

function TarjetaPedido({pedido, avanzar}) {
  const {folio,modo,items,estado}=pedido;
  return <article className="mc-track-card" aria-labelledby={folio}>
    <div className="mc-track-top">
      <div><p className="mc-kicker">{modo==='recoger'?'PARA RECOGER':'A DOMICILIO'} · DEMO</p>
        <h2 id={folio}>Pedido {folio}</h2><time dateTime={pedido.fecha}>{fecha.format(new Date(pedido.fecha))}</time></div>
      <strong>{pesos.format(totalPedido(pedido))} MXN</strong>
    </div>
    {pedido.pago && <p className="mc-demo-note mc-pago-registrado">Método simulado: {METODOS_PAGO[pedido.pago]}. Sin cargo.</p>}
    <ol className="mc-timeline" aria-label="Estado del pedido">
      {ESTADOS.map((nombre,i)=><li key={nombre} aria-current={i===estado?'step':undefined} data-pasado={i<estado}>
        <span aria-hidden="true">{i<estado?'✓':i+1}</span>{nombre}
      </li>)}
    </ol>
    {pedido.envio>0 && <p className="mc-demo-note">El total incluye {pesos.format(pedido.envio)} MXN de envío de ejemplo.</p>}
    <ul className="mc-basket">{items.map((linea,i)=><li key={i}><span>{linea.cantidad} × {linea.nombre}</span><strong>{pesos.format(linea.cantidad*linea.precio)}</strong></li>)}</ul>
    {estado<ESTADOS.length-1 && <button className="mc-button" type="button" onClick={()=>avanzar(folio,estado)}>{acciones[estado]}</button>}
  </article>;
}
export function SeguimientoPedidos() {
  const [pedidos,setPedidos]=useState([]);
  const [error,setError]=useState('');
  const [aviso,setAviso]=useState('');
  const [confirmar,setConfirmar]=useState(false);
  const cargar=()=>{
    try { setPedidos(leerPedidos(window.localStorage));setError(''); }
    catch {setError(acceso);}
  };
  useEffect(()=>{
    cargar();
    const sincronizar=e=>{if(e.key===CLAVE_PEDIDOS||e.key===null)cargar();};
    window.addEventListener('storage',sincronizar);
    return ()=>window.removeEventListener('storage',sincronizar);
  },[]);
  function avanzar(folio,estado){
    try {
      const actual=avanzarPedido(window.localStorage,folio,estado);
      setPedidos(actual);setError('');
      const p=actual.find(p=>p.folio===folio);
      if(p)setAviso(folio+': '+ESTADOS[p.estado]+'.');
    } catch {setError('No se pudo guardar el cambio de estado.');}
  }
  function reiniciar(){
    try {limpiarPedidos(window.localStorage);setPedidos([]);setConfirmar(false);setError('');setAviso('Se borraron los pedidos de prueba de este navegador.');}
    catch {setError('No se pudo borrar el historial local.');}
  }
  return <>
    <section className="mc-banner"><p className="mc-kicker">VISTA DEL EQUIPO · SIMULACIÓN</p><h1>Seguimiento de pedidos.</h1>
      <p>Crea un pedido desde el menú y cambia su estado aquí, sin volverlo a capturar.</p></section>
    <section className="mc-feature mc-track" aria-label="Pedidos guardados en tu navegador">
      <div className="mc-track-toolbar">
        <p className="mc-demo-note">Solo se guarda en este navegador. No se comparte con otros teléfonos y no se envían pedidos, mensajes ni cobros.</p>
        <Link className="mc-outline" to="/Comidas">Ir al menú ↗</Link>
      </div>
      <p role="status" className="mc-track-status">{aviso}</p>
      {error && <p role="alert" className="mc-result">{error}</p>}
      {!pedidos.length && !error && <div className="mc-track-card"><h2>Aún no hay pedidos de prueba</h2><p>Prueba con dos pozoles, guarda el pedido y vuelve para ver cómo avanza.</p></div>}
      {pedidos.map(p=><TarjetaPedido key={p.folio} pedido={p} avanzar={avanzar}/>)}
      {(pedidos.length>0||error) && <div className="mc-track-toolbar">
        {!confirmar ? <button className="mc-textlink mc-clear" type="button" onClick={()=>setConfirmar(true)}>Reiniciar demo</button> : <>
          <p>¿Borrar solo los pedidos de prueba de este navegador?</p>
          <button className="mc-outline" type="button" onClick={()=>setConfirmar(false)}>Cancelar</button>
          <button className="mc-button" type="button" onClick={reiniciar}>Borrar pedidos de prueba</button>
        </>}
      </div>}
    </section>
  </>;
}
