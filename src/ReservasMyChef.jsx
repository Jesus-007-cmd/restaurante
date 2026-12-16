import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {APARTADO,CAPACIDAD,CLAVE_RESERVAS,HORARIOS,cancelarMesa,disponibles,inscribirEspera,leerReservas,reservar,resultadoCancelacion} from './reservas-demo.js';

const hoy=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const fecha=d=>d.split('-').reverse().join('/');
const dinero=n=>'$'+n+' MXN';
const devolucion={devuelto_anticipado:'Apartado devuelto por aviso de al menos 3 horas',devuelto_por_reemplazo:'Apartado devuelto completo: otra reserva ocupó la mesa',pendiente:'Apartado pendiente: se devuelve completo si se vuelve a reservar esa mesa y horario'};
const vacio={reservas:[],espera:[],avisos:[]};
export function ReservasMyChef(){
 const [datos,setDatos]=useState(vacio),[dia,setDia]=useState(''),[hora,setHora]=useState(''),[personas,setPersonas]=useState('2');
 const [folio,setFolio]=useState(''),[confirmar,setConfirmar]=useState(''),[mensaje,setMensaje]=useState(null);
 const [horaFlujo,setHoraFlujo]=useState(Date.now);
 const s=()=>window.localStorage;
 useEffect(()=>{
  const cargar=()=>{try{setDatos(leerReservas(s()));}catch{setMensaje({error:true,texto:'No se pudo leer la demo de mesas en este navegador.'});}};
  const cambios=e=>{if(e.key===CLAVE_RESERVAS||e.key===null)cargar();};
  const reloj=setInterval(()=>setHoraFlujo(Date.now()),1000);
  cargar();window.addEventListener('storage',cambios);
  return ()=>{clearInterval(reloj);window.removeEventListener('storage',cambios);};
 },[]);
 const elegido=dia&&hora, quedan=elegido?disponibles(datos,dia,hora).length:null;
 const futuro=elegido&&new Date(dia+'T'+hora+':00').getTime()>horaFlujo;
 const esperar=datos.espera.some(x=>x.dia===dia&&x.hora===hora);
 function operar(fn){try{fn();}catch(e){setMensaje({error:true,texto:e.message||'No se pudo guardar el cambio.'});}}
 function enviar(e){
  e.preventDefault();
  operar(()=>{
   const {v,reserva}=reservar(s(),{dia,hora,personas:Number(personas),folioReemplazo:folio});
   setDatos(v);setFolio('');setMensaje({texto:'Reserva '+reserva.folio+' guardada: mesa '+reserva.mesa+'. Sin cargo.'});
  });
 }
 return <>
  <section className="mc-banner"><p className="mc-kicker">MESAS · DEMO LOCAL</p><h1>Reservar mesa.</h1><p>Prueba disponibilidad, lista de espera y devolución de un apartado ficticio.</p></section>
  <section className="mc-feature mc-track" aria-label="Reservas y avisos de prueba">
   <p className="mc-demo-note">Los avisos y reservas se guardan solo en este navegador; no se envían ni se sincronizan. No se realiza ningún cobro ni devolución real.</p>
   <article className="mc-track-card">
    <h2>Elige un horario</h2>
    <p>El apartado de ejemplo es de {dinero(APARTADO)}. Si cancelas al menos 3 horas antes, vuelve completo. Si cancelas más tarde, se devuelve completo solo si otra reserva ocupa la misma mesa y horario. Este ejemplo no es una política comercial.</p>
    <form onSubmit={enviar} className="mc-reserva-form">
     <label>Fecha<input type="date" min={hoy()} required value={dia} onChange={e=>{setDia(e.target.value);setMensaje(null);}}/></label>
     <label>Hora<select required value={hora} onChange={e=>{setHora(e.target.value);setMensaje(null);}}><option value="">Selecciona</option>{HORARIOS.map(h=><option key={h}>{h}</option>)}</select></label>
     <label>Personas<select value={personas} onChange={e=>setPersonas(e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
     <label>Folio de reemplazo (opcional)<input type="text" placeholder="MT-…" maxLength={11} value={folio} onChange={e=>setFolio(e.target.value)} autoComplete="off"/></label>
     <p className="mc-demo-note mc-reserva-fila">Si conseguiste a alguien que tomará tu lugar, puede usar el folio de tu cancelación en este navegador y reservar el mismo horario.</p>
     {elegido&&<p className="mc-reserva-fila" role="status">{futuro?quedan+' de '+CAPACIDAD+' mesas disponibles.':'Este horario ya pasó.'} {futuro&&quedan===1?'Última mesa.':''}</p>}
     {futuro&&quedan===0?<button type="button" disabled={esperar} className="mc-outline" onClick={()=>operar(()=>{setDatos(inscribirEspera(s(),dia,hora));setMensaje({texto:'Te anotaste en la lista de espera de este navegador.'});})}>{esperar?'En lista de espera':'Avísame si se libera una mesa'}</button>:
      <button className="mc-button" type="submit" disabled={!futuro}>Reservar de prueba</button>}
    </form>
    {mensaje&&<p className="mc-result mc-pago-registrado" role={mensaje.error?'alert':'status'}>{mensaje.texto}</p>}
   </article>
   <article className="mc-track-card" id="avisos-mesas">
    <h2>Avisos locales <span aria-hidden="true">•</span> {datos.avisos.length}</h2>
    {!datos.avisos.length&&<p>Aquí verás cuando se libere una mesa para un horario en espera o se simule una devolución por reemplazo.</p>}
    <ul>{datos.avisos.map((a,i)=><li key={i}>{a.tipo==='disponible'?<>Se liberó una mesa el {fecha(a.dia)} a las {a.hora}. {disponibles(datos,a.dia,a.hora).length>0&&new Date(a.dia+'T'+a.hora+':00').getTime()>horaFlujo&&<button className="mc-textlink mc-clear" type="button" onClick={()=>{setDia(a.dia);setHora(a.hora);setMensaje({texto:'Horario seleccionado. Completa el formulario para reservar.'});document.querySelector('.mc-reserva-form input')?.focus();}}>Elegir horario</button>}</>:<>Apartado de {dinero(a.monto)} devuelto en la demo al folio {a.folio} porque otra reserva ocupó la mesa.</>}</li>)}</ul>
   </article>
   {datos.reservas.map(r=>{
    const regla=resultadoCancelacion(r,horaFlujo);
    return <article className="mc-track-card" key={r.folio} aria-labelledby={r.folio}>
      <h2 id={r.folio}>Reserva {r.folio}</h2><p>{fecha(r.dia)} · {r.hora} · Mesa {r.mesa} · {r.personas} persona{r.personas===1?'':'s'}</p>
      <p>{r.estado==='cancelada'?'Cancelada':regla==='vencida'?'Horario transcurrido':'Activa'} · Apartado ficticio: {dinero(r.apartado)}.</p>
      {r.reembolso&&<p className="mc-result">{devolucion[r.reembolso]}.</p>}
      {r.estado==='activa'&&regla!=='vencida'&&(confirmar===r.folio?<div>
        <p>{regla==='integral'?'Se devolverá el apartado ficticio completo.':'La mesa quedará libre; el apartado solo se devolverá si alguien ocupa tu lugar.'}</p>
        <button type="button" className="mc-button" onClick={()=>operar(()=>{setDatos(cancelarMesa(s(),r.folio));setConfirmar('');setMensaje({texto:'Cancelación simulada registrada.'});})}>Confirmar cancelación</button>{' '}
        <button type="button" className="mc-outline" onClick={()=>setConfirmar('')}>Conservar reserva</button>
      </div>:<button type="button" className="mc-outline" onClick={()=>setConfirmar(r.folio)}>Cancelar reserva de prueba</button>)}
    </article>;
   })}
   <Link to="/Comidas" className="mc-textlink">← Volver al menú</Link>
  </section>
 </>;
}
