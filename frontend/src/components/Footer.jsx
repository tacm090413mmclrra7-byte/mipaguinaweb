function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__brand">
        <span>MODA &amp; ESTILO</span>
      </div>
      <div className="site-footer__tagline">
        <p>Encuentra prendas que reflejen tu estilo.</p>
        <p className="site-footer__name">Mariana Lizbeth Tlachi Cruz</p>
      </div>
      <small>© {new Date().getFullYear()} Moda &amp; Estilo</small>
    </footer>
  )
}

export default Footer
