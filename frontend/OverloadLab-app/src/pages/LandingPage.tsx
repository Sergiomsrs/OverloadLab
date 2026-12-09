import { Link } from 'react-router'

function BrandMark() {
  return (
    <span className="landing-mark" aria-hidden="true">
      OL
    </span>
  )
}

function ArrowRightIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const steps = [
  {
    number: '01',
    title: 'Descubre tu nivel',
    description: 'Haz un test inicial y empieza desde donde estás hoy.',
  },
  {
    number: '02',
    title: 'Sigue tu plan',
    description: 'Completa sesiones progresivas, con el descanso que necesitas.',
  },
  {
    number: '03',
    title: 'Mide tu progreso',
    description: 'Registra tus entrenamientos y comprueba cuánto has avanzado.',
  },
]

export function LandingPage() {
  return (
    <div className="canvas-bg landing-page">
      <div className="landing-shell">
        <header className="landing-header">
          <Link className="landing-brand" to="/" aria-label="OverloadLab, inicio">
            <BrandMark />
            <span className="headline-md">OverloadLab</span>
          </Link>
          <Link className="landing-access-link" to="/inicio">
            Acceder
            <ArrowRightIcon />
          </Link>
        </header>

        <main>
          <section className="landing-hero" aria-labelledby="landing-title">
            <div className="landing-copy">
              <span className="label-sm text-accent">Tu progreso, repetición a repetición</span>
              <h1 id="landing-title" className="landing-title">
                Más fuerza.
                <br />
                <span>Un nivel cada vez.</span>
              </h1>
              <p className="body-md muted landing-description">
                Un plan progresivo de flexiones que se adapta a tu nivel. Entrena con constancia,
                sigue tu evolución y supera tu siguiente reto.
              </p>
              <Link className="btn-primary elev-3 label-lg landing-cta" to="/inicio">
                Acceder a OverloadLab
                <ArrowRightIcon />
              </Link>
              <p className="landing-note">Empieza con un test. No necesitas experiencia previa.</p>
            </div>

            <div className="landing-visual" aria-hidden="true">
              <div className="landing-visual-glow" />
              <div className="landing-progress-card elev-2">
                <span className="label-sm text-outline">El siguiente paso</span>
                <span className="landing-visual-number">01</span>
                <span className="landing-visual-title">Empieza a tu nivel</span>
                <div className="landing-visual-track">
                  <span />
                </div>
                <span className="body-md muted">Cada repetición cuenta.</span>
              </div>
              <span className="landing-orbit landing-orbit-one" />
              <span className="landing-orbit landing-orbit-two" />
            </div>
          </section>

          <section className="landing-steps" id="como-funciona" aria-labelledby="landing-steps-title">
            <div className="landing-steps-heading">
              <span className="label-sm text-accent">Simple y progresivo</span>
              <h2 id="landing-steps-title" className="headline-lg text-on-surface">Tu entrenamiento, paso a paso</h2>
            </div>
            <div className="landing-step-list">
              {steps.map((step) => (
                <article className="landing-step card elev-1" key={step.number}>
                  <span className="landing-step-number num">{step.number}</span>
                  <h3 className="headline-md text-on-surface">{step.title}</h3>
                  <p className="body-md muted">{step.description}</p>
                </article>
              ))}
            </div>
          </section>
        </main>

        <footer className="landing-footer">
          <span className="label-sm text-outline">OverloadLab · Entrena a tu ritmo</span>
          <a className="label-sm landing-footer-link" href="#como-funciona">Cómo funciona</a>
        </footer>
      </div>
    </div>
  )
}
