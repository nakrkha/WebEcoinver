import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import broccoliImage from '../assets/cutouts/broccoli.png'
import './ScrollVegetableFeature.css'

gsap.registerPlugin(ScrollTrigger)

function ScrollVegetableFeature() {
  const sectionRef = useRef(null)
  const modelRef = useRef(null)
  const glowRef = useRef(null)
  const copyRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    const model = modelRef.current
    const glow = glowRef.current
    const copy = copyRef.current

    if (!section || !model || !glow || !copy) {
      return undefined
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      return undefined
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        copy.children,
        { autoAlpha: 0, y: 34 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 72%',
          },
        },
      )

      gsap.fromTo(
        model,
        {
          autoAlpha: 0,
          scale: 0.84,
          rotateX: -8,
          rotateY: -18,
        },
        {
          autoAlpha: 1,
          scale: 1,
          rotateX: 6,
          rotateY: 360,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.08,
          },
        },
      )

      gsap.to(glow, {
        yPercent: -18,
        xPercent: 10,
        scale: 1.14,
        opacity: 0.96,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2,
        },
      })

      gsap.to('.vegetable-particle-left', {
        yPercent: -22,
        xPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.15,
        },
      })

      gsap.to('.vegetable-particle-right', {
        yPercent: 18,
        xPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.1,
        },
      })
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section className="vegetable-story" id="hortaliza" ref={sectionRef}>
      <div className="vegetable-story-sticky">
        <div className="vegetable-story-shell">
          <div className="vegetable-story-copy" ref={copyRef}>
            <span className="vegetable-story-kicker">Scroll experience</span>
            <h2 className="vegetable-story-title">Una hortaliza que gira con tu scroll.</h2>
            <p className="vegetable-story-text">
              La pieza permanece centrada y fija en pantalla mientras rota en 3D de forma
              progresiva, con un movimiento suave, natural y totalmente sincronizado con el gesto
              del usuario.
            </p>
          </div>

          <div className="vegetable-stage">
            <div className="vegetable-stage-glow" ref={glowRef}></div>
            <div className="vegetable-stage-aura"></div>
            <div className="vegetable-stage-ground"></div>
            <span className="vegetable-particle vegetable-particle-left"></span>
            <span className="vegetable-particle vegetable-particle-right"></span>

            <div className="vegetable-model-shell">
              <div className="vegetable-model-shadow"></div>
              <div className="vegetable-model" ref={modelRef}>
                <img
                  className="vegetable-model-face vegetable-model-face-front"
                  src={broccoliImage}
                  alt="Brocoli fresco en rotacion 3D"
                />
                <img
                  className="vegetable-model-face vegetable-model-face-back"
                  src={broccoliImage}
                  alt=""
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="vegetable-scroll-pill">Scroll para rotar</div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ScrollVegetableFeature
