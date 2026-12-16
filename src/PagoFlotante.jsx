import React,{useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {METODOS_PAGO} from './pedidos-demo.js';
import {ResumenTotal} from './ResumenTotal.jsx';

const pesos=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0});
export function PagoFlotante({items,subtotal,envio,modo,cambiarModo,guardar,platillos,cambiarCantidad}){
  const panel=useRef(null),control=useRef(null);
  const [metodo,setMetodo]=useState('');
  const [respuesta,setRespuesta]=useState(null);
  const [elegir,setElegir]=useState(false);
  const cantidad=items.reduce((n,item)=>n+item.cantidad,0);
  const total=subtotal+envio;
  function abrir(){
    setMetodo('');setRespuesta(null);setElegir(!cantidad);
    if(!panel.current.open)panel.current.showModal();
  }
  return <>
    <button ref={control} className="mc-button mc-pago-fab" type="button" aria-haspopup="dialog" onClick={abrir}>
      <span aria-hidden="true">▤</span> Carrito · {cantidad} · {pesos.format(total)}
    </button>
    <dialog ref={panel} className="mc-pago-dialog" aria-labelledby="mc-pago-titulo"
      onClose={()=>control.current?.focus({preventScroll:true})}>
      <header className="mc-pago-head"><div><p className="mc-kicker">MYCHEF · SIMULACIÓN</p><h2 id="mc-pago-titulo">Tu carrito</h2></div>
        <button className="mc-outline" type="button" onClick={()=>panel.current.close()}>Cerrar</button>
      </header>
      {respuesta?.guardado ? <div className="mc-result">
        <p role="status">{respuesta.texto}</p>
        <Link to="/Seguimiento" className="mc-textlink" onClick={()=>panel.current.close()}>Ver seguimiento ↗</Link>
      </div>:<form onSubmit={e=>{e.preventDefault();if(metodo&&cantidad&&modo!=='mesa'){const r=guardar(metodo);if(r)setRespuesta(r);}}}>
        <label className="mc-carrito-modo">Tipo de servicio<select value={modo} onChange={e=>{cambiarModo(e.target.value);setRespuesta(null);}}>
          <option value="recoger">Recoger</option><option value="domicilio">A domicilio</option><option value="mesa">Reservar mesa</option>
        </select></label>
        <button type="button" className="mc-outline mc-carrito-elegir" aria-expanded={elegir} onClick={()=>setElegir(!elegir)}>{elegir?'Ocultar platillos':'Elegir más platillos'}</button>
        {elegir&&<ul className="mc-basket mc-carrito-menu">{platillos.map(([nombre,,precio])=><li key={nombre}><span>{nombre} · {pesos.format(precio)}</span><button type="button" className="mc-outline" aria-label={'Añadir '+nombre+' al carrito'} onClick={()=>cambiarCantidad(nombre,1)}>+</button></li>)}</ul>}
        {cantidad?<ul className="mc-basket mc-carrito-menu">{items.map(({nombre,precio,cantidad})=><li key={nombre}>
          <span>{nombre}<br/><strong>{pesos.format(precio*cantidad)}</strong></span>
          <div className="mc-stepper"><button type="button" aria-label={'Quitar uno de '+nombre} onClick={()=>cambiarCantidad(nombre,-1)}>−</button><output aria-label={'Cantidad en carrito de '+nombre}>{cantidad}</output><button type="button" aria-label={'Sumar uno de '+nombre} onClick={()=>cambiarCantidad(nombre,1)}>+</button></div>
        </li>)}</ul>:<p>Tu carrito está vacío.</p>}
        <ResumenTotal subtotal={subtotal} envio={envio} mostrarEnvio={modo==='domicilio'}/>
        {modo==='mesa'?<><Link to="/Reservas" className="mc-button" onClick={()=>panel.current.close()}>Ver mesas y horarios ↗</Link><p className="mc-demo-note">La reserva de mesa se hace aparte del pedido de platillos.</p></>:
        cantidad>0&&<>
          <p className="mc-demo-note">No se cobra nada ni se piden datos bancarios.</p>
          <fieldset><legend>Elige cómo pagarías</legend>
            {Object.entries(METODOS_PAGO).map(([k,nombre])=><label key={k} className="mc-mode">
              <input required type="radio" name="metodo-demo" value={k} checked={metodo===k} onChange={()=>setMetodo(k)}/>{nombre}
            </label>)}
          </fieldset>
          {respuesta?.error&&<p role="alert" className="mc-result">{respuesta.texto}</p>}
          <button className="mc-button" type="submit" disabled={!metodo}>Simular pago y guardar</button>
        </>}
      </form>}
    </dialog>
  </>;
}
