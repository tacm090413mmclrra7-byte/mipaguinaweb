import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import mysql from 'mysql2/promise'

const app = express()
const port = Number(process.env.PORT || 3001)
const maximumImageSize = 8 * 1024 * 1024
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ropa',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
})

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function asyncRoute(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next)
  }
}

function requiredText(value, label, maximumLength) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, `${label} es obligatorio.`)
  }

  const text = value.trim()
  if (text.length > maximumLength) {
    throw new HttpError(400, `${label} es demasiado largo.`)
  }
  return text
}

function optionalText(value, label, maximumLength) {
  if (value == null || value === '') return null
  if (typeof value !== 'string' || value.trim().length > maximumLength) {
    throw new HttpError(400, `${label} no es válido.`)
  }
  return value.trim()
}

function parseProductImage(value) {
  if (value == null || value === '') return null
  if (typeof value !== 'string') {
    throw new HttpError(400, 'La imagen no es válida.')
  }

  const match = /^data:image\/(jpeg|png|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(value)
  if (!match) {
    throw new HttpError(400, 'Selecciona un archivo de imagen; no se permiten URLs.')
  }

  const imageBytes = Buffer.from(match[2], 'base64')
  if (imageBytes.length === 0 || imageBytes.length > maximumImageSize) {
    throw new HttpError(400, 'La imagen debe pesar 8 MB o menos.')
  }

  const imageType = match[1].toLowerCase()
  const hasValidSignature = imageType === 'png'
    ? imageBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    : imageType === 'jpeg'
      ? imageBytes[0] === 255 && imageBytes[1] === 216 && imageBytes[2] === 255
      : imageType === 'gif'
        ? imageBytes.toString('ascii', 0, 6) === 'GIF87a'
          || imageBytes.toString('ascii', 0, 6) === 'GIF89a'
        : imageBytes.toString('ascii', 0, 4) === 'RIFF'
          && imageBytes.toString('ascii', 8, 12) === 'WEBP'

  if (!hasValidSignature) {
    throw new HttpError(400, 'El archivo no coincide con el tipo de imagen indicado.')
  }

  return value
}

function parsePrice(value) {
  const price = Number(value)
  if (!Number.isFinite(price) || price < 0) {
    throw new HttpError(400, 'El precio debe ser un número válido mayor o igual a cero.')
  }
  return price
}

function serializeProduct(row) {
  return {
    id: String(row.id_producto),
    nombre: row.nombre_producto,
    precio: Number(row.precio),
    descripcion: [row.color && `Color: ${row.color}`, row.talla && `Talla: ${row.talla}`]
      .filter(Boolean)
      .join(' · '),
    color: row.color || '',
    talla: row.talla || '',
    fabricanteId: row.id_fabricante == null ? '' : String(row.id_fabricante),
    imagen: row.imagen_archivo || '',
    genero: row.genero || 'mujeres',
    categoria: row.categoria || '',
  }
}

function serializeManufacturer(row) {
  return {
    id: String(row.id_fabricante),
    nombre: row.nombre_fabricante,
    telefono: row.telefono || '',
    direccion: row.direccion || '',
  }
}

function parseId(value) {
  const id = Number(value)
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, 'El identificador no es válido.')
  }
  return id
}

app.use(express.json({ limit: '15mb' }))
app.use(cors({
  origin: allowedOrigins.length > 0 ? allowedOrigins : '*',
}))

app.get('/api/health', asyncRoute(async (_request, response) => {
  await pool.query('SELECT 1')
  response.json({ status: 'ok', database: 'connected' })
}))

app.get('/api/products', asyncRoute(async (_request, response) => {
  const [rows] = await pool.query(
    'SELECT id_producto, nombre_producto, color, talla, precio, imagen_archivo, id_fabricante, genero, categoria FROM producto ORDER BY id_producto DESC',
  )
  response.json(rows.map(serializeProduct))
}))

