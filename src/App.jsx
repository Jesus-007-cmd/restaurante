import React, {useEffect, useRef, useState} from 'react';
import {Link, NavLink, Routes, Route, Navigate, useLocation} from 'react-router-dom';
import portada from './IMG/comida-mexicana-scaled.jpg';
import cocina from './IMG/cheft preparando.jpg';
import pozole from './IMG/imagen1posole.jpg';
import sushi from './IMG/imagen2sushisalmon.jpg';
import postre from './IMG/comida molecular2.jpg';
import chuletas from './IMG/imagen4Chuletas.jpg';
import costillas from './IMG/imagencostillaspaguetiarroz.jpg';
import './mychef.css';
import {SeguimientoPedidos} from './SeguimientoPedidos.jsx';
import {crearPedido} from './pedidos-demo.js';
import {PagoFlotante} from './PagoFlotante.jsx';
import {TemaMyChef} from './TemaMyChef.jsx';

const dishes = [
  ['Pozole mexicano', 'Clásicos', 80, pozole, 'Con lechuga, rábano y chile al gusto.'],
  ['Tacos de res', 'Clásicos', 150, portada, 'Con cebolla, cilantro, guacamole y salsa.'],
  ['Sushi de salmón', 'Especialidades', 110, sushi, 'Salmón con una selección de ingredientes y condimentos.'],
  ['Chuletas de res', 'Especialidades', 85, chuletas, 'Con guacamole, verduras y salsa de la casa.'],
  ['Costillas', 'Especialidades', 75, costillas, 'Acompañadas de espagueti y arroz.'],
  ['Esfera helada de nata', 'Postres', 90, postre, 'Galleta, polvo de concha y chocolate.']
];
const modes = [
  ['recoger', '↗', 'Recoger', 'Arma tu pedido y prueba el flujo para recogerlo.'],
  ['domicilio', '⌂', 'A domicilio', 'Prueba un pedido sin compartir tu ubicación.'],
  ['mesa', '◇', 'Reservar mesa', 'Elige fecha, hora y número de personas.']
];
const pesos = new Intl.NumberFormat('es-MX', {style:'currency', currency:'MXN', maximumFractionDigits:0});
const price = amount => pesos.format(amount);

function Dish({item, count = 0, change}) {
  const [name, category, amount, image, desc] = item;
  return <article className="mc-dish">
    <img src={image} alt={name} loading="lazy"/>
    <div className="mc-dish-content">
      <p className="mc-kicker">{category}</p><h3>{name}</h3><p>{desc}</p>
      <div className="mc-dish-bottom"><strong>{price(amount)}</strong>
        {change ? <div className="mc-stepper">
          <button type="button" aria-label={'Quitar ' + name} disabled={!count} onClick={() => change(-1)}>−</button>
          <output aria-label={'Cantidad de ' + name}>{count}</output>
          <button type="button" aria-label={'Agregar ' + name} onClick={() => change(1)}>+</button>
        </div> : <Link to="/Comidas" className="mc-textlink">Ver en el menú ↗</Link>}
      </div>
    </div>
  </article>;
}

function Home() {
  return <>
    <section className="mc-hero">
      <div className="mc-hero-copy">
        <p className="mc-kicker">EST. 2023 <span>·</span> COCINA MYCHEF</p>
        <h1>El gusto de<br/>comer <em>bien.</em></h1>
        <p>Desde un buen pozole hasta un sushi de salmón. Explora el menú, arma tu pedido o elige una mesa.</p>
        <div className="mc-actions"><Link to="/Comidas" className="mc-button">Explorar el menú <span aria-hidden="true">↗</span></Link><Link to="/Comidas?modo=mesa#pedido" className="mc-outline">Reservar mesa</Link></div>
        <small>Proyecto demostrativo · Sin pedidos ni cobros reales</small>
        <Link className="mc-textlink" to="/Seguimiento">Ver seguimiento de pedidos ↗</Link>
      </div>
      <div className="mc-hero-art"><img src={portada} alt="Tacos mexicanos con guarniciones"/><span className="mc-art-label">01 / CLÁSICOS DE LA CASA</span></div>
    </section>
    <section className="mc-feature" aria-labelledby="formas">
      <div className="mc-section-top"><div><p className="mc-kicker">A TU MANERA</p><h2 id="formas">¿Cómo se te antoja?</h2></div></div>
      <div className="mc-methods">{modes.map(([id, icon, name, desc]) => <Link key={id} to={'/Comidas?modo='+id+'#pedido'}>
        <span className="mc-icon" aria-hidden="true">{icon}</span><div><h3>{name}</h3><p>{desc}</p></div><span aria-hidden="true">↗</span>
      </Link>)}</div>
    </section>
    <section className="mc-feature" aria-labelledby="favoritos">
      <div className="mc-section-top"><div><p className="mc-kicker">DE NUESTRA CARTA</p><h2 id="favoritos">Para abrir el apetito</h2></div><Link className="mc-textlink" to="/Comidas">Ver todo el menú ↗</Link></div>
      <div className="mc-grid">{[dishes[0], dishes[2], dishes[5]].map(item => <Dish key={item[0]} item={item}/>)}</div>
    </section>
  </>;
}

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate()+1);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}

