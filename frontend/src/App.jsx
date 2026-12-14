import { useEffect, useState } from 'react'
import Coleccion from './pages/Coleccion'
import Inicio from './pages/Inicio'
import Header from './components/Header'
import Footer from './components/Footer'
import MisionVision from './pages/MisionVision'
import SobreNosotros from './pages/SobreNosotros'
import Clientes from './pages/Clientes'
import Galeria from './pages/Galeria'
import Testimonios from './pages/Testimonios'
import Contacto from './pages/Contacto'
import RedesSociales from './pages/RedesSociales'
import Articulos from './pages/Articulos'
import Fabricantes from './pages/Fabricantes'
import sectionsBackground from './imagenes/2.png'
import {
  createManufacturer,
  createProduct,
  deleteManufacturer as deleteManufacturerFromApi,
  deleteProduct as deleteProductFromApi,
  getManufacturers,
  getProducts,
  updateManufacturer as updateManufacturerInApi,
  updateProduct as updateProductInApi,
} from './api'
import './App.css'

function App() {
  const [activeSection, setActiveSection] = useState('inicio')
  const [products, setProducts] = useState([])
  const [selectedProductIds, setSelectedProductIds] = useState([])
  const [manufacturers, setManufacturers] = useState([])
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    let active = true

    async function loadCatalog() {
      try {
        const [loadedProducts, loadedManufacturers] = await Promise.all([
          getProducts(),
          getManufacturers(),
        ])
        if (active) {
          setProducts(loadedProducts)
          setManufacturers(loadedManufacturers)
          setApiError('')
        }
      } catch (error) {
        if (active) {
          setApiError(`No se pudieron cargar los datos de MySQL: ${error.message}`)
        }
      }
    }

    loadCatalog()
    return () => {
      active = false
    }
  }, [])

  function navigateTo(section) {
    setActiveSection(section)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function addProduct(product) {
    try {
      const savedProduct = await createProduct(product)
      setProducts((currentProducts) => [savedProduct, ...currentProducts])
      setApiError('')
      return savedProduct
    } catch (error) {
      setApiError(`No se pudo guardar el producto: ${error.message}`)
      throw error
    }
  }

  async function updateProduct(updatedProduct) {
    try {
      const savedProduct = await updateProductInApi(updatedProduct)
      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === savedProduct.id ? savedProduct : product,
        ),
      )
      setApiError('')
      return savedProduct
    } catch (error) {
      setApiError(`No se pudo modificar el producto: ${error.message}`)
      throw error
    }
  }

  async function deleteProduct(productId) {
    try {
      await deleteProductFromApi(productId)
      setProducts((currentProducts) =>
        currentProducts.filter((product) => product.id !== productId),
      )
      setSelectedProductIds((currentIds) =>
        currentIds.filter((id) => id !== productId),
      )
      setApiError('')
    } catch (error) {
      setApiError(`No se pudo borrar el producto: ${error.message}`)
      throw error
    }
  }

  async function addManufacturer(manufacturer) {
    try {
      const savedManufacturer = await createManufacturer(manufacturer)
      setManufacturers((currentManufacturers) => [
        savedManufacturer,
        ...currentManufacturers,
      ])
      setApiError('')
      return savedManufacturer
    } catch (error) {
      setApiError(`No se pudo guardar el fabricante: ${error.message}`)
      throw error
    }
  }

  async function deleteManufacturer(manufacturerId) {
    try {
      await deleteManufacturerFromApi(manufacturerId)
      setManufacturers((currentManufacturers) =>
        currentManufacturers.filter((manufacturer) => manufacturer.id !== manufacturerId),
      )
      setProducts((currentProducts) =>
        currentProducts.map((product) => (
          product.fabricanteId === manufacturerId
            ? { ...product, fabricanteId: '' }
            : product
        )),
      )
      setApiError('')
    } catch (error) {
      setApiError(`No se pudo eliminar el fabricante: ${error.message}`)
      throw error
    }
  }

  async function updateManufacturer(updatedManufacturer) {
    try {
      const savedManufacturer = await updateManufacturerInApi(updatedManufacturer)
      setManufacturers((currentManufacturers) =>
        currentManufacturers.map((manufacturer) =>
          manufacturer.id === savedManufacturer.id ? savedManufacturer : manufacturer,
        ),
      )
      setApiError('')
      return savedManufacturer
    } catch (error) {
      setApiError(`No se pudo modificar el fabricante: ${error.message}`)
      throw error
    }
  }

  function toggleProductSelection(productId) {
    setSelectedProductIds((currentIds) => (
      currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId]
    ))
  }

  const selectedProducts = products.filter((product) =>
    selectedProductIds.includes(product.id),
  )

  return (
    <div
      className="store-page"
      style={{ '--sections-background': `url(${sectionsBackground})` }}
    >
      <Header activeSection={activeSection} onNavigate={navigateTo} />
      <main>
        {apiError && <p className="api-error" role="alert">{apiError}</p>}
        {activeSection === 'inicio' && <Inicio onNavigate={navigateTo} />}
        {activeSection === 'coleccion' && (
          <Coleccion
            products={products}
            selectedProductIds={selectedProductIds}
            onToggleProduct={toggleProductSelection}
            onNavigate={navigateTo}
          />
        )}
        {activeSection === 'sobre-nosotros' && <SobreNosotros />}
        {activeSection === 'mision-vision' && <MisionVision />}
        {activeSection === 'clientes' && <Clientes />}
        {activeSection.startsWith('galeria-') && (
          <Galeria
            products={products}
            gender={activeSection === 'galeria-hombres' ? 'hombres' : 'mujeres'}
            selectedProductIds={selectedProductIds}
            onToggleProduct={toggleProductSelection}
            onNavigate={navigateTo}
          />
        )}
        {activeSection === 'articulos' && (
          <Articulos
            products={products}
            manufacturers={manufacturers}
            onAddProduct={addProduct}
            onUpdateProduct={updateProduct}
            onDeleteProduct={deleteProduct}
          />
        )}
        {activeSection === 'fabricantes' && (
          <Fabricantes
            manufacturers={manufacturers}
            onAddManufacturer={addManufacturer}
            onUpdateManufacturer={updateManufacturer}
            onDeleteManufacturer={deleteManufacturer}
          />
        )}
        {activeSection === 'testimonios' && <Testimonios />}
        {activeSection === 'pedido' && (
          <Contacto
            mode="pedido"
            onAddProduct={addProduct}
            selectedProducts={selectedProducts}
            onNavigate={navigateTo}
          />
        )}
        {activeSection === 'redes-sociales' && <RedesSociales />}
      </main>
      <Footer />
    </div>
  )
}

export default App
