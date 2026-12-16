import assert from 'node:assert/strict';
import {test} from 'node:test';
import {resolverTema} from './tema-mychef.js';
test('automático cambia a las 7 y a las 19; manual conserva el color elegido',()=>{
 assert.equal(resolverTema('auto',6),'oscuro');assert.equal(resolverTema('auto',7),'claro');
 assert.equal(resolverTema('auto',18),'claro');assert.equal(resolverTema('auto',19),'oscuro');
 assert.equal(resolverTema('claro',21),'claro');assert.equal(resolverTema('oscuro',8),'oscuro');
 assert.equal(resolverTema('invalido',8),'claro');
});
