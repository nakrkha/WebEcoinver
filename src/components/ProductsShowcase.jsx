import { startTransition, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import cucumberCutImage from '../assets/cutouts/cucumber-cut-clean.png'
import eggplantImage from '../assets/cutouts/eggplant.png'
import eggplantWholeImage from '../assets/cutouts/eggplant-whole.png'
import broccoliImage from '../assets/cutouts/broccoli.png'
import pepperCutImage from '../assets/cutouts/pepper-cut-clean.png'
import tomatoSliceImage from '../assets/cutouts/tomato-slice-clean.png'
import zucchiniCutImage from '../assets/cutouts/zucchini.png'
import './ProductsShowcase.css'

const products = [
  {
    id: 'pepino',
    name: 'Pepino',
    image: '/pepino.png',
    cutImage: cucumberCutImage,
    alt: 'Pepino entero recortado sin fondo',
    cutAlt: 'Pepino cortado recortado sin fondo',
    accent: '#DFF3C6',
  },
  {
    id: 'calabacin',
    name: 'Calabacin',
    image: '/calabacin.png',
    cutImage: zucchiniCutImage,
    alt: 'Calabacin entero recortado sin fondo',
    cutAlt: 'Calabacin cortado recortado sin fondo',
    accent: '#D0E8A8',
  },
  {
    id: 'pimiento',
    name: 'Pimiento',
    image: '/pimineto.png',
    cutImage: pepperCutImage,
    alt: 'Pimiento entero recortado sin fondo',
    cutAlt: 'Pimiento cortado recortado sin fondo',
    accent: '#FFD9A9',
  },
  {
    id: 'berenjena',
    name: 'Berenjena',
    image: eggplantWholeImage,
    cutImage: eggplantImage,
    alt: 'Berenjena entera recortada sin fondo',
    cutAlt: 'Berenjena cortada recortada sin fondo',
    accent: '#D9D0F5',
  },
  {
    id: 'tomate',
    name: 'Tomate',
    image: '/tomate.png',
    cutImage: tomatoSliceImage,
    alt: 'Tomate entero recortado sin fondo',
    cutAlt: 'Rodaja de tomate recortada sin fondo',
    accent: '#FFD3C8',
  },
  {
    id: 'exoticos',
    name: 'Brocoli',
    image: broccoliImage,
    alt: 'Brocoli recortado sin fondo',
    accent: '#D8E9C1',
  },
]

function ProductsShowcase() {
  const [selectedId, setSelectedId] = useState(products[1].id)
  const [isCutView, setIsCutView] = useState(false)
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const viewerRef = useRef(null)
  const imageRef = useRef(null)
  const knifeCursorRef = useRef(null)
  const cardsTrackRef = useRef(null)
  const knifeActiveRef = useRef(false)

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === selectedId) ?? products[0],
    [selectedId],
  )
  const hasCutVersion = Boolean(selectedProduct.cutImage)
  const displayedImage = isCutView && hasCutVersion ? selectedProduct.cutImage : selectedProduct.image
  const displayedAlt = isCutView && hasCutVersion ? selectedProduct.cutAlt : selectedProduct.alt

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.products-header > *', {
        opacity: 0,
        y: 34,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
      })

      gsap.from('.products-stage', {
        opacity: 0,
        y: 40,
        scale: 0.97,
        duration: 0.9,
        ease: 'power3.out',
        delay: 0.1,
      })

      gsap.from('.product-card', {
        opacity: 0,
        y: 28,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.18,
      })

      const cards = gsap.utils.toArray('.product-card')
      const cleanups = cards.map((card) => {
        const rotateXTo = gsap.quickTo(card, 'rotateX', { duration: 0.35, ease: 'power3.out' })
        const rotateYTo = gsap.quickTo(card, 'rotateY', { duration: 0.35, ease: 'power3.out' })
        const yTo = gsap.quickTo(card, 'y', { duration: 0.35, ease: 'power3.out' })

        const onMove = (event) => {
          const rect = card.getBoundingClientRect()
          const offsetX = (event.clientX - rect.left) / rect.width - 0.5
          const offsetY = (event.clientY - rect.top) / rect.height - 0.5

          rotateYTo(offsetX * 12)
          rotateXTo(offsetY * -10)
          yTo(-10)
        }

        const onLeave = () => {
          rotateXTo(0)
          rotateYTo(0)
          yTo(0)
        }

        card.addEventListener('pointermove', onMove)
        card.addEventListener('pointerleave', onLeave)

        return () => {
          card.removeEventListener('pointermove', onMove)
          card.removeEventListener('pointerleave', onLeave)
        }
      })

      return () => {
        cleanups.forEach((cleanup) => cleanup())
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!stageRef.current || !viewerRef.current || !knifeCursorRef.current) {
      return undefined
    }

    const viewer = viewerRef.current
    const stage = stageRef.current
    const knifeCursor = knifeCursorRef.current
    const xTo = gsap.quickTo(viewer, 'x', { duration: 0.45, ease: 'power3.out' })
    const yTo = gsap.quickTo(viewer, 'y', { duration: 0.45, ease: 'power3.out' })
    const rotateXTo = gsap.quickTo(viewer, 'rotateX', { duration: 0.45, ease: 'power3.out' })
    const rotateYTo = gsap.quickTo(viewer, 'rotateY', { duration: 0.45, ease: 'power3.out' })
    const knifeXTo = gsap.quickTo(knifeCursor, 'x', { duration: 0.18, ease: 'power2.out' })
    const knifeYTo = gsap.quickTo(knifeCursor, 'y', { duration: 0.18, ease: 'power2.out' })
    const knifeRotateTo = gsap.quickTo(knifeCursor, 'rotate', { duration: 0.22, ease: 'power2.out' })
    const knifeOpacityTo = gsap.quickTo(knifeCursor, 'opacity', { duration: 0.18, ease: 'power2.out' })
    const knifeScaleTo = gsap.quickTo(knifeCursor, 'scale', { duration: 0.18, ease: 'power2.out' })

    const onPointerMove = (event) => {
      const rect = stage.getBoundingClientRect()
      const offsetX = (event.clientX - rect.left) / rect.width - 0.5
      const offsetY = (event.clientY - rect.top) / rect.height - 0.5
      const imageRect = imageRef.current?.getBoundingClientRect()
      const cursorPadding = 44
      const isNearImage = imageRect
        ? event.clientX >= imageRect.left - cursorPadding &&
          event.clientX <= imageRect.right + cursorPadding &&
          event.clientY >= imageRect.top - cursorPadding &&
          event.clientY <= imageRect.bottom + cursorPadding
        : false

      xTo(offsetX * 24)
      yTo(offsetY * 20)
      rotateYTo(offsetX * 18)
      rotateXTo(offsetY * -18)

      if (isNearImage) {
        knifeXTo(event.clientX - rect.left)
        knifeYTo(event.clientY - rect.top)
        knifeRotateTo(offsetX * 10 - 24)
        knifeOpacityTo(1)
        knifeScaleTo(1)
        knifeActiveRef.current = true
        stage.classList.add('is-knife-cursor')
      } else {
        knifeOpacityTo(0)
        knifeScaleTo(0.86)
        knifeActiveRef.current = false
        stage.classList.remove('is-knife-cursor')
      }
    }

    const onPointerLeave = () => {
      xTo(0)
      yTo(0)
      rotateXTo(0)
      rotateYTo(0)
      knifeOpacityTo(0)
      knifeScaleTo(0.86)
      knifeActiveRef.current = false
      stage.classList.remove('is-knife-cursor')
    }

    stage.addEventListener('pointermove', onPointerMove)
    stage.addEventListener('pointerleave', onPointerLeave)

    return () => {
      stage.removeEventListener('pointermove', onPointerMove)
      stage.removeEventListener('pointerleave', onPointerLeave)
      knifeOpacityTo(0)
      knifeActiveRef.current = false
      stage.classList.remove('is-knife-cursor')
    }
  }, [])

  useEffect(() => {
    if (!imageRef.current) {
      return
    }

    gsap.fromTo(
      imageRef.current,
      { autoAlpha: 0, scale: 0.84, rotate: -10, y: 26 },
      { autoAlpha: 1, scale: 1, rotate: 0, y: 0, duration: 0.55, ease: 'power3.out' },
    )
  }, [selectedId, isCutView])

  const handleSelect = (id) => {
    startTransition(() => {
      setIsCutView(false)
      setSelectedId(id)
    })
  }

  const handleSliceToggle = () => {
    if (!knifeActiveRef.current || !hasCutVersion) {
      return
    }

    gsap
      .timeline()
      .to(knifeCursorRef.current, { rotate: -46, x: '+=10', y: '+=8', duration: 0.12, ease: 'power2.in' })
      .to(knifeCursorRef.current, { rotate: -18, x: '-=6', y: '-=4', duration: 0.18, ease: 'power2.out' })

    gsap.fromTo(
      viewerRef.current,
      { scale: 1, rotate: 0 },
      { scale: 1.03, rotate: -2, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.inOut' },
    )

    setIsCutView((current) => !current)
  }

  const scrollCards = (direction) => {
    const track = cardsTrackRef.current
    if (!track) {
      return
    }

    const amount = Math.min(track.clientWidth * 0.82, 420)
    track.scrollBy({
      left: direction * amount,
      behavior: 'smooth',
    })
  }

  return (
    <section className="products-section" id="productos" ref={sectionRef}>
      <div className="products-shell">
        <div className="products-header">
          <span className="products-kicker">Productos</span>
          <h2 className="products-title">Las piezas completas son las que mandan.</h2>
          <p className="products-copy">
            Cambia de producto con los cards y acerca el cuchillo a la pieza principal.
            Al hacer click alterna entre la version entera y la cortada.
          </p>
        </div>

        <div className="products-stage" ref={stageRef}>
          <div className="products-stage-blob"></div>
          <div className="products-stage-glow"></div>
          <div className="products-stage-spark products-stage-spark-left"></div>
          <div className="products-stage-spark products-stage-spark-right"></div>
          <div className="products-knife-cursor" ref={knifeCursorRef} aria-hidden="true"></div>

          <div className="products-stage-copy">
            <strong>{selectedProduct.name}</strong>
            <span>{isCutView && hasCutVersion ? 'Cortado' : 'Entero'}</span>
          </div>

          <div className="products-viewer" ref={viewerRef}>
            <button
              className={`products-viewer-surface${isCutView ? ' is-cut' : ''}`}
              type="button"
              onClick={handleSliceToggle}
              aria-label={
                hasCutVersion
                  ? `Mostrar ${selectedProduct.name} ${isCutView ? 'entero' : 'cortado'}`
                  : `${selectedProduct.name} sin version cortada disponible`
              }
              style={{ '--product-accent': selectedProduct.accent }}
            >
              <img
                key={`${selectedProduct.id}-${isCutView ? 'cut' : 'whole'}`}
                ref={imageRef}
                className="products-viewer-image"
                src={displayedImage}
                alt={displayedAlt}
              />
            </button>
          </div>
        </div>

        <div className="products-carousel">
          <button
            className="products-arrow products-arrow-left"
            type="button"
            aria-label="Ver productos anteriores"
            onClick={() => scrollCards(-1)}
          >
            <span aria-hidden="true">{'<'}</span>
          </button>

          <div
            className="products-track"
            ref={cardsTrackRef}
            role="list"
            aria-label="Lista de productos"
          >
            {products.map((product) => {
              const isActive = product.id === selectedProduct.id

              return (
                <button
                  key={product.id}
                  className={`product-card product-card-${product.id}${isActive ? ' is-active' : ''}`}
                  type="button"
                  onClick={() => handleSelect(product.id)}
                  aria-pressed={isActive}
                  style={{ '--product-accent': product.accent }}
                >
                  <span className="product-card-thumb">
                    <img src={product.image} alt={product.alt} />
                  </span>
                  <span className="product-card-body">
                    <strong>{product.name}</strong>
                  </span>
                </button>
              )
            })}
          </div>

          <button
            className="products-arrow products-arrow-right"
            type="button"
            aria-label="Ver productos siguientes"
            onClick={() => scrollCards(1)}
          >
            <span aria-hidden="true">{'>'}</span>
          </button>
        </div>
      </div>
    </section>
  )
}

export default ProductsShowcase
