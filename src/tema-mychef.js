export const CLAVE_TEMA='mychef.tema.v1';
export function preferenciaValida(modo){return ['auto','claro','oscuro'].includes(modo)?modo:'auto';}
export function resolverTema(modo,hora){
  const preferencia=preferenciaValida(modo);
  return preferencia==='auto' ? (hora>=7&&hora<19?'claro':'oscuro') : preferencia;
}
