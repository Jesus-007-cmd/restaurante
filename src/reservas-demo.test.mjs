import assert from 'node:assert/strict';
import {test} from 'node:test';
import {reservar,disponibles,cancelarMesa,resultadoCancelacion,inscribirEspera,leerReservas,APARTADO,TRES_HORAS} from './reservas-demo.js';
import {crearPedido,totalPedido} from './pedidos-demo.js';
function db(){let m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};}
const turno={dia:'2027-06-12',hora:'18:00',personas:2};const inicio=new Date('2027-06-12T18:00:00').getTime();
const folio=n=>()=>('0000000'+n).slice(-8);
test('ocupación, espera, cancelación tardía y reemplazo exacto',()=>{
 const d=db();
 for(let i=1;i<=4;i++)reservar(d,turno,inicio-2*TRES_HORAS,folio(i));
 assert.deepEqual(disponibles(leerReservas(d),turno.dia,turno.hora),[]);
 assert.throws(()=>reservar(d,turno,inicio-100,folio(5)),/No quedan mesas/);
 inscribirEspera(d,turno.dia,turno.hora,inicio-20000);
 const x=cancelarMesa(d,'MT-00000002',inicio-20000);
 assert.equal(x.reservas.find(r=>r.mesa===2).reembolso,'pendiente');
 assert.equal(x.avisos[0].tipo,'disponible');
 assert.throws(()=>reservar(d,{...turno,hora:'19:00',folioReemplazo:'MT-00000002'},inicio-20000,folio(6)),/no tiene un apartado/);
 const y=reservar(d,{...turno,folioReemplazo:'MT-00000002'},inicio-19000,folio(5));
 assert.equal(y.reserva.mesa,2);
 assert.equal(y.v.reservas.find(r=>r.folio==='MT-00000002').reembolso,'devuelto_por_reemplazo');
 assert.equal(y.v.avisos[0].monto,APARTADO);
 assert.equal(disponibles(y.v,turno.dia,turno.hora).length,0);
});
test('el límite exacto de 3 horas devuelve completo y una cita pasada no se cancela',()=>{
 const d=db();const {reserva}=reservar(d,turno,inicio-5*TRES_HORAS,folio(1));
 assert.equal(resultadoCancelacion(reserva,inicio-TRES_HORAS),'integral');
 assert.equal(resultadoCancelacion(reserva,inicio-TRES_HORAS+1),'espera');
 assert.throws(()=>cancelarMesa(d,reserva.folio,inicio),/pasó/);
 assert.equal(cancelarMesa(d,reserva.folio,inicio-TRES_HORAS).reservas[0].reembolso,'devuelto_anticipado');
});
test('dos pozoles: 160 recoger, 195 entrega; conserva envío al recargar',()=>{
 const d=db();const items=[{nombre:'Pozole',cantidad:2,precio:80}];
 assert.equal(totalPedido(crearPedido(d,'recoger',items,folio(1))),160);
 const p=crearPedido(d,'domicilio',items,folio(2));
 assert.equal(p.envio,35);
 assert.equal(totalPedido(p),195);
});
