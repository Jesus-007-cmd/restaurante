import assert from 'node:assert/strict';
import {test} from 'node:test';
import {avanzarPedido,crearPedido,leerPedidos,limpiarPedidos,totalPedido,CLAVE_PEDIDOS} from './pedidos-demo.js';
function mock(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
const pozoles=[{nombre:'Pozole mexicano',cantidad:2,precio:80}];
const folio=()=> '12AB7890';
test('registra una vez, conserva folio y total y permite avanzar sin repetir cambios',()=>{
 const db=mock();const p=crearPedido(db,'recoger',pozoles,folio);
 assert.equal(p.estado,0);assert.equal(totalPedido(p),160);assert.equal(leerPedidos(db).length,1);
 assert.equal(avanzarPedido(db,p.folio,0)[0].estado,1);
 assert.equal(avanzarPedido(db,p.folio,0)[0].estado,1);
 assert.equal(avanzarPedido(db,p.folio,1)[0].estado,2);
 assert.equal(avanzarPedido(db,p.folio,2)[0].estado,2);
 assert.equal(leerPedidos(db)[0].folio,p.folio);
});
test('no registra reservas ni registros vacíos ni duplica por folio',()=>{
 const db=mock();
 assert.throws(()=>crearPedido(db,'mesa',pozoles,folio));
 assert.throws(()=>crearPedido(db,'recoger',[],folio));
 crearPedido(db,'recoger',pozoles,folio);
 assert.throws(()=>crearPedido(db,'recoger',pozoles,folio));
 assert.equal(leerPedidos(db).length,1);
});
test('reinicio solo borra esta clave y no oculta fallas al guardar',()=>{
 const db=mock();db.setItem('otra-cosa','intacta');
 crearPedido(db,'domicilio',pozoles,folio);
 limpiarPedidos(db);assert.equal(db.getItem('otra-cosa'),'intacta');
 assert.deepEqual(leerPedidos(db),[]);
 db.setItem=()=>{throw new Error('Storage lleno');};assert.throws(()=>crearPedido(db,'recoger',pozoles,folio));
 assert.equal(db.getItem(CLAVE_PEDIDOS),null);
});

test('método de pago ficticio se guarda sin cambiar los pedidos anteriores',()=>{
 const db=mock();const primero=crearPedido(db,'recoger',pozoles,folio);
 const segundo=crearPedido(db,'domicilio',pozoles,()=> '0987ABCD',undefined,'tarjeta');
 assert.equal(segundo.pago,'tarjeta');assert.equal(leerPedidos(db)[1].pago,undefined);
 assert.equal(primero.estado,0);assert.equal(totalPedido(segundo),195);
 assert.throws(()=>crearPedido(db,'recoger',pozoles,()=> 'AABBCCDD',undefined,'real'));
 assert.equal(leerPedidos(db).length,2);
});
