function Coleccion({ products, selectedProductIds, onToggleProduct, onNavigate }) {
  const selectedProducts = products.filter((product) =>
    selectedProductIds.includes(product.id),
  )
  const total = selectedProducts.reduce((sum, product) => sum + product.precio, 0)

  return (
    <section className="collection" id="coleccion" aria-label="Colección de ropa">
      <p className="eyebrow">DESCUBRE TU ESTILO</p>
      <h1 className="collection__title">Elige un producto</h1>
      <p className="collection__description">
        Selecciona uno o varios productos para realizar tu pedido.
      </p>

      {products.length === 0 ? (
        <div className="collection__empty">
          <p>Aún no hay prendas para combinar. Primero agrega artículos al catálogo.</p>
          <button
            className="shop-button"
            type="button"
            onClick={() => onNavigate('articulos')}
          >
            Ir a agregar artículos
          </button>
        </div>
      ) : (
        <>
          <div className="collection__items">
            {products.map((product) => {
              const isSelected = selectedProductIds.includes(product.id)
              return (
                <article
                  className={`collection-product${isSelected ? ' collection-product--selected' : ''}`}
                  key={product.id}
                >
                  <div className="collection-product__image">
                    {product.imagen ? (
                      <img src={product.imagen} alt="" />
                    ) : (
                      <span className="collection-product__placeholder">
                        Sin foto
                      </span>
                    )}
                    {isSelected && (
                      <button
                        className="shop-button collection-product__buy"
                        type="button"
                        onClick={() => onNavigate('pedido')}
                      >
                        Comprar ahora
                      </button>
                    )}
                  </div>
                  <span className="collection-product__details">
                    <strong>{product.nombre}</strong>
                    <span>${product.precio.toFixed(2)}</span>
                    {product.descripcion && <span>{product.descripcion}</span>}
                    <button
                      className="collection-product__select"
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onToggleProduct(product.id)}
                    >
                      {isSelected ? 'Seleccionado' : 'Seleccionar producto'}
                    </button>
                  </span>
                </article>
              )
            })}
          </div>

          <div className="collection__summary">
            <p>
              {selectedProducts.length === 0
                ? 'Aún no has seleccionado un producto.'
                : `${selectedProducts.length} ${selectedProducts.length === 1 ? 'producto seleccionado' : 'productos seleccionados'} · Total final: $${total.toFixed(2)}`}
            </p>
            {selectedProducts.length > 0 && (
              <button
                className="shop-button"
                type="button"
                onClick={() => onNavigate('pedido')}
              >
                Ver pedido · ${total.toFixed(2)}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  )
}

export default Coleccion