function Menu({cart, change, clear}) {
  const location = useLocation();
  const modeFromURL = new URLSearchParams(location.search).get('modo');
  const [category, setCategory] = useState('Todo');
  const [mode, setMode] = useState('recoger');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [people, setPeople] = useState('2');
  const [result, setResult] = useState(null);
  const envio=useRef(false);
  const selected = dishes.filter(item => cart[item[0]]);
  const cost = selected.reduce((sum, [name,,amount]) => sum + amount * cart[name], 0);
  useEffect(() => {
    if (modes.some(([id]) => id === modeFromURL)) {
      setMode(modeFromURL);
      setResult(null);
    }
  }, [modeFromURL, location.key]);
  const items=selected.map(([nombre,,precio])=>({nombre,precio,cantidad:cart[nombre]}));
  function guardarOrden(pago=null) {
    if(!selected.length || mode==='mesa' || envio.current)return null;
    envio.current=true;
    let r;
    try {
      const pedido=crearPedido(window.localStorage,mode,items,undefined,undefined,pago);
      r={texto:'Pedido '+pedido.folio+' guardado en este navegador por '+price(cost)+' MXN.'+(pago?' Pago simulado, sin cargo.':''),guardado:true};
      clear();
    } catch(error) {
      r={texto:error.message?.startsWith('Se alcanzó')?error.message:'No se pudo guardar en este navegador. Tu carrito sigue intacto.',error:true};
    } finally {queueMicrotask(()=>{envio.current=false;});}
    if(!pago)setResult(r);
    return r;
  }
  return <>
    <section className="mc-banner"><p className="mc-kicker">LA CARTA · PRECIOS EN MXN</p><h1>Nuestro menú.</h1><p>Elige tus platillos y revisa el total de tu pedido de prueba.</p></section>
    <section className="mc-feature mc-menu" aria-label="Platillos">
      <div>
        <div className="mc-filters" role="group" aria-label="Filtrar menú">
          {['Todo','Clásicos','Especialidades','Postres'].map(x => <button type="button" aria-pressed={category===x} key={x} onClick={()=>setCategory(x)}>{x}</button>)}
        </div>
        <div className="mc-grid">{dishes.filter(item=>category==='Todo'||item[1]===category).map(item=><Dish item={item} key={item[0]} count={cart[item[0]]} change={step=>{setResult(null);change(item[0],step)}}/>)}</div>
      </div>
      <aside id="pedido" className="mc-order" aria-labelledby="order-title">
        <p className="mc-kicker">MODO DEMO</p><h2 id="order-title">Tu pedido</h2>
        <form onSubmit={e=>{
          e.preventDefault();
          if(mode==='mesa'){
            setResult({texto:'Reserva simulada: '+date.split('-').reverse().join('/')+', '+time+' h, '+people+' personas.'});
            clear();
          }else guardarOrden();
        }}>
          <fieldset><legend>¿Cómo lo quieres?</legend>
            {modes.map(([id,,name])=><label className="mc-mode" key={id}><input type="radio" name="modo" value={id} checked={mode===id} onChange={()=>{setMode(id);setResult(null)}}/> {name}</label>)}
          </fieldset>
          {mode==='mesa' && <div className="mc-fields">
            <label>Fecha<input type="date" required min={tomorrow()} value={date} onChange={e=>setDate(e.target.value)}/></label>
            <label>Hora<select required value={time} onChange={e=>setTime(e.target.value)}><option value="">Selecciona</option>{['13:00','14:00','15:00','18:00','19:00','20:00'].map(x=><option key={x}>{x}</option>)}</select></label>
            <label>Personas<select value={people} onChange={e=>setPeople(e.target.value)}>{[1,2,3,4,5,6].map(x=><option key={x}>{x}</option>)}</select></label>
          </div>}
          {mode==='domicilio' && <p className="mc-demo-note">No pedimos tu dirección: este pedido es de prueba.</p>}
          {selected.length ? <ul className="mc-basket">{selected.map(([name,,amount])=><li key={name}><span>{cart[name]} × {name}</span><strong>{price(cart[name]*amount)}</strong></li>)}</ul>:<p className="mc-demo-note">Aún no agregas platillos.</p>}
          <div className="mc-total" aria-live="polite"><span>Total estimado</span><strong>{price(cost)}</strong></div>
          <button className="mc-button" type="submit" disabled={!selected.length && mode!=='mesa'}>{mode==='mesa' ? 'Simular reserva' : 'Guardar pedido de prueba'}</button>
          {selected.length>0 && <button className="mc-textlink mc-clear" type="button" onClick={()=>{clear();setResult(null)}}>Vaciar pedido</button>}
          <p className="mc-demo-note">Sin pagos, cuentas ni reservas reales.</p>
          {result && <div className="mc-result"><p role={result.error?"alert":"status"}>{result.texto}</p>{result.guardado && <Link className="mc-textlink" to="/Seguimiento">Ver seguimiento ↗</Link>}</div>}
        </form>
      </aside>
    </section>
    <PagoFlotante items={items} total={cost} esReserva={mode==='mesa'} guardar={guardarOrden}/>
  </>;
}

