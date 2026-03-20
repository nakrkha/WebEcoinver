import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import Header from './Header'
import zucchiniCutout from '../assets/cutouts/zucchini.png'
import './Hero.css'

function Hero() {
  const heroRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: {
          duration: 0.92,
          ease: 'power3.out',
        },
      })

      tl.from('.hero-title-line', { opacity: 0, y: -52, stagger: 0.12 })
        .from('.hero-product', { opacity: 0, y: 34, scale: 0.92, stagger: 0.14 }, '-=0.7')
        .from('.hero-fact', { opacity: 0, y: 22, stagger: 0.12 }, '-=0.55')

      gsap.to('.hero-product-main', {
        y: -16,
        rotation: -2,
        duration: 3.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      gsap.to('.hero-product-accent', {
        y: (index) => (index === 0 ? 14 : -14),
        rotation: (index) => (index === 0 ? -6 : 7),
        duration: (index) => 3 + Math.max(index, 1) * 0.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      gsap.to('.hero-stage-ring', {
        rotate: 360,
        duration: 20,
        repeat: -1,
        ease: 'none',
        transformOrigin: 'center center',
      })

      gsap.to('.hero-stage-glow', {
        scale: 1.08,
        opacity: 0.95,
        duration: 3.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    }, heroRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="hero-section" id="inicio" ref={heroRef}>
      <Header />

      <div className="hero-grid">
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="hero-title-line hero-title-brand">
              <img src="/ecoinver.png" alt="Ecoinver" className="hero-title-logo" />
            </span>
            <span className="hero-title-line">Productos unicos</span>
            <span className="hero-title-line">para gente unica.</span>
          </h1>
        </div>

        <div className="hero-stage">
          <div className="hero-stage-glow"></div>
          <div className="hero-stage-ring"></div>
          <div className="hero-stage-panel"></div>

          <img
            className="hero-product hero-product-main"
            src={zucchiniCutout}
            alt="Calabacin recortado sin fondo"
          />
          <img
            className="hero-product hero-product-accent hero-product-pepper"
            src="/pimineto.png"
            alt="Pimiento rojo real recortado sin fondo"
          />
          <img
            className="hero-product hero-product-accent hero-product-tomato"
            src="/tomate.png"
            alt="Tomate real recortado sin fondo"
          />

          <article className="hero-fact hero-fact-top">
            <span>Producto real</span>
            <strong>Sin marco fotografico</strong>
          </article>

          <article className="hero-fact hero-fact-bottom">
            <span>Direccion visual</span>
            <strong>Mas fresca, mas editorial</strong>
          </article>
        </div>
      </div>
    </section>
  )
}

export default Hero
