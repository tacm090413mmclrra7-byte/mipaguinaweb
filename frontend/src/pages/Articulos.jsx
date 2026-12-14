import { useState } from 'react'
import { categoriesForGender, defaultCategoryForGender } from '../data/categories'

const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

function readImageAsDataUrl(file) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return Promise.reject(new Error('Elige una imagen JPEG, PNG, WebP o GIF.'))
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return Promise.reject(new Error('La imagen debe pesar 8 MB o menos.'))
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('No se pudo leer el archivo de imagen.'))
      }
    }
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'))
    reader.readAsDataURL(file)
  })
}

function Articulos({
  products,
  manufacturers,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}) {
  const [editingId, setEditingId] = useState(null)
  const [editValues, setEditValues] = useState(null)
  const [error, setError] = useState('')
  const [nombre, setNombre] = useState('')
  const [precio, setPrecio] = useState('')
  const [color, setColor] = useState('')
  const [talla, setTalla] = useState('')
  const [fabricanteId, setFabricanteId] = useState('')
  const [imagen, setImagen] = useState('')
  const [genero, setGenero] = useState('mujeres')
  const [categoria, setCategoria] = useState('blusas')
  const [mensaje, setMensaje] = useState('')
  const [busqueda, setBusqueda] = useState('')

  const filteredProducts = products.filter((product) => {
    const manufacturerName = manufacturers.find(
      (manufacturer) => manufacturer.id === product.fabricanteId,
    )?.nombre || ''
    const searchText = [
      product.nombre,
      product.color,
      product.talla,
      product.genero,
      product.categoria,
      manufacturerName,
    ].join(' ').toLocaleLowerCase()

    return searchText.includes(busqueda.trim().toLocaleLowerCase())
  })

  async function handleImageSelection(event, updateImage) {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return

    setError('')
    try {
      updateImage(await readImageAsDataUrl(file))
    } catch (imageError) {
      setError(imageError.message)
    }
  }

  async function addProduct(event) {
    event.preventDefault()
    const form = event.currentTarget
    setError('')
    setMensaje('')

    try {
      await onAddProduct({
        nombre: nombre.trim(),
        precio: Number(precio),
        color: color.trim(),
        talla: talla.trim(),
        fabricanteId,
        imagen: imagen.trim(),
        genero,
        categoria,
      })
      setNombre('')
      setPrecio('')
      setColor('')
      setTalla('')
      setFabricanteId('')
      setImagen('')
      setGenero('mujeres')
      setCategoria('blusas')
      form.reset()
      setMensaje('Producto agregado a la galería.')
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  function startEditing(product) {
    setEditingId(product.id)
    setEditValues({
      nombre: product.nombre,
      precio: String(product.precio),
      color: product.color,
      talla: product.talla,
      fabricanteId: product.fabricanteId,
      imagen: product.imagen,
      genero: product.genero || 'mujeres',
      categoria: product.categoria || defaultCategoryForGender(product.genero || 'mujeres'),
    })
    setError('')
  }

  function cancelEditing() {
    setEditingId(null)
    setEditValues(null)
    setError('')
  }

  function changeField(field, value) {
    setEditValues((currentValues) => ({ ...currentValues, [field]: value }))
  }

  async function saveChanges(event, product) {
    event.preventDefault()
    setError('')

    try {
      await onUpdateProduct({
        ...product,
        ...editValues,
        nombre: editValues.nombre.trim(),
        precio: Number(editValues.precio),
        color: editValues.color.trim(),
        talla: editValues.talla.trim(),
        imagen: editValues.imagen.trim(),
      })
      cancelEditing()
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  async function confirmDelete(product) {
    const confirmed = window.confirm(
      `¿Quieres borrar "${product.nombre}"? Esta acción no se puede deshacer.`,
    )
    if (confirmed) {
      setError('')
      try {
        await onDeleteProduct(product.id)
        if (editingId === product.id) cancelEditing()
      } catch (deleteError) {
        setError(deleteError.message)
      }
    }
  }

  return (
    <section className="articles-page" aria-labelledby="articles-title">
      <p className="eyebrow">ADMINISTRACIÓN</p>
      <h1 className="articles-page__title" id="articles-title">
        Artículos
      </h1>
      <form className="product-form articles-page__add-form" onSubmit={addProduct}>
        <h2>Agregar producto</h2>
        <label>
          Nombre del producto
          <input
            type="text"
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
            required
          />
        </label>
        <label>
          Precio
          <input
            type="number"
            min="0"
            step="0.01"
            value={precio}
            onChange={(event) => setPrecio(event.target.value)}
            required
          />
        </label>
        <label>
          Color
          <input
            type="text"
            maxLength="30"
            value={color}
            onChange={(event) => setColor(event.target.value)}
          />
        </label>
        <label>
          Talla
          <input
            type="text"
            maxLength="20"
            value={talla}
            onChange={(event) => setTalla(event.target.value)}
          />
        </label>
        <label>
          Subir imagen
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(event) => handleImageSelection(event, setImagen)}
          />
          <small>JPEG, PNG, WebP o GIF. Máximo 8 MB.</small>
        </label>
        {imagen && (
          <img
            className="product-form__image-preview"
            src={imagen}
            alt="Vista previa de la imagen del producto"
          />
        )}
        <label>
          Fabricante
          <select
            value={fabricanteId}
            onChange={(event) => setFabricanteId(event.target.value)}
          >
            <option value="">Sin fabricante</option>
            {manufacturers.map((manufacturer) => (
              <option key={manufacturer.id} value={manufacturer.id}>
                {manufacturer.nombre}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="product-form__gender">
          <legend>Sección</legend>
          <div className="product-form__gender-options">
            <button
              type="button"
              className={genero === 'mujeres' ? 'is-selected' : ''}
              aria-pressed={genero === 'mujeres'}
              onClick={() => {
                setGenero('mujeres')
                setCategoria(defaultCategoryForGender('mujeres'))
              }}
            >
              Mujer
            </button>
            <button
              type="button"
              className={genero === 'hombres' ? 'is-selected' : ''}
              aria-pressed={genero === 'hombres'}
              onClick={() => {
                setGenero('hombres')
                setCategoria(defaultCategoryForGender('hombres'))
              }}
            >
              Hombre
            </button>
          </div>
        </fieldset>
        <label>
          Categoría
          <select
            value={categoria}
            onChange={(event) => setCategoria(event.target.value)}
            required
          >
            {categoriesForGender(genero).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button className="product-form__submit" type="submit">
          Agregar a la galería
        </button>
        {mensaje && (
          <p className="product-form__message" role="status">{mensaje}</p>
        )}
      </form>
      {error && (
        <p className="product-form__message product-form__message--error" role="alert">
          {error}
        </p>
      )}

      <label className="catalog-search">
        Buscar artículos
        <input
          type="search"
          value={busqueda}
          onChange={(event) => setBusqueda(event.target.value)}
          placeholder="Nombre, color, talla o fabricante"
        />
      </label>

      {products.length === 0 ? (
        <p className="articles-page__empty">
          Todavía no hay artículos. Agrégalos en esta sección.
        </p>
      ) : filteredProducts.length === 0 ? (
        <p className="articles-page__empty">
          No se encontraron artículos con esa búsqueda.
        </p>
      ) : (
        <div className="articles-page__grid">
          {filteredProducts.map((product) => (
            <article className="gallery__product" key={product.id}>
              {editingId === product.id ? (
                <form
                  className="article-edit-form"
                  onSubmit={(event) => saveChanges(event, product)}
                >
                  <label>
                    Nombre
                    <input
                      type="text"
                      value={editValues.nombre}
                      onChange={(event) => changeField('nombre', event.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Precio
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editValues.precio}
                      onChange={(event) => changeField('precio', event.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Color
                    <input
                      type="text"
                      maxLength="30"
                      value={editValues.color}
                      onChange={(event) => changeField('color', event.target.value)}
                    />
                  </label>
                  <label>
                    Talla
                    <input
                      type="text"
                      maxLength="20"
                      value={editValues.talla}
                      onChange={(event) => changeField('talla', event.target.value)}
                    />
                  </label>
                  <label>
                    Subir imagen
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(event) => handleImageSelection(
                        event,
                        (image) => changeField('imagen', image),
                      )}
                    />
                    <small>Selecciona una nueva imagen para reemplazar la actual.</small>
                  </label>
                  {editValues.imagen && (
                    <img
                      className="product-form__image-preview"
                      src={editValues.imagen}
                      alt="Vista previa de la imagen del producto"
                    />
                  )}
                  <fieldset className="product-form__gender">
                    <legend>Sección</legend>
                    <div className="product-form__gender-options">
                      {[
                        { value: 'mujeres', label: 'Mujer' },
                        { value: 'hombres', label: 'Hombre' },
                      ].map((option) => (
                        <button
                          type="button"
                          key={option.value}
                          className={editValues.genero === option.value ? 'is-selected' : ''}
                          aria-pressed={editValues.genero === option.value}
                          onClick={() => {
                            setEditValues((currentValues) => ({
                              ...currentValues,
                              genero: option.value,
                              categoria: defaultCategoryForGender(option.value),
                            }))
                          }}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <label>
                    Categoría
                    <select
                      value={editValues.categoria}
                      onChange={(event) => changeField('categoria', event.target.value)}
                      required
                    >
                      {categoriesForGender(editValues.genero).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Fabricante
                    <select
                      value={editValues.fabricanteId}
                      onChange={(event) => changeField('fabricanteId', event.target.value)}
                    >
                      <option value="">Sin fabricante</option>
                      {manufacturers.map((manufacturer) => (
                        <option key={manufacturer.id} value={manufacturer.id}>
                          {manufacturer.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                  {error && (
                    <p className="product-form__message product-form__message--error" role="alert">
                      {error}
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
                  {product.imagen ? (
                    <img
                      className="gallery__article-image"
                      src={product.imagen}
                      alt={product.nombre}
                    />
                  ) : (
                    <div className="gallery__image-placeholder">Sin imagen</div>
                  )}
                  <div className="gallery__product-copy">
                    <h2>{product.nombre}</h2>
                    <p className="gallery__product-price">
                      ${product.precio.toFixed(2)}
                    </p>
                    {product.descripcion && <p>{product.descripcion}</p>}
                    <p className="article-gender">
                      Sección: {product.genero === 'hombres' ? 'Hombre' : 'Mujer'}
                    </p>
                    <p className="article-gender">
                      Categoría: {categoriesForGender(product.genero || 'mujeres').find(
                        (category) => category.value === (product.categoria || defaultCategoryForGender(product.genero || 'mujeres')),
                      )?.label || product.categoria || 'Sin categoría'}
                    </p>
                    {manufacturers.find(
                      (manufacturer) => manufacturer.id === product.fabricanteId,
                    )?.nombre && (
                      <p className="article-gender">
                        Fabricante: {manufacturers.find(
                          (manufacturer) => manufacturer.id === product.fabricanteId,
                        ).nombre}
                      </p>
                    )}
                  </div>
                  <div className="article-actions">
                    <button type="button" onClick={() => startEditing(product)}>
                      Modificar
                    </button>
                    <button
                      className="article-actions__delete"
                      type="button"
                      onClick={() => confirmDelete(product)}
                    >
                      Borrar
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Articulos
