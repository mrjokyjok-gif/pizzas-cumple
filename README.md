# Pizzas del cumple

Tres páginas:

- `index.html`: cada amigo pone su nombre y elige hasta 2 ingredientes. Todas las pizzas son medianas, con tomate y mozzarella. Le avisa si su nombre ya está, y el botón «Ver pedidos» lleva a `pedidos.html`.
- `pedidos.html`: la lista de pizzas pedidas, para todo el grupo. Cualquiera puede corregir una pizza con «Cambiar» (nombre o ingredientes) si se envió mal. Cada cambio queda en el historial de esa pizza, con quién lo hizo y qué había antes.
- `lista.html`: la misma lista para quien organiza, con «Cambiar», «Quitar» y «Copiar pedido». Pide una clave.

Las pizzas se guardan en la pestaña **Pizzas** de una hoja de Google, a través de un script de Apps Script publicado como aplicación web. Los cambios se apuntan en la pestaña **Historial** (fecha, id de la pizza, quién, antes y después).

## Conectar la hoja de Google

1. Crea una hoja de cálculo en Google Sheets.
2. Menú **Extensiones > Apps Script**. Borra lo que haya, pega el contenido de `apps-script/Codigo.gs` y guarda.
3. Ejecuta la función `preparar` una vez. Crea las pestañas y una clave, y la muestra en el registro. También puedes poner tú la clave en **Configuración del proyecto > Propiedades de script**, con el nombre `CLAVE`.
4. **Implementar > Nueva implementación > Aplicación web**, con Ejecutar como **Yo** y acceso **Cualquier usuario**. Autoriza con tu cuenta.
5. Copia la URL que termina en `/exec` y ponla en `pizza.js`, en `const API=`.

Si cambias el script: **Implementar > Gestionar implementaciones > Editar > Versión nueva**, así la misma URL usa el código nuevo.

## Ver la lista

Abre `lista.html#clave=TU_CLAVE` una vez. El móvil recuerda la clave y la quita de la dirección. La clave no está en este repositorio.

## Quitar una pizza

En `lista.html`, pulsa **Quitar** dos veces. Se borra también su historial. Si borras la fila a mano en la hoja, sus filas de **Historial** se quedan, pero no se muestran.

## Publicar en GitHub Pages

En el repositorio: **Settings > Pages**, origen **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