function About() {
  return <><section className="mc-banner"><p className="mc-kicker">EL PROYECTO</p><h1>Sobre MyChef.</h1><p>Un restaurante de muestra, hecho en React.</p></section>
    <section className="mc-story mc-feature"><img src={cocina} alt="Chef preparando un platillo"/>
      <div><p className="mc-kicker">DE LA CARTA A LA MESA</p><h2>Así se siente atender en línea.</h2><p>MyChef presenta un menú de ejemplo y permite probar los flujos de un restaurante: elegir platillos, calcular el total, simular un pedido para recoger o a domicilio y elegir una mesa.</p><p>No es necesario crear una cuenta. El sitio no procesa cobros ni envía pedidos.</p><Link to="/Comidas" className="mc-button">Explorar el menú ↗</Link></div>
    </section></>;
}

export default function App() {
  const location = useLocation();
  const [cart, setCart] = useState({});
  const count = Object.values(cart).reduce((total, num)=>total+num,0);
  const change = (name, step) => setCart(previous=>({...previous,[name]:Math.min(99,Math.max(0,(previous[name]||0)+step))}));
  useEffect(()=>{
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({block:'start'});
    else window.scrollTo(0,0);
  },[location.pathname, location.hash, location.search]);
  return <div className="mc-app">
    <a href="#contenido" className="mc-skip">Saltar al contenido</a>
    <header className="mc-nav"><div className="mc-wrap">
      <Link className="mc-brand" to="/" aria-label="MyChef, inicio"><span aria-hidden="true">✦</span> MyChef<span className="mc-brand-dot">.</span></Link>
      <nav aria-label="Navegación principal"><NavLink to="/" end>Inicio</NavLink><NavLink to="/Comidas">Menú</NavLink><NavLink to="/Seguimiento">Seguimiento</NavLink><NavLink to="/AcercadeNosotros">Nosotros</NavLink></nav>
      <div className="mc-nav-tools"><TemaMyChef/><Link className="mc-cart" to="/Comidas#pedido">Mi pedido <span>{count}</span></Link></div>
    </div></header>
    <main id="contenido" className="mc-wrap">
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/index" element={<Navigate replace to="/"/>}/>
        <Route path="/Comidas" element={<Menu cart={cart} change={change} clear={()=>setCart({})}/>}/>
        <Route path="/Seguimiento" element={<SeguimientoPedidos/>}/>
        <Route path="/AcercadeNosotros" element={<About/>}/>
        <Route path="/Datos" element={<Navigate replace to="/AcercadeNosotros"/>}/>
        <Route path="*" element={<Navigate replace to="/"/>}/>
      </Routes>
    </main>
    <footer className="mc-footer"><div className="mc-wrap"><Link className="mc-brand" to="/">MyChef<span className="mc-brand-dot">.</span></Link><span>Proyecto demostrativo · Sin pedidos ni reservas reales</span><Link to="/Comidas">Ver menú ↗</Link></div></footer>
  </div>;
}
