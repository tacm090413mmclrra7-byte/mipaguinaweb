function Clientes() {
  return (
    <section className="clients" id="clientes" aria-labelledby="clients-title">
      <p className="eyebrow">CLIENTES</p>
      <h1 className="clients__title" id="clients-title">
        Nuestros clientes
      </h1>

      <div className="clients__grid">
        <article className="client-card">
          <span className="client-card__label">CLIENTES</span>
          <div>
            <h2>Clientes que confían en nosotros</h2>
            <p>Personas y organizaciones que encuentran su estilo con nosotros.</p>
          </div>
        </article>

        <article className="client-card">
          <span className="client-card__label">ALIADOS</span>
          <div>
            <h2>Proveedores y marcas</h2>
            <p>Alianzas para ofrecer productos variados y de calidad.</p>
          </div>
        </article>
      </div>
    </section>
  )
}

export default Clientes
