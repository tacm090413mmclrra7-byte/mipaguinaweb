const maximumApiAttempts = 5
const retryDelayMilliseconds = 400
const apiBaseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

function wait(milliseconds) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds)
  })
}

async function request(path, options = {}, attempt = 1) {
  let response

  try {
    response = await fetch(`${apiBaseUrl}/api/${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch (error) {
    if (attempt < maximumApiAttempts && error instanceof TypeError) {
      await wait(retryDelayMilliseconds * attempt)
      return request(path, options, attempt + 1)
    }
    throw error
  }

  if (
    attempt < maximumApiAttempts
    && [502, 503, 504].includes(response.status)
  ) {
    await wait(retryDelayMilliseconds * attempt)
    return request(path, options, attempt + 1)
  }

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  let result

  try {
    if (!contentType.includes('application/json')) {
      const responseText = await response.text()
      throw new Error(
        responseText
          ? `La API respondió con un formato no válido (${response.status}).`
          : `No se pudo conectar con la API (${response.status}).`,
      )
    }
    result = await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('La API devolvió una respuesta JSON no válida.', {
        cause: error,
      })
    }
    throw error
  }

  if (!response.ok) {
    throw new Error(result.error || 'No se pudo completar la solicitud.')
  }
  return result
}

export function getProducts() {
  return request('products')
}

export function createProduct(product) {
  return request('products', {
    method: 'POST',
    body: JSON.stringify(product),
  })
}

export function updateProduct(product) {
  return request(`products/${encodeURIComponent(product.id)}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  })
}

export function deleteProduct(id) {
  return request(`products/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getManufacturers() {
  return request('manufacturers')
}

export function createManufacturer(manufacturer) {
  return request('manufacturers', {
    method: 'POST',
    body: JSON.stringify(manufacturer),
  })
}

export function updateManufacturer(manufacturer) {
  return request(`manufacturers/${encodeURIComponent(manufacturer.id)}`, {
    method: 'PUT',
    body: JSON.stringify(manufacturer),
  })
}

export function deleteManufacturer(id) {
  return request(`manufacturers/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

