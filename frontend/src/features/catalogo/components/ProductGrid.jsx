import React from 'react';
import ProductCard from './ProductCard.jsx';

const PLACEHOLDER_IMAGEN =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-family="sans-serif" font-size="16">Sin imagen</text></svg>';

/**
 * Grilla de productos (ProductGrid).
 * Compatible tanto con ProductoListadoResponse ({ id, nombre, precio, imagenPortada })
 * como con ProductoResponse completo.
 */
function ProductGrid({ productos = [], titulo = null }) {
  if (!productos || productos.length === 0) {
    return (
      <section className="catalogo-vacio">
        <h2>No se encontraron productos</h2>
        <p>Probá ajustando los filtros de búsqueda o seleccionando otra categoría.</p>
      </section>
    );
  }

  return (
    <section className="producto-list">
      {titulo && <h2 className="producto-list__titulo">{titulo}</h2>}
      <div className="producto-list__grid">
        {productos.map((producto) => {
          const tieneInfoStock =
            typeof producto.disponibleParaCarrito === 'boolean' ||
            typeof producto.stock === 'number';
          const disponible =
            producto.disponibleParaCarrito ?? (Number(producto.stock) > 0);
          const imagen =
            producto.imagenPortada ||
            producto.imagenes?.[0] ||
            producto.imagen ||
            PLACEHOLDER_IMAGEN;

          return (
            <ProductCard
              key={producto.id}
              id={producto.id}
              nombre={producto.nombre}
              descripcion={producto.descripcion}
              precio={producto.precio}
              imagen={imagen}
              stock={producto.stock}
              categoria={producto.categorias?.[0] || producto.categoria}
            >
              {tieneInfoStock ? (
                disponible ? (
                  <span className="badge badge--envio">Disponible</span>
                ) : (
                  <span className="badge badge--neutro">Sin stock</span>
                )
              ) : (
                <span className="badge badge--envio">Publicación activa</span>
              )}
              {producto.nombreVendedor && (
                <span className="badge badge--neutro">
                  {producto.nombreVendedor}
                </span>
              )}
            </ProductCard>
          );
        })}
      </div>
    </section>
  );
}

export default ProductGrid;
