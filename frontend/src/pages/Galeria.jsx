import { categoriesForGender, defaultCategoryForGender } from '../data/categories'
import menBackground from '../imagenes/2.png'

function Galeria({
  products,
  gender,
  selectedProductIds,
  onToggleProduct,
  onNavigate,
}) {
  const galleryItems = products.filter((item) =>
    (item.genero || 'mujeres') === gender,
  ).map((item) => ({
    ...item,
    categoria: item.categoria || defaultCategoryForGender(gender),
  }))
  const categories = categoriesForGender(gender)

  function renderProducts(items) {
    return (
      <div className="gallery__grid">
        {items.map((product) => (
          <article
            className={`gallery__product${selectedProductIds.includes(product.id) ? ' gallery__product--selected' : ''}`}
            key={product.id}
          >
            <div className="gallery__product-visual">
              {product.imagen ? (
                <img
                  className="gallery__article-image"
                  src={product.imagen}
                  alt={product.nombre}
                />
              ) : (
                <div className="gallery__image-placeholder">Sin imagen</div>
              )}
              {selectedProductIds.includes(product.id) && (
                <button
                  className="shop-button gallery__buy-overlay"
                  type="button"
                  onClick={() => onNavigate('pedido')}
                >
                  Comprar ahora
                </button>
              )}
            </div>
            <div className="gallery__product-copy">
              <h2>{product.nombre}</h2>
              {Number.isFinite(product.precio) && (
                <p className="gallery__product-price">
                  ${product.precio.toFixed(2)}
                </p>
              )}
              {product.descripcion && <p>{product.descripcion}</p>}
              <button
                className="gallery__select-button"
                type="button"
                aria-pressed={selectedProductIds.includes(product.id)}
                onClick={() => onToggleProduct(product.id)}
              >
                {selectedProductIds.includes(product.id)
                  ? 'Quitar selección'
                  : 'Seleccionar para comprar'}
              </button>
            </div>
          </article>
        ))}
      </div>
    )
  }

  return (
    <section
      className={`gallery${gender === 'hombres' ? ' gallery--hombres' : ''}`}
      id="galeria"
      aria-labelledby="gallery-title"
      style={gender === 'hombres' ? { '--men-background': `url(${menBackground})` } : undefined}
    >
      <p className="eyebrow">NUESTROS ESTILOS</p>
      <h1 className="gallery__title" id="gallery-title">
        {gender === 'hombres' ? 'Ropa para hombres' : 'Ropa para mujeres'}
      </h1>

      <div className="gallery__women-categories">
        {categories.map((category) => {
          const categoryItems = galleryItems.filter(
            (item) => item.categoria === category.value,
          )

          return (
            <details
              className="gallery__category"
              key={category.value}
              open={categoryItems.length > 0}
            >
              <summary>{category.label}</summary>
              {categoryItems.length > 0 ? (
                renderProducts(categoryItems)
              ) : (
                <p className="gallery__empty">
                  No hay artículos en esta categoría todavía. Puedes agregarlos desde Contacto.
                </p>
              )}
            </details>
          )
        })}
      </div>
    </section>
  )
}

export default Galeria
