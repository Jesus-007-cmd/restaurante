# MyChef

Prototipo de restaurante en React. Incluye una portada adaptable, carta con filtros, cantidades y total en pesos mexicanos, y simulación de pedidos a domicilio, para recoger y de reservas. No recibe pagos, datos personales ni pedidos reales.

## Ejecutar y probar

```sh
npm ci
npm start
npm run build
```

## Netlify

Configurar un proyecto enlazado a este repositorio, con `main` como rama de producción y publicación automática habilitada. `netlify.toml` define Node 22, la compilación con `npm run build`, la carpeta `build` y el fallback para rutas como `/Comidas`.

Los componentes del prototipo original se mantienen en el historial y no forman parte del nuevo punto de entrada. No se debe conectar el navegador directamente a una base de datos con credenciales de AWS. Para operar en producción se requiere un backend que valide usuarios, pedidos y disponibilidad.
