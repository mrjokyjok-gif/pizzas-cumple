# Pizzas del 3x1

Página para que cada amigo elija su pizza (tamaño, masa, salsa y 2 ingredientes) y la envíe a una lista común. Los pedidos se guardan en una hoja de Google.

## Conectar la hoja de Google

1. Crea una hoja de cálculo nueva en Google Sheets.
2. Menú **Extensiones > Apps Script**. Borra lo que haya y pega el contenido de `apps-script/Codigo.gs`. Guarda.
3. **Implementar > Nueva implementación**. En el engranaje elige **Aplicación web**.
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
4. Pulsa **Implementar** y autoriza el acceso con tu cuenta.
5. Copia la **URL de la aplicación web** (termina en `/exec`) y ponla en `index.html`, en la línea `const API="";`.

Si cambias el script más adelante: **Implementar > Gestionar implementaciones > Editar > Nueva versión**, para que la misma URL use el código nuevo.

## Publicar en GitHub Pages

En el repositorio: **Settings > Pages > Build and deployment**, origen **Deploy from a branch**, rama `main`, carpeta `/ (root)`. La página queda en `https://<usuario>.github.io/<repositorio>/`.

## Quitar una pizza

Borra su fila en la pestaña **Pedidos** de la hoja.
