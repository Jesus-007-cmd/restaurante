import React,{useLayoutEffect,useState} from 'react';
import {CLAVE_TEMA,preferenciaValida,resolverTema} from './tema-mychef.js';

function leerTema(){
  try{return preferenciaValida(window.localStorage.getItem(CLAVE_TEMA));}
  catch{return 'auto';}
}
export function TemaMyChef(){
  const [modo,setModo]=useState(leerTema);
  const [activo,setActivo]=useState(()=>resolverTema(modo,new Date().getHours()));
  useLayoutEffect(()=>{
    const actualizar=()=>{
      const tema=resolverTema(modo,new Date().getHours());
      document.documentElement.dataset.mcTema=tema;
      setActivo(tema);
    };
    actualizar();
    const timer=window.setInterval(actualizar,1000*30);
    window.addEventListener('focus',actualizar);
    document.addEventListener('visibilitychange',actualizar);
    const sincronizar=e=>{if(e.key===CLAVE_TEMA||e.key===null)setModo(leerTema());};
    window.addEventListener('storage',sincronizar);
    return ()=>{
      window.clearInterval(timer);
      window.removeEventListener('focus',actualizar);
      document.removeEventListener('visibilitychange',actualizar);
      window.removeEventListener('storage',sincronizar);
    };
  },[modo]);
  return <label className="mc-theme" title="Automático: claro de 7:00 a 18:59; oscuro el resto, según tu hora local.">
    <span aria-hidden="true">{activo==='oscuro'?'☾':'☀'}</span>
    <select aria-label="Tema de MyChef" value={modo} onChange={e=>{
      const siguiente=preferenciaValida(e.target.value);setModo(siguiente);
      try{window.localStorage.setItem(CLAVE_TEMA,siguiente);}catch{/* funciona durante la sesión */}
    }}>
      <option value="auto">Automático</option><option value="claro">Claro</option><option value="oscuro">Oscuro</option>
    </select>
  </label>;
}
