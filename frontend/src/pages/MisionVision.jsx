function MisionVision() {
  return (
    <section className="mission-vision" id="mision-vision">
      <div className="mission-vision__cherry mission-vision__cherry--left" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="mission-vision__hanger" aria-hidden="true">
        <span className="mission-vision__hanger-hook" />
        <span className="mission-vision__dress" />
      </div>
      <header className="mission-vision__header">
        <p className="eyebrow">NUESTRO PROPÓSITO</p>
        <h1 className="mission-vision__title">Misión y visión</h1>
      </header>
      <div className="mission-vision__cards">
        <article className="mission-vision__card">
          <span>01</span>
          <h2>Misión</h2>
          <p>
            Ofrecer prendas versátiles y cómodas que ayuden a cada persona a
            expresar su estilo y sentirse bien en su día a día.
          </p>
        </article>
        <article className="mission-vision__card">
          <span>02</span>
          <h2>Visión</h2>
          <p>
            Ser una tienda de ropa cercana e inspiradora, reconocida por ayudar
            a nuestros clientes a encontrar prendas que vayan con ellos.
          </p>
        </article>
      </div>
    </section>
  )
}

export default MisionVision
