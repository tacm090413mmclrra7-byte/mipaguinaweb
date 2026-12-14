import { useState } from 'react'

function Fabricantes({
  manufacturers,
  onAddManufacturer,
  onUpdateManufacturer,
  onDeleteManufacturer,
}) {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [direccion, setDireccion] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [errorEditar, setErrorEditar] = useState('')
  const [errorEliminar, setErrorEliminar] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editNombre, setEditNombre] = useState('')
  const [editTelefono, setEditTelefono] = useState('')
  const [editDireccion, setEditDireccion] = useState('')

  const filteredManufacturers = manufacturers.filter((manufacturer) => {
    const searchTerm = busqueda.trim().toLocaleLowerCase()
    return String(manufacturer.id).toLocaleLowerCase().includes(searchTerm)
  })

  async function handleSubmit(event) {
    event.preventDefault()
    setMensaje('')
    setError('')
    try {
      await onAddManufacturer({
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
      })
      setNombre('')
      setTelefono('')
      setDireccion('')
      setMensaje('Fabricante guardado.')
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  async function handleDelete(manufacturer) {
    const confirmed = window.confirm(
      `¿Eliminar a "${manufacturer.nombre}"? Los artículos que lo usan se conservarán, pero quedarán sin fabricante asignado.`,
    )
    if (!confirmed) return

    setErrorEliminar('')
    try {
      await onDeleteManufacturer(manufacturer.id)
      if (editingId === manufacturer.id) setEditingId(null)
    } catch (deleteError) {
      setErrorEliminar(deleteError.message)
    }
  }

  function startEditing(manufacturer) {
    setEditingId(manufacturer.id)
    setEditNombre(manufacturer.nombre)
    setEditTelefono(manufacturer.telefono)
    setEditDireccion(manufacturer.direccion || '')
    setErrorEditar('')
    setErrorEliminar('')
  }

  function cancelEditing() {
    setEditingId(null)
    setErrorEditar('')
  }

  async function handleUpdate(event, manufacturer) {
    event.preventDefault()
    setErrorEditar('')
    setMensaje('')

    try {
      await onUpdateManufacturer({
        ...manufacturer,
        nombre: editNombre.trim(),
        telefono: editTelefono.trim(),
        direccion: editDireccion.trim(),
      })
      setEditingId(null)
      setMensaje('Fabricante actualizado.')
    } catch (updateError) {
      setErrorEditar(updateError.message)
    }
  }

  return (
    <section className="manufacturers-page" aria-labelledby="manufacturers-title">
      <p className="eyebrow">ADMINISTRACIÓN</p>
      <h1 className="manufacturers-page__title" id="manufacturers-title">
        Fabricantes
      </h1>

      <form className="product-form" onSubmit={handleSubmit}>
        <h2>Agregar fabricante</h2>
        <label>
          Nombre del fabricante
          <input
            type="text"
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
            required
          />
        </label>
        <label>
          Teléfono
          <input
            type="tel"
            value={telefono}
            onChange={(event) => setTelefono(event.target.value)}
          />
        </label>
        <label>
          Dirección
          <input
            type="text"
            maxLength="255"
            value={direccion}
            onChange={(event) => setDireccion(event.target.value)}
          />
        </label>
        <button className="product-form__submit" type="submit">
          Guardar fabricante
        </button>
        {error && <p className="product-form__message product-form__message--error" role="alert">{error}</p>}
        {mensaje && <p className="product-form__message" role="status">{mensaje}</p>}
      </form>

      <label className="catalog-search">
        Buscar fabricantes
        <input
          type="search"
          value={busqueda}
          onChange={(event) => setBusqueda(event.target.value)}
          placeholder="ID del fabricante"
        />
      </label>
      {errorEliminar && (
        <p className="product-form__message product-form__message--error" role="alert">
          {errorEliminar}
        </p>
      )}

      <div className="manufacturers-page__list">
        {manufacturers.length === 0 ? (
          <p className="manufacturers-page__empty">
            Todavía no has agregado fabricantes.
          </p>
        ) : filteredManufacturers.length === 0 ? (
          <p className="manufacturers-page__empty">
            No se encontraron fabricantes con esa búsqueda.
          </p>
        ) : (
          filteredManufacturers.map((manufacturer) => (
            <article
              className="manufacturer-card"
              key={manufacturer.id}
            >
              {editingId === manufacturer.id ? (
                <form
                  className="article-edit-form"
                  onSubmit={(event) => handleUpdate(event, manufacturer)}
                >
                  <label>
                    Nombre del fabricante
                    <input
                      type="text"
                      maxLength="100"
                      value={editNombre}
                      onChange={(event) => setEditNombre(event.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Teléfono
                    <input
                      type="tel"
                      maxLength="20"
                      value={editTelefono}
                      onChange={(event) => setEditTelefono(event.target.value)}
                    />
                  </label>
                  <label>
                    Dirección
                    <input
                      type="text"
                      maxLength="255"
                      value={editDireccion}
                      onChange={(event) => setEditDireccion(event.target.value)}
                    />
                  </label>
                  {errorEditar && (
                    <p className="product-form__message product-form__message--error" role="alert">
                      {errorEditar}
                    </p>
                  )}
                  <div className="article-actions">
                    <button className="article-actions__save" type="submit">
                      Guardar cambios
                    </button>
                    <button type="button" onClick={cancelEditing}>
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h2>{manufacturer.nombre}</h2>
                  {manufacturer.telefono && <p>Teléfono: {manufacturer.telefono}</p>}
                  {manufacturer.direccion && <p>Dirección: {manufacturer.direccion}</p>}
                  <div className="manufacturer-card__actions">
                    <button
                      type="button"
                      onClick={() => startEditing(manufacturer)}
                    >
                      Modificar
                    </button>
                    <button
                      className="article-actions__delete"
                      type="button"
                      onClick={() => handleDelete(manufacturer)}
                    >
                      Eliminar
                    </button>
                  </div>
                </>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  )
}

export default Fabricantes
