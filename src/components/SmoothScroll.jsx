import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

function SmoothScroll({ children }) {
  const wrapperRef = useRef(null)
  const contentRef = useRef(null)

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current
    const content = contentRef.current

    if (!wrapper || !content) {
      return undefined
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      return undefined
    }

    let currentY = window.scrollY
    let targetY = currentY

    const setY = gsap.quickSetter(content, 'y', 'px')

    const updateHeight = () => {
      document.body.style.height = `${content.getBoundingClientRect().height}px`
    }

    const resizeObserver = new ResizeObserver(() => {
      updateHeight()
    })

    resizeObserver.observe(content)

    gsap.set(wrapper, {
      position: 'fixed',
      inset: 0,
      width: '100%',
      height: '100%',
      overflow: 'hidden',
    })

    gsap.set(content, {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      willChange: 'transform',
    })

    updateHeight()

    const tick = () => {
      targetY = window.scrollY
      currentY += (targetY - currentY) * 0.085

      if (Math.abs(targetY - currentY) < 0.1) {
        currentY = targetY
      }

      setY(-currentY)
    }

    gsap.ticker.add(tick)

    const onResize = () => {
      updateHeight()
    }

    window.addEventListener('resize', onResize)

    return () => {
      gsap.ticker.remove(tick)
      resizeObserver.disconnect()
      window.removeEventListener('resize', onResize)
      document.body.style.height = ''
      gsap.set(wrapper, { clearProps: 'all' })
      gsap.set(content, { clearProps: 'all' })
    }
  }, [])

  return (
    <div className="smooth-scroll" ref={wrapperRef}>
      <div className="smooth-scroll-content" ref={contentRef}>
        {children}
      </div>
    </div>
  )
}

export default SmoothScroll