app.post('/api/products', asyncRoute(async (request, response) => {
  const name = requiredText(request.body.nombre, 'El nombre', 100)
  const price = parsePrice(request.body.precio)
  const color = optionalText(request.body.color, 'El color', 30)
  const size = optionalText(request.body.talla, 'La talla', 20)
  const imageData = parseProductImage(request.body.imagen)
  const manufacturerId = request.body.fabricanteId
    ? parseId(request.body.fabricanteId)
    : null
  const gender = request.body.genero === 'hombres' ? 'hombres' : 'mujeres'
  const category = optionalText(request.body.categoria, 'La categoría', 30) || ''
  const [result] = await pool.execute(
    'INSERT INTO producto (nombre_producto, color, talla, precio, imagen_archivo, id_fabricante, genero, categoria) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [name, color, size, price, imageData, manufacturerId, gender, category],
  )
  const [rows] = await pool.execute(
    'SELECT id_producto, nombre_producto, color, talla, precio, imagen_archivo, id_fabricante, genero, categoria FROM producto WHERE id_producto = ?',
    [result.insertId],
  )
  response.status(201).json(serializeProduct(rows[0]))
}))

app.put('/api/products/:id', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id)
  const [existingRows] = await pool.execute(
    'SELECT imagen_archivo FROM producto WHERE id_producto = ?',
    [id],
  )
  if (existingRows.length === 0) {
    throw new HttpError(404, 'No se encontró el artículo.')
  }
  const name = requiredText(request.body.nombre, 'El nombre', 100)
  const price = parsePrice(request.body.precio)
  const color = optionalText(request.body.color, 'El color', 30)
  const size = optionalText(request.body.talla, 'La talla', 20)
  const currentImage = existingRows[0].imagen_archivo
  const imageData = request.body.imagen === currentImage && currentImage && !currentImage.startsWith('data:')
    ? currentImage
    : parseProductImage(request.body.imagen)
  const manufacturerId = request.body.fabricanteId
    ? parseId(request.body.fabricanteId)
    : null
  const gender = request.body.genero === 'hombres' ? 'hombres' : 'mujeres'
  const category = optionalText(request.body.categoria, 'La categoría', 30) || ''
  await pool.execute(
    'UPDATE producto SET nombre_producto = ?, color = ?, talla = ?, precio = ?, imagen_archivo = ?, id_fabricante = ?, genero = ?, categoria = ? WHERE id_producto = ?',
    [name, color, size, price, imageData, manufacturerId, gender, category, id],
  )
  const [rows] = await pool.execute(
    'SELECT id_producto, nombre_producto, color, talla, precio, imagen_archivo, id_fabricante, genero, categoria FROM producto WHERE id_producto = ?',
    [id],
  )
  response.json(serializeProduct(rows[0]))
}))

app.delete('/api/products/:id', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id)
  const [result] = await pool.execute('DELETE FROM producto WHERE id_producto = ?', [id])
  if (result.affectedRows === 0) {
    throw new HttpError(404, 'No se encontró el artículo.')
  }
  response.status(204).end()
}))

app.get('/api/manufacturers', asyncRoute(async (_request, response) => {
  const [rows] = await pool.query(
    'SELECT id_fabricante, nombre_fabricante, telefono, direccion FROM fabricante ORDER BY id_fabricante DESC',
  )
  response.json(rows.map(serializeManufacturer))
}))

app.post('/api/manufacturers', asyncRoute(async (request, response) => {
  const name = requiredText(request.body.nombre, 'El nombre del fabricante', 100)
  const phone = optionalText(request.body.telefono, 'El teléfono', 20)
  const address = optionalText(request.body.direccion, 'La dirección', 255)
  const [result] = await pool.execute(
    'INSERT INTO fabricante (nombre_fabricante, telefono, direccion) VALUES (?, ?, ?)',
    [name, phone, address],
  )
  const [rows] = await pool.execute(
    'SELECT id_fabricante, nombre_fabricante, telefono, direccion FROM fabricante WHERE id_fabricante = ?',
    [result.insertId],
  )
  response.status(201).json(serializeManufacturer(rows[0]))
}))

