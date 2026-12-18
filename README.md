# Graficados Yumbo — Frontend

Catálogo web de **Graficados Yumbo · Sublimados personalizados**, hecho con **Vue 3 + Vite**.
Está pensado primero para el celular; en computador cada sección se ve como una hoja del catálogo.

**Módulos:** cada parte es un módulo con su propia dirección, y se cambia entre ellos con el menú fijo
de arriba (en el celular se desliza de lado), sin tener que bajar por toda la página:

| Módulo | Dirección |
|--------|-----------|
| Inicio (portada) | `/#/` |
| Quiénes somos | `/#/nosotros` |
| Cada categoría (salen de Supabase) | `/#/categoria/mugs`, `/#/categoria/camisetas`… |
| Lista de precios y cómo pedir | `/#/precios` |

Al final de cada módulo hay botones **Anterior / Siguiente**. Las direcciones se pueden compartir
(por ejemplo, mandar por WhatsApp el enlace directo a Camisetas). Si se crea una categoría nueva en
Supabase, aparece sola en el menú.

**Pedidos:** cada producto tiene un botón *Agregar*. El cliente arma su pedido (se guarda en el
navegador aunque recargue), lo revisa en el panel *Ver mi pedido*, escribe su nombre y su idea, y lo
envía: queda registrado en Supabase con un número y se abre WhatsApp con el pedido ya escrito.
Desde 6 unidades del mismo producto se aplica el precio por mayor.

**Administración:** panel para la dueña del negocio. Se entra tocando el **icono de la marca** (arriba a
la izquierda del menú): se abre un formulario de correo y contraseña y, al entrar, lleva al panel. Si la
sesión ya está abierta, el icono lleva directo. El nombre "Graficados Yumbo" junto al icono sigue llevando
al Inicio. El código del panel solo se descarga al entrar. Desde el celular puede:

- ver cuánto cuesta hacer cada producto (insumos + mano de obra + gastos fijos y desgaste de máquinas),
- poner los tres precios de su plantilla (**persona conocida**, **cliente nuevo** y **por mayor**) con
  un precio sugerido para cada uno y aviso cuando alguno queda por debajo del costo,
- registrar insumos y proveedores, gastos del mes y maquinaria,
- atender los pedidos de la página, registrar ventas hechas por WhatsApp, TikTok o en persona y ver
  las ventas de cada mes y lo más vendido.

Cómo darle acceso: ver la sección *Administración* del README del backend.

Los productos y precios vienen del backend (carpeta `GraficadosYumbo-backend`), que los lee de Supabase.

## Arrancar

```powershell
npm install
npm run dev        # http://localhost:5173
```

El backend debe estar corriendo (por defecto en `http://localhost:3000`).
Para usar otra dirección, copia `.env.example` como `.env.local` y cambia `VITE_API_URL`.

**Probar en el celular:** con el PC y el celular en la misma red Wi-Fi, abre en el celular la
dirección "Network" que muestra `npm run dev` (algo como `http://192.168.1.X:5173`).
En ese caso crea `.env.local` con `VITE_API_URL=http://192.168.1.X:3000` (la IP del PC), porque en el
celular `localhost` sería el propio celular.

## Publicar

```powershell
npm run build      # genera la carpeta dist/ lista para subir (Netlify, Vercel, Render…)
```

Antes de publicar, crea `.env.local` con la dirección del backend publicado.

## Estructura

```
src/
├── App.vue                     Menú + módulo abierto + pedido
├── router.js                   Las direcciones de cada módulo
├── style.css                   Todos los estilos (primero celular, luego tablet y computador)
├── config/sitio.js             Fotos de portada y "Quiénes somos", colores de cada categoría
├── composables/
│   ├── useCatalogo.js          Catálogo compartido y lista de módulos (en orden)
│   └── usePedido.js            El pedido que arma el cliente (carrito)
├── controllers/                Comunicación con el backend, mensaje de WhatsApp y sesión de administración
├── views/                      Módulos que necesitan el catálogo (categoría y precios) y AdminView
└── components/
    ├── MenuModulos.vue         Menú fijo de arriba
    ├── PieModulo.vue           Botones Anterior / Siguiente
    ├── Portada.vue             Módulo Inicio: logo, foto principal, categorías y franja oscura
    ├── QuienesSomos.vue        Módulo Quiénes somos
    ├── SeccionCategoria.vue    Cabecera de color, tarjetas y nota de cada categoría
    ├── TarjetaProducto.vue
    ├── ListaPrecios.vue        Tabla de precios y "Cómo hacer tu pedido"
    ├── PedidoFlotante.vue      Barra "Ver mi pedido", panel del pedido y botón de WhatsApp
    ├── admin/                  Pantallas de la administración y sus estilos (admin.css)
    └── …                       Piezas pequeñas (iconos, ondas, infinito, foto)
public/img/logo.png             Logo
```

## Cambiar contenido

- **Número de WhatsApp del taller (importante):** escríbelo en `src/config/sitio.js`, en `WHATSAPP`,
  con el indicativo y sin espacios (por ejemplo `'573001234567'`). Si queda vacío, WhatsApp le pide al
  cliente que elija a quién enviar el mensaje.
- **Productos, precios, categorías y sus fotos:** se editan en Supabase (ver el README del backend).
- **Foto principal y foto de mamá e hijo:** copia las imágenes en `public/img/` y escribe su ruta en
  `src/config/sitio.js` (por ejemplo `portada: '/img/portada.jpg'`).
- **Logo:** reemplaza `public/img/logo.png` por el archivo original en buena resolución
  (el actual se recortó de la imagen del diseño). Si cambian sus proporciones, actualiza
  `width` y `height` en `src/components/Portada.vue`.
- **Textos de "Quiénes somos" y "Cómo hacer tu pedido":** en `QuienesSomos.vue` y `ListaPrecios.vue`.
