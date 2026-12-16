import React,{useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {METODOS_PAGO} from './pedidos-demo.js';

const pesos=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0});
export function PagoFlotante({items,total,esReserva,guardar}){
  const panel=useRef(null);
  const control=useRef(null);
  const [metodo,setMetodo]=useState('');
  const [respuesta,setRespuesta]=useState(null);
  const cantidad=items.reduce((n,item)=>n+item.cantidad,0);
  function abrir(){
    setMetodo('');setRespuesta(null);
    if(!panel.current.open)panel.current.showModal();
  }
  return <>
    <button ref={control} className="mc-button mc-pago-fab" type="button" aria-haspopup="dialog" onClick={abrir}>
      <span aria-hidden="true">▤</span> Pago de prueba{cantidad>0?' · '+pesos.format(total):''}
    </button>
    <dialog ref={panel} className="mc-pago-dialog" aria-labelledby="mc-pago-titulo" aria-describedby="mc-pago-aviso"
      onClose={()=>control.current?.focus({preventScroll:true})}>
      <header className="mc-pago-head"><div><p className="mc-kicker">MYCHEF · SIMULACIÓN</p><h2 id="mc-pago-titulo">Pago de prueba</h2></div>
        <button className="mc-outline" type="button" onClick={()=>panel.current.close()}>Cerrar</button>
      </header>
      <p id="mc-pago-aviso">No se cobra nada. No escribas datos bancarios: esta pantalla no los pide.</p>
      {respuesta?.guardado ? <div className="mc-result">
        <p role="status">{respuesta.texto}</p>
        <Link to="/Seguimiento" className="mc-textlink" onClick={()=>panel.current.close()}>Ver seguimiento ↗</Link>
      </div>:esReserva ? <p>Los pagos de prueba son para pedidos. Elige «Recoger» o «A domicilio» en el menú.</p>:
        !cantidad ? <p>Agrega al menos un platillo al carrito para simular el pago.</p>:
        <form onSubmit={e=>{e.preventDefault();if(metodo&&cantidad){const r=guardar(metodo);if(r)setRespuesta(r);}}}>
          <ul className="mc-basket">{items.map(({nombre,precio,cantidad})=><li key={nombre}><span>{cantidad} × {nombre}</span><strong>{pesos.format(precio*cantidad)}</strong></li>)}</ul>
          <div className="mc-total"><span>Total simulado</span><strong>{pesos.format(total)} MXN</strong></div>
          <fieldset><legend>Elige cómo pagarías</legend>
            {Object.entries(METODOS_PAGO).map(([id,nombre])=><label key={id} className="mc-mode">
              <input required type="radio" name="metodo-demo" value={id} checked={metodo===id} onChange={()=>setMetodo(id)}/>{nombre}
            </label>)}
          </fieldset>
          {respuesta?.error && <p role="alert" className="mc-result">{respuesta.texto}</p>}
          <button className="mc-button" type="submit" disabled={!metodo}>Simular pago y guardar</button>
        </form>}
    </dialog>
  </>;
}
