import { useState } from 'react'

const ORDER_FORM_ENDPOINT = 'https://formspree.io/f/xqpqnlkj'

function Contacto({
  mode,
  selectedProducts,
  onNavigate,
}) {
  const [nombreCliente, setNombreCliente] = useState('')
  const [telefonoCliente, setTelefonoCliente] = useState('')
  const [direccionCliente, setDireccionCliente] = useState('')
  const [estadoPedido, setEstadoPedido] = useState('')
  const [errorPedido, setErrorPedido] = useState('')
  const [enviandoPedido, setEnviandoPedido] = useState(false)
  const [pedidoConfirmado, setPedidoConfirmado] = useState(null)

  const totalPedido = selectedProducts.reduce(
    (total, product) => total + product.precio,
    0,
  )

  async function handleOrderSubmit(event) {
    event.preventDefault()
    setErrorPedido('')
    setEstadoPedido('')
    setEnviandoPedido(true)

    try {
      const productNames = selectedProducts.map((product) => product.nombre).join(', ')
      const productDetails = selectedProducts
        .map((product) => `${product.nombre} — $${product.precio.toFixed(2)}${product.descripcion ? ` (${product.descripcion})` : ''}`)
        .join('\n')
      const response = await fetch(ORDER_FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          _subject: `Nuevo pedido: ${productNames}`,
          nombre: nombreCliente.trim(),
          telefono: telefonoCliente.trim(),
          direccion: direccionCliente.trim(),
          productos: productNames,
          detalles_pedido: productDetails,
          cantidad_productos: selectedProducts.length,
          total: `$${totalPedido.toFixed(2)}`,
        }),
      })
      if (!response.ok) {
        throw new Error(`Formspree respondió con el estado ${response.status}.`)
      }

      setPedidoConfirmado({
        productos: selectedProducts.map((product) => ({
          id: product.id,
          nombre: product.nombre,
          precio: product.precio,
        })),
        total: totalPedido,
      })
      setEstadoPedido('Pedido enviado correctamente.')
    } catch (submitError) {
      setErrorPedido(`No se pudo enviar el pedido a Formspree: ${submitError.message}`)
    } finally {
      setEnviandoPedido(false)
    }
  }

  return (
    <section className="simple-page" id="contacto" aria-labelledby="contact-title">
      <p className="eyebrow">
        {mode === 'pedido' ? 'HABLEMOS' : 'ADMINISTRACIÓN'}
      </p>
      <h1 className="simple-page__title" id="contact-title">
        Pedido de ropa
      </h1>
      {mode === 'pedido' && (
        pedidoConfirmado ? (
          <div className="order-confirmation" role="status">
            <p className="eyebrow">PEDIDO CONFIRMADO</p>
            <h2>Tu compra</h2>
            <ul>
              {pedidoConfirmado.productos.map((product) => (
                <li key={product.id}>
                  <span>{product.nombre}</span>
                  <strong>${product.precio.toFixed(2)}</strong>
                </li>
              ))}
            </ul>
            <div className="order-confirmation__total">
              <span>Total final</span>
              <strong>${pedidoConfirmado.total.toFixed(2)}</strong>
            </div>
            {estadoPedido && <p className="order-confirmation__message">{estadoPedido}</p>}
            <button
              className="product-form__submit"
              type="button"
              onClick={() => onNavigate('coleccion')}
            >
              Seguir comprando
            </button>
          </div>
        ) : (
        <form className="product-form order-form" onSubmit={handleOrderSubmit}>
        <h2>Tu pedido de ropa</h2>
        {selectedProducts.length === 0 ? (
          <p className="order-form__empty">
            Primero elige un producto en “Explorar colección”.
          </p>
        ) : (
          <div className="order-form__summary">
            <ul>
              {selectedProducts.map((product) => (
                <li key={product.id}>
                  {product.nombre} — ${product.precio.toFixed(2)}
                </li>
              ))}
            </ul>
            <strong>Total: ${totalPedido.toFixed(2)}</strong>
          </div>
        )}
        <label>
          Nombre completo
          <input
            type="text"
            name="nombre"
            autoComplete="name"
            value={nombreCliente}
            onChange={(event) => setNombreCliente(event.target.value)}
            required
          />
        </label>
        <label>
          Teléfono
          <input
            type="tel"
            name="telefono"
            autoComplete="tel"
            value={telefonoCliente}
            onChange={(event) => setTelefonoCliente(event.target.value)}
            required
          />
        </label>
        <label className="order-form__address">
          Dirección de entrega
          <textarea
            name="direccion"
            autoComplete="street-address"
            value={direccionCliente}
            onChange={(event) => setDireccionCliente(event.target.value)}
            rows="2"
            required
          />
        </label>
        <button
          className="product-form__submit"
          type="submit"
          disabled={selectedProducts.length === 0 || enviandoPedido}
        >
          {enviandoPedido ? 'Enviando pedido…' : 'Comprar'}
        </button>
        {errorPedido && (
          <p className="product-form__message product-form__message--error" role="alert">
            {errorPedido}
          </p>
        )}
        {estadoPedido && (
          <p className="product-form__message" role="status">{estadoPedido}</p>
        )}
        </form>
        )
      )}
      {mode === 'pedido' && (
        <div className="simple-page__cards">
          <article>
            <h2>Correo electrónico</h2>
            <p>lizbethtlachi5@gmail.com</p>
          </article>
          <article>
            <h2>Horario de atención</h2>
            <p>Lunes a sábado, de 9:00 a 18:00.</p>
          </article>
        </div>
      )}
    </section>
  )
}

export default Contacto
