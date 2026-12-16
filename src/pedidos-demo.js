// Datos ficticios del demo. No se transmiten a un servidor.
export const CLAVE_PEDIDOS = 'mychef.pedidos-demo.v1';
export const METODOS_PAGO = Object.freeze({efectivo:'Efectivo de prueba',tarjeta:'Tarjeta de prueba'});
export const ENVIO_DEMO=35;
export function costoEnvio(modo,items){return modo==='domicilio'&&items.length>0?ENVIO_DEMO:0;}
export const ESTADOS = ['Recibido', 'En preparación', 'Entregado'];
const MODOS = ['recoger', 'domicilio'];
const LIMITE = 100;
const entero = (n,m,M) => Number.isInteger(n) && n>=m && n<=M;

function lineaValida(item) {
  return item && typeof item.nombre==='string' && item.nombre.length>0 && item.nombre.length<=90
    && entero(item.cantidad,1,99) && entero(item.precio,1,99999);
}
function pedidoValido(p) {
  return p && /^MC-[0-9A-F]{8}$/.test(p.folio) && MODOS.includes(p.modo)
    && (p.pago==null || Object.hasOwn(METODOS_PAGO,p.pago))
    && (p.envio==null || entero(p.envio,0,99999))
    && entero(p.estado,0,2) && Number.isFinite(Date.parse(p.fecha))
    && Array.isArray(p.items) && p.items.length>0 && p.items.length<=30 && p.items.every(lineaValida);
}
export function leerPedidos(storage) {
  const raw=storage.getItem(CLAVE_PEDIDOS);
  if(raw===null) return [];
  const pedidos=JSON.parse(raw);
  if(!Array.isArray(pedidos) || !pedidos.every(pedidoValido)) throw new Error('Archivo demo dañado');
  return pedidos;
}
export function totalPedido(pedido) {
  return pedido.items.reduce((s,item)=>s+item.precio*item.cantidad,0)+(pedido.envio??0);
}
export function crearPedido(storage, modo, items, nuevoId=()=>crypto.randomUUID().slice(0,8).toUpperCase(), ahora=()=>new Date(), pago=null) {
  const anteriores=leerPedidos(storage);
  if(anteriores.length>=LIMITE) throw new Error('Se alcanzó el límite de 100 pedidos de prueba.');
  const folio='MC-'+nuevoId();
  if(anteriores.some(p=>p.folio===folio)) throw new Error('El folio ya existe.');
  const pedido={folio,modo,items,estado:0,fecha:ahora().toISOString(),envio:costoEnvio(modo,items??[]),...(pago==null?{}:{pago})};
  if(!pedidoValido(pedido)) throw new Error('Pedido no válido.');
  storage.setItem(CLAVE_PEDIDOS,JSON.stringify([pedido,...anteriores]));
  return pedido;
}
export function avanzarPedido(storage,folio,estadoVisto) {
  const anteriores=leerPedidos(storage);
  const pedido=anteriores.find(p=>p.folio===folio);
  if(!pedido || pedido.estado!==estadoVisto || pedido.estado>=ESTADOS.length-1) return anteriores;
  const siguientes=anteriores.map(p=>p.folio===folio?{...p,estado:p.estado+1}:p);
  storage.setItem(CLAVE_PEDIDOS,JSON.stringify(siguientes));
  return siguientes;
}
export function limpiarPedidos(storage) { storage.removeItem(CLAVE_PEDIDOS); }
