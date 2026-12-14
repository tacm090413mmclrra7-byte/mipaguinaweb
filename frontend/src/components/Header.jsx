import { useState } from "react";
import logo from "../imagenes/Logotipo de moda LA en lavanda.png";

function Header({ activeSection, onNavigate }) {
  const [menuAdministracion, setMenuAdministracion] = useState(false);
  const [menuGaleria, setMenuGaleria] = useState(false);
  const [menuContacto, setMenuContacto] = useState(false);
  const [menuMovil, setMenuMovil] = useState(false);

  function navegar(section) {
    onNavigate(section);
    setMenuAdministracion(false);
    setMenuGaleria(false);
    setMenuContacto(false);
    setMenuMovil(false);
  }

  return (
    <header className="site-header">
      <button
        className="site-header__brand"
        type="button"
        onClick={() => navegar("inicio")}
      >
        <img
          className="site-header__logo"
          src={logo}
          alt="Moda y Estilo"
        />
      </button>

      <button
        className="site-header__menu"
        type="button"
        aria-expanded={menuMovil}
        aria-controls="main-navigation"
        onClick={() => setMenuMovil((abierto) => !abierto)}
      >
        <span />
        <span />
        <span />
        <span className="sr-only">Abrir menú</span>
      </button>

      <nav
        id="main-navigation"
        className={`site-header__nav${menuMovil ? " site-header__nav--open" : ""}`}
        aria-label="Menú principal"
      >
        <button
          type="button"
          aria-current={activeSection === "inicio" ? "page" : undefined}
          onClick={() => navegar("inicio")}
        >
          Inicio
        </button>
        <button
          type="button"
          aria-current={activeSection === "sobre-nosotros" ? "page" : undefined}
          onClick={() => navegar("sobre-nosotros")}
        >
          Sobre nosotros
        </button>
        <button
          type="button"
          aria-current={activeSection === "mision-vision" ? "page" : undefined}
          onClick={() => navegar("mision-vision")}
        >
          Misión y visión
        </button>
        <button
          type="button"
          aria-current={activeSection === "clientes" ? "page" : undefined}
          onClick={() => navegar("clientes")}
        >
          Clientes y aliados
        </button>
        <div className="menu-galeria">
          <button
            type="button"
            aria-current={activeSection.startsWith("galeria-") ? "page" : undefined}
            aria-expanded={menuGaleria}
            aria-controls="gallery-submenu"
            onClick={() => setMenuGaleria((abierto) => !abierto)}
          >
            Galería <span aria-hidden="true">▾</span>
          </button>

          {menuGaleria && (
            <div id="gallery-submenu" className="submenu-galeria">
              <button type="button" onClick={() => navegar("galeria-mujeres")}>
                Mujeres
              </button>
              <button type="button" onClick={() => navegar("galeria-hombres")}>
                Hombres
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          aria-current={activeSection === "testimonios" ? "page" : undefined}
          onClick={() => navegar("testimonios")}
        >
          Testimonios
        </button>
        <div className="menu-contacto">
          <button
            type="button"
            aria-current={activeSection === "pedido" ? "page" : undefined}
            aria-expanded={menuContacto}
            aria-controls="contact-submenu"
            onClick={() => setMenuContacto((abierto) => !abierto)}
          >
            Contacto <span aria-hidden="true">▾</span>
          </button>

          {menuContacto && (
            <div id="contact-submenu" className="submenu-contacto">
              <button type="button" onClick={() => navegar("pedido")}>
                Pedido
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          aria-current={activeSection === "redes-sociales" ? "page" : undefined}
          onClick={() => navegar("redes-sociales")}
        >
          Redes sociales
        </button>

        <div className="menu-administracion">
          <button
            type="button"
            aria-expanded={menuAdministracion}
            aria-controls="administration-submenu"
            onClick={() => setMenuAdministracion((abierto) => !abierto)}
          >
            Administración <span aria-hidden="true">▾</span>
          </button>

          {menuAdministracion && (
            <div
              id="administration-submenu"
              className="submenu-administracion"
            >
              <button type="button" onClick={() => navegar("fabricantes")}>
                Fabricantes
              </button>
              <button type="button" onClick={() => navegar("articulos")}>
                Artículos
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Header;