app.put('/api/manufacturers/:id', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id)
  const name = requiredText(request.body.nombre, 'El nombre del fabricante', 100)
  const phone = optionalText(request.body.telefono, 'El teléfono', 20)
  const address = optionalText(request.body.direccion, 'La dirección', 255)
  const [existingRows] = await pool.execute(
    'SELECT id_fabricante FROM fabricante WHERE id_fabricante = ?',
    [id],
  )
  if (existingRows.length === 0) {
    throw new HttpError(404, 'No se encontró el fabricante.')
  }
  await pool.execute(
    'UPDATE fabricante SET nombre_fabricante = ?, telefono = ?, direccion = ? WHERE id_fabricante = ?',
    [name, phone, address, id],
  )
  const [rows] = await pool.execute(
    'SELECT id_fabricante, nombre_fabricante, telefono, direccion FROM fabricante WHERE id_fabricante = ?',
    [id],
  )
  response.json(serializeManufacturer(rows[0]))
}))

app.delete('/api/manufacturers/:id', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id)
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()
    await connection.execute(
      'UPDATE producto SET id_fabricante = NULL WHERE id_fabricante = ?',
      [id],
    )
    const [result] = await connection.execute(
      'DELETE FROM fabricante WHERE id_fabricante = ?',
      [id],
    )
    if (result.affectedRows === 0) {
      throw new HttpError(404, 'No se encontró el fabricante.')
    }
    await connection.commit()
    response.status(204).end()
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}))

app.use((error, _request, response, _next) => {
  console.error(error)
  const status = error instanceof HttpError ? error.status : 500
  const message = error instanceof HttpError
    ? error.message
    : 'Error del servidor. Revisa la conexión con MySQL y las tablas.'
  response.status(status).json({ error: message })
})

async function startServer() {
  const [addressColumns] = await pool.query(
    `SELECT COLUMN_NAME
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'fabricante' AND COLUMN_NAME = 'direccion'`,
    [process.env.DB_NAME || 'ropa'],
  )

  if (addressColumns.length === 0) {
    await pool.execute(
      'ALTER TABLE fabricante ADD COLUMN direccion VARCHAR(255) NULL',
    )
  }

  const [imageColumns] = await pool.query(
    `SELECT COLUMN_NAME, DATA_TYPE
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'producto'
       AND COLUMN_NAME IN ('imagen_url', 'imagen_archivo')`,
    [process.env.DB_NAME || 'ropa'],
  )
  const imageDataColumn = imageColumns.find((column) => column.COLUMN_NAME === 'imagen_archivo')
  const legacyImageColumn = imageColumns.find((column) => column.COLUMN_NAME === 'imagen_url')

  if (!imageDataColumn && legacyImageColumn) {
    await pool.execute(
      'ALTER TABLE producto CHANGE COLUMN imagen_url imagen_archivo LONGTEXT NULL',
    )
  } else if (!imageDataColumn) {
    await pool.execute(
      'ALTER TABLE producto ADD COLUMN imagen_archivo LONGTEXT NULL',
    )
  } else if (imageDataColumn.DATA_TYPE !== 'longtext') {
    await pool.execute(
      'ALTER TABLE producto MODIFY COLUMN imagen_archivo LONGTEXT NULL',
    )
  }

  const [genderColumns] = await pool.query(
    `SELECT COLUMN_NAME
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'producto' AND COLUMN_NAME = 'genero'`,
    [process.env.DB_NAME || 'ropa'],
  )

  if (genderColumns.length === 0) {
    await pool.execute(
      "ALTER TABLE producto ADD COLUMN genero VARCHAR(10) NOT NULL DEFAULT 'mujeres'",
    )
  }

  const [categoryColumns] = await pool.query(
    `SELECT COLUMN_NAME
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'producto' AND COLUMN_NAME = 'categoria'`,
    [process.env.DB_NAME || 'ropa'],
  )

  if (categoryColumns.length === 0) {
    await pool.execute(
      "ALTER TABLE producto ADD COLUMN categoria VARCHAR(30) NOT NULL DEFAULT ''",
    )
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`API lista en el puerto ${port}`)
  })
}

startServer().catch((error) => {
  console.error('No se pudo iniciar la API:', error)
  process.exit(1)
})
