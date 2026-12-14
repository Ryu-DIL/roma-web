# Roma y París

App de viaje. El contenido está cifrado y la web pide una contraseña al abrirla.

## En el móvil

**iPhone:** abre la web en **Safari**, botón **Compartir** > **Añadir a pantalla de inicio**.
Entra desde el icono, escribe la contraseña y añade los billetes en **ese** móvil.

**Android:** Chrome > menú de tres puntos > **Instalar aplicación**.

Los billetes se quedan en cada móvil. Sin internet funcionan la ruta y los billetes.

## Cambiar algo (en tu portátil, con Node instalado)

1. `node cifrar.js abrir CONTRASEÑA` crea `app.html`, legible.
2. Edita `app.html`.
3. `node cifrar.js cerrar CONTRASEÑA` vuelve a crear `index.html` cifrado.
4. En `sw.js`, sube el número de `roma2027-vN`.
5. Sube solo `index.html` y `sw.js`. **Nunca subas `app.html`.**
