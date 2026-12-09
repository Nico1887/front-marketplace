import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Buscador from '../components/Buscador.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import { useCatalogo } from '../hooks/useCatalogo.js';
import '../catalogo.css';

const ICONOS_CATEGORIA = {
  Computación: '💻',
  Celulares: '📱',
  Audio: '🎧',
  Electrodomésticos: '☕',
  Televisores: '📺',
  Periféricos: '⌨️',
  Electrónica: '⚡',
  Hogar: '🏠',
  Indumentaria: '👕',
  Deportes: '⚽',
};

/**
 * Pantalla de inicio (Home) del Marketplace. Ruta: /
 * Consume el estado global de Redux (`catalogoSlice`) sincronizado con el backend.
 */
function HomePage() {
  const { productos, categorias, cargando, cargandoCategorias, error } = useCatalogo({
    page: 0,
    size: 6,
  });

  const categoriasVisuales = useMemo(() => {
    return categorias.map((categoria) => ({
      ...categoria,
      icono: ICONOS_CATEGORIA[categoria.nombre] || '📦',
    }));
  }, [categorias]);

  const productosDestacados = useMemo(() => {
    return productos.slice(0, 6);
  }, [productos]);

  return (
    <div className="home-page">
      {/* Hero con Buscador */}
      <section className="home-hero">
        <div className="home-hero__contenido">
          <p className="catalogo-eyebrow">MARKETPLACE UADE</p>
          <h1 className="home-hero__titulo">
            Encontrá tecnología, audio y equipamiento en un solo lugar
          </h1>
          <p className="home-hero__subtitulo">
            Buscá productos por nombre o explorá nuestras categorías destacadas con envío a todo el país.
          </p>
          <Buscador placeholder="Buscar notebooks, celulares, auriculares..." />
        </div>
      </section>

      {error && (
        <div className="catalogo-vacio" role="alert">
          <h2>Error al cargar el catálogo</h2>
          <p>{error}</p>
        </div>
      )}

      {/* Sección de Categorías */}
      <section className="home-seccion" aria-labelledby="home-categorias-titulo">
        <div className="home-seccion__encabezado">
          <div>
            <p className="catalogo-eyebrow">EXPLORAR</p>
            <h2 id="home-categorias-titulo" className="home-seccion__titulo">
              Categorías
            </h2>
          </div>
          <Link to="/catalogo" className="home-seccion__link">
            Ver todas →
          </Link>
        </div>

        {cargandoCategorias && categoriasVisuales.length === 0 ? (
          <div className="catalogo-vacio" role="status">
            <p>Cargando categorías...</p>
          </div>
        ) : (
          <div className="category-grid">
            {categoriasVisuales.map((categoria) => (
              <CategoryCard
                key={categoria.id}
                id={categoria.id}
                nombre={categoria.nombre}
                icono={categoria.icono}
              />
            ))}
          </div>
        )}
      </section>

      {/* Sección de Productos Destacados */}
      <section className="home-seccion" aria-labelledby="home-destacados-titulo">
        <div className="home-seccion__encabezado">
          <div>
            <p className="catalogo-eyebrow">SELECCIÓN DESTACADA</p>
            <h2 id="home-destacados-titulo" className="home-seccion__titulo">
              Productos Destacados
            </h2>
          </div>
          <Link to="/catalogo" className="home-seccion__link">
            Ver catálogo completo →
          </Link>
        </div>

        {cargando ? (
          <div className="catalogo-vacio" role="status">
            <p>Cargando productos destacados...</p>
          </div>
        ) : (
          <ProductGrid productos={productosDestacados} />
        )}
      </section>
    </div>
  );
}

export default HomePage;
