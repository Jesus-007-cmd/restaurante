// Exclusivamente para la demostración local. No procesa dinero ni notificaciones externas.
export const CLAVE_RESERVAS='mychef.reservas-demo.v1';
export const CAPACIDAD=4;
export const APARTADO=200;
export const HORARIOS=['13:00','14:00','15:00','18:00','19:00','20:00'];
export const TRES_HORAS=3*60*60*1000;
const inicial=()=>({reservas:[],espera:[],avisos:[]});
export function leerReservas(storage){
 const raw=storage.getItem(CLAVE_RESERVAS);
 if(raw===null)return inicial();
 const v=JSON.parse(raw);
 if(!v||!['reservas','espera','avisos'].every(k=>Array.isArray(v[k])))throw Error('No se pudo leer la demo de mesas.');
 return v;
}
const grabar=(storage,v)=>{storage.setItem(CLAVE_RESERVAS,JSON.stringify(v));return v;};
const fechaHora=(d,h)=>new Date(d+'T'+h+':00').getTime();
function validarHorario(d,h,ahora){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!HORARIOS.includes(h)||!(fechaHora(d,h)>ahora))throw Error('Elige una fecha y un horario futuros.');
}
const mismo=(r,d,h)=>r.dia===d&&r.hora===h;
const id=()=>crypto.randomUUID().slice(0,8).toUpperCase();
export function disponibles(v,d,h){
 return Array.from({length:CAPACIDAD},(_,i)=>i+1).filter(m=>!v.reservas.some(r=>mismo(r,d,h)&&r.mesa===m&&r.estado==='activa'));
}
export function resultadoCancelacion(r,ahora=Date.now()){
 const diferencia=fechaHora(r.dia,r.hora)-ahora;
 return diferencia<=0?'vencida':diferencia>=TRES_HORAS?'integral':'espera';
}
export function reservar(storage,{dia,hora,personas,folioReemplazo=''},ahora=Date.now(),nuevoId=id){
 validarHorario(dia,hora,ahora);
 if(!Number.isInteger(personas)||personas<1||personas>6)throw Error('Elige de una a seis personas.');
 const v=leerReservas(storage);
 if(v.reservas.length>=120)throw Error('Esta demo ya tiene 120 reservas de prueba.');
 const libres=disponibles(v,dia,hora);
 if(!libres.length)throw Error('No quedan mesas. Puedes anotarte para recibir un aviso local.');
 const reemplazable=r=>mismo(r,dia,hora)&&r.estado==='cancelada'&&r.reembolso==='pendiente'&&libres.includes(r.mesa);
 const codigo=folioReemplazo.trim().toUpperCase();
 const anterior=codigo?v.reservas.find(r=>r.folio===codigo&&reemplazable(r)):[...v.reservas].reverse().find(reemplazable);
 if(codigo&&!anterior)throw Error('Ese folio no tiene un apartado pendiente para este horario en este navegador.');
 const folio='MT-'+nuevoId();
 if(v.reservas.some(r=>r.folio===folio))throw Error('Intenta generar la reserva de nuevo.');
 const reserva={folio,dia,hora,personas,mesa:anterior?.mesa??libres[0],estado:'activa',apartado:APARTADO,reembolso:null};
 if(anterior){
  anterior.reembolso='devuelto_por_reemplazo';anterior.reemplazo=folio;
  v.avisos.unshift({tipo:'reembolso',dia,hora,folio:anterior.folio,monto:anterior.apartado});
 }
 v.espera=v.espera.filter(x=>!mismo(x,dia,hora));
 v.reservas.unshift(reserva);
 grabar(storage,v);
 return {v,reserva};
}
export function inscribirEspera(storage,dia,hora,ahora=Date.now()){
 validarHorario(dia,hora,ahora);
 const v=leerReservas(storage);
 if(disponibles(v,dia,hora).length)throw Error('Todavía hay mesas para ese horario.');
 if(!v.espera.some(x=>mismo(x,dia,hora)))v.espera.unshift({dia,hora});
 return grabar(storage,v);
}
export function cancelarMesa(storage,folio,ahora=Date.now()){
 const v=leerReservas(storage);
 const r=v.reservas.find(x=>x.folio===folio);
 if(!r||r.estado!=='activa')throw Error('Esa reserva ya no está activa.');
 const politica=resultadoCancelacion(r,ahora);
 if(politica==='vencida')throw Error('Ya pasó la hora de la reserva.');
 r.estado='cancelada';
 r.reembolso=politica==='integral'?'devuelto_anticipado':'pendiente';
 if(v.espera.some(x=>mismo(x,r.dia,r.hora))){
  v.avisos.unshift({tipo:'disponible',dia:r.dia,hora:r.hora,mesa:r.mesa});
  v.espera=v.espera.filter(x=>!mismo(x,r.dia,r.hora));
 }
 return grabar(storage,v);
}
