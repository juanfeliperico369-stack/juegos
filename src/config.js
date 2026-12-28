// Lo que decide el autor al publicar. Mientras un dato esté vacío, su botón no aparece: nunca se muestra algo que no funciona.
'use strict';
A.CONF = {
  DONAR: '',            // enlace https de donaciones
  WEB: 'https://juanfeliperico369-stack.github.io/juegos/',
  TIENDAS: {},          // { Steam: 'https://…', 'Google Play': 'https://…' }
  COMPRAS: false,       // true cuando el complemento nativo de compras esté instalado (window.Tienda.comprar)
  PRECIO: '4,99 USD',
};
/** Un anuncio al pasar de nivel. Solo existe si la app nativa trae el puente; en la web y en las versiones pagas no hace nada. */
A.anuncio = () => { if (!A.S.completo && A.canal === 'tienda' && window.Tienda && window.Tienda.anuncio) try { window.Tienda.anuncio(); } catch { /* sin conexión */ } };
