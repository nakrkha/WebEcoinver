import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './HomePage.css'
import cucumberCutImage from '../assets/cutouts/cucumber-cut-clean.png'
import ScrollCucumberModel from '../components/ScrollCucumberModel'

gsap.registerPlugin(ScrollTrigger)

function SideIconCluster({ side }) {
  const isLeft = side === 'left'

  return (
    <div className={`home-side-art-collage ${isLeft ? 'is-left' : 'is-right'}`} aria-hidden="true">
      <span className="home-side-blob-shape home-side-blob-shape-main home-side-float-slow"></span>
      <span className="home-side-blob-shape home-side-blob-shape-soft home-side-float-fast"></span>
      <span className="home-side-blob-shape home-side-blob-shape-accent home-side-float-slow"></span>
      <span className="home-side-orbit home-side-orbit-a home-side-float-fast"></span>
      <span className="home-side-orbit home-side-orbit-b home-side-float-slow"></span>
    </div>
  )
}

function HomePage() {
  const pageRef = useRef(null)
  const verticalSectionRef = useRef(null)
  const verticalVegetableRef = useRef(null)
  const verticalLeftArtRef = useRef(null)
  const verticalRightArtRef = useRef(null)
  const horizontalSectionRef = useRef(null)
  const pinRef = useRef(null)
  const trackRef = useRef(null)
  const introPanelRef = useRef(null)
  const cucumberPanelRef = useRef(null)
  const cutPanelRef = useRef(null)
  const cutVegetableRef = useRef(null)
  const verticalMotionRef = useRef({
    rotationX: 0.12,
    rotationY: -0.04,
    rotationZ: 0.04,
    positionX: 0,
    positionY: 0.3,
    scale: 1.08,
  })
  const modelMotionRef = useRef({
    rotationX: 0.18,
    rotationY: -0.06,
    rotationZ: 0.05,
    positionX: 0,
    positionY: 0.34,
    scale: 1.12,
  })

  useEffect(() => {
    const section = pageRef.current
    const verticalSection = verticalSectionRef.current
    const verticalVegetable = verticalVegetableRef.current
    const verticalLeftArt = verticalLeftArtRef.current
    const verticalRightArt = verticalRightArtRef.current
    const horizontalSection = horizontalSectionRef.current
    const pin = pinRef.current
    const track = trackRef.current
    const introPanel = introPanelRef.current
    const cucumberPanel = cucumberPanelRef.current
    const cutPanel = cutPanelRef.current
    const cutVegetable = cutVegetableRef.current

    if (
      !section ||
      !verticalSection ||
      !verticalVegetable ||
      !verticalLeftArt ||
      !verticalRightArt ||
      !horizontalSection ||
      !pin ||
      !track ||
      !introPanel ||
      !cucumberPanel ||
      !cutPanel ||
      !cutVegetable
    ) {
      return undefined
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      return undefined
    }

    const ctx = gsap.context(() => {
      const getScrollDistance = () => Math.max(track.scrollWidth - pin.offsetWidth, 1)

      gsap.set(cucumberPanel, { autoAlpha: 1, scale: 0.92 })
      gsap.set(cutPanel, { autoAlpha: 0.18, scale: 0.84 })
      gsap.set(cutVegetable, { xPercent: 14, rotate: -8 })
      gsap.set(verticalVegetable, { yPercent: 0, scale: 1 })
      gsap.set(verticalLeftArt, { xPercent: -1, autoAlpha: 1, scale: 1.04 })
      gsap.set(verticalRightArt, { xPercent: 1, autoAlpha: 1, scale: 1.04 })
      gsap.set('.home-cut-slice', { autoAlpha: 0, scale: 0.72, y: 18 })
      gsap.set('.home-cut-bubble', { autoAlpha: 0 })

      gsap.to('.home-side-float-slow', {
        y: -10,
        repeat: -1,
        yoyo: true,
        duration: 4.2,
        ease: 'sine.inOut',
      })

      gsap.to('.home-side-float-fast', {
        y: -16,
        repeat: -1,
        yoyo: true,
        duration: 3.2,
        ease: 'sine.inOut',
      })

      gsap.to('.home-side-orbit, .home-hero-speck, .home-hero-drop', {
        y: -14,
        repeat: -1,
        yoyo: true,
        stagger: 0.1,
        duration: 3.6,
        ease: 'sine.inOut',
      })

      gsap.to('.home-cut-bubble', {
        y: -26,
        x: (index) => (index % 2 === 0 ? -12 : 12),
        repeat: -1,
        yoyo: true,
        duration: (index) => 2.2 + index * 0.25,
        ease: 'sine.inOut',
      })

      gsap
        .timeline({
          defaults: {
            ease: 'none',
          },
          scrollTrigger: {
            trigger: verticalSection,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.05,
          },
        })
        .to(
          verticalVegetable,
          {
            yPercent: 48,
            xPercent: 8,
            scale: 0.94,
          },
          0,
        )
        .to(
          verticalLeftArt,
          {
            xPercent: -20,
            yPercent: 6,
            autoAlpha: 0.2,
            scale: 0.94,
          },
          0,
        )
        .to(
          verticalRightArt,
          {
            xPercent: 20,
            yPercent: 4,
            autoAlpha: 0.2,
            scale: 0.94,
          },
          0,
        )
        .to(
          verticalMotionRef.current,
          {
            rotationX: Math.PI * 1.65,
            rotationY: 0.16,
            rotationZ: -0.12,
            positionX: 0.18,
            positionY: 0.28,
            scale: 1.14,
          },
          0,
        )
        .to(
          verticalMotionRef.current,
          {
            rotationY: 0.24,
            rotationZ: -0.04,
            positionX: 0.24,
          },
          0.56,
        )
        .to(
          '.home-vertical-haze',
          {
            scale: 1.12,
            opacity: 0.84,
          },
          0.12,
        )

      gsap
        .timeline({
          defaults: {
            ease: 'none',
          },
          scrollTrigger: {
            trigger: horizontalSection,
            start: 'top top',
            end: () => `+=${getScrollDistance()}`,
            scrub: 1,
            pin,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
        .to(
          track,
          {
            x: () => -getScrollDistance(),
          },
          0,
        )
        .to(
          modelMotionRef.current,
          {
            rotationX: Math.PI * 2.35,
            rotationY: 0.12,
            rotationZ: -0.14,
            positionX: 0.16,
            positionY: 0.32,
            scale: 1.18,
          },
          0.16,
        )
        .to(
          modelMotionRef.current,
          {
            rotationY: 0.22,
            rotationZ: -0.02,
            positionX: 0.22,
          },
          0.58,
        )
        .to(
          introPanel,
          {
            autoAlpha: 0.28,
            scale: 0.9,
            xPercent: -8,
          },
          0.18,
        )
        .to(
          cucumberPanel,
          {
            scale: 1,
            xPercent: 0,
          },
          0.3,
        )
        .to(
          '.home-horizontal-haze',
          {
            opacity: 1,
            scale: 1.12,
          },
          0.24,
        )
        .to(
          cucumberPanel,
          {
            scale: 0.92,
            xPercent: -4,
          },
          0.64,
        )
        .to(
          cutPanel,
          {
            autoAlpha: 1,
            scale: 1,
            xPercent: 0,
          },
          0.72,
        )
        .to(
          cutVegetable,
          {
            xPercent: 0,
            rotate: 0,
          },
          0.76,
        )
        .to(
          '.home-cut-slice',
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            stagger: 0.04,
          },
          0.78,
        )
        .to(
          '.home-cut-bubble',
          {
            autoAlpha: 1,
            stagger: 0.04,
          },
          0.8,
        )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section className="home-page" aria-label="Inicio" ref={pageRef}>
      <section className="home-vertical-intro" ref={verticalSectionRef}>
        <div className="home-vertical-sticky">
          <div className="home-vertical-stage">
            <div className="home-vertical-haze" aria-hidden="true"></div>
            <div className="home-side-art home-side-art-left" ref={verticalLeftArtRef}>
              <SideIconCluster side="left" />
            </div>
            <div className="home-side-art home-side-art-right" ref={verticalRightArtRef}>
              <SideIconCluster side="right" />
            </div>
            <div className="home-hero-particles" aria-hidden="true">
              <span className="home-hero-speck home-hero-speck-a"></span>
              <span className="home-hero-speck home-hero-speck-b"></span>
              <span className="home-hero-speck home-hero-speck-c"></span>
              <span className="home-hero-speck home-hero-speck-d"></span>
              <span className="home-hero-speck home-hero-speck-e"></span>
              <span className="home-hero-drop home-hero-drop-a"></span>
              <span className="home-hero-drop home-hero-drop-b"></span>
              <span className="home-hero-drop home-hero-drop-c"></span>
            </div>

            <div className="home-vertical-vegetable" ref={verticalVegetableRef}>
              <div className="home-vegetable-wrap home-vegetable-wrap-intro">
                <div className="home-fall-shadow home-fall-shadow-intro"></div>
                <div className="home-vegetable-stage home-vegetable-stage-intro">
                  <div className="home-vegetable-model">
                    <ScrollCucumberModel motionRef={verticalMotionRef} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-horizontal" ref={horizontalSectionRef}>
        <div className="home-horizontal-pin" ref={pinRef}>
          <div className="home-horizontal-haze" aria-hidden="true"></div>

          <div className="home-horizontal-track" ref={trackRef}>
            <article className="home-panel home-panel-intro" ref={introPanelRef}>
              <div className="home-panel-shell">
                <div className="home-panel-blank" aria-hidden="true"></div>
              </div>
            </article>

            <article className="home-panel home-panel-cucumber" ref={cucumberPanelRef}>
              <div className="home-panel-shell">
                <div className="home-vegetable-wrap">
                  <div className="home-fall-shadow"></div>
                  <div className="home-vegetable-stage">
                    <div className="home-vegetable-model">
                      <ScrollCucumberModel motionRef={modelMotionRef} />
                    </div>
                  </div>
                </div>
              </div>
            </article>

            <article className="home-panel home-panel-cut" ref={cutPanelRef}>
              <div className="home-panel-shell home-panel-shell-cut">
                <div className="home-cut-stage">
                  <span className="home-cut-bubble"></span>
                  <span className="home-cut-bubble home-cut-bubble-second"></span>
                  <span className="home-cut-bubble home-cut-bubble-third"></span>

                  <div className="home-cut-slices" aria-hidden="true">
                    <span className="home-cut-slice home-cut-slice-a"></span>
                    <span className="home-cut-slice home-cut-slice-b"></span>
                    <span className="home-cut-slice home-cut-slice-c"></span>
                  </div>

                  <img
                    ref={cutVegetableRef}
                    className="home-cut-vegetable"
                    src={cucumberCutImage}
                    alt="Pepino cortado presentado al final del scroll lateral"
                  />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </section>
  )
}

export default HomePage
