import homepageBackground from '../imagenes/1.png'

function Inicio({ onNavigate }) {
  return (
    <section
      className="home-hero"
      id="inicio"
      style={{ '--home-background': `url(${homepageBackground})` }}
    >
      <div className="home-hero__copy">
        <p className="eyebrow">NUEVA TEMPORADA</p>
        <h1 className="home-hero__title">Vístete como tú.</h1>
        <p className="home-hero__description">
          Prendas cómodas y versátiles para acompañarte todos los días.
          Encuentra tu próximo look favorito.
        </p>
        <button
          className="shop-button"
          onClick={() => onNavigate('coleccion')}
          type="button"
        >
          Explorar colección
        </button>
      </div>
    </section>
  )
}

export default Inicio
