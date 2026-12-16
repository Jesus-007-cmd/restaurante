import React from 'react';
const pesos=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0});
export function ResumenTotal({subtotal,envio,mostrarEnvio}){
 return <dl className="mc-desglose" aria-live="polite">
   <div><dt>Subtotal de platillos</dt><dd>{pesos.format(subtotal)}</dd></div>
   {mostrarEnvio&&<div><dt>Envío de ejemplo</dt><dd>{pesos.format(envio)}</dd></div>}
   <div className="mc-total"><dt>Total estimado</dt><dd><strong>{pesos.format(subtotal+envio)} MXN</strong></dd></div>
 </dl>;
}
