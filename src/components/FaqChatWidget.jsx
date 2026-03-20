import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './FaqChatWidget.css'

const faqEntries = [
  {
    id: 'ubicacion',
    label: 'Donde estais?',
    keywords: ['donde', 'ubicacion', 'direccion', 'la mojonera', 'almeria', 'estais', 'ubicados'],
    answer:
      'La cooperativa esta situada en La Mojonera, Almeria, en una zona muy ligada a la produccion hortofruticola del poniente almeriense.',
  },
  {
    id: 'productos',
    label: 'Que productos trabajais?',
    keywords: ['productos', 'trabajais', 'hortalizas', 'tomate', 'pepino', 'pimiento', 'calabacin', 'berenjena', 'brocoli'],
    answer:
      'Trabajamos con hortalizas frescas como tomate, pepino, pimiento, calabacin, berenjena y brocoli, ademas de otras referencias segun la campana.',
  },
  {
    id: 'campana',
    label: 'Hay producto de temporada?',
    keywords: ['temporada', 'campana', 'disponibilidad', 'cuando', 'recoleccion', 'producto'],
    answer:
      'Si. La disponibilidad cambia segun la campana y el ritmo de recoleccion, por eso el surtido puede variar a lo largo del ano.',
  },
  {
    id: 'cooperativa',
    label: 'Como funciona la cooperativa?',
    keywords: ['cooperativa', 'funciona', 'trabajais', 'productores', 'organiza', 'gestion'],
    answer:
      'La cooperativa coordina produccion, seleccion y salida comercial del producto para dar una respuesta mas ordenada y profesional a productores y clientes.',
  },
  {
    id: 'profesionales',
    label: 'Atendeis consultas profesionales?',
    keywords: ['consulta', 'profesional', 'pedido', 'pedidos', 'compradores', 'clientes', 'visitas'],
    answer:
      'Si. Este asistente solo resuelve dudas habituales, pero la cooperativa esta orientada a atender consultas comerciales, visitas y necesidades profesionales con coordinacion previa.',
  },
]

const quickQuestionIds = ['ubicacion', 'productos', 'campana', 'cooperativa']

const fallbackAnswer =
  'Ahora mismo solo respondo preguntas frecuentes sobre ubicacion, productos, campana, funcionamiento de la cooperativa y consultas profesionales.'

const bubbleSize = 84
const viewportPadding = 12
const dragThreshold = 10
const bounceFriction = 0.985
const bounceRestitution = 0.74
const velocityDamping = 0.18

let messageId = 0

const createMessage = (sender, text) => ({
  id: `faq-message-${messageId++}`,
  sender,
  text,
})

const normalizeText = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const findFaqAnswer = (question) => {
  const normalizedQuestion = normalizeText(question)
  let bestEntry = null
  let bestScore = 0

  faqEntries.forEach((entry) => {
    const score = entry.keywords.reduce((total, keyword) => {
      return total + (normalizedQuestion.includes(keyword) ? keyword.length : 0)
    }, 0)

    if (score > bestScore) {
      bestScore = score
      bestEntry = entry
    }
  })

  return bestEntry
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

const getInitialBubblePosition = () => {
  if (typeof window === 'undefined') {
    return { x: 24, y: 24 }
  }

  return {
    x: Math.max(viewportPadding, window.innerWidth - bubbleSize - 24),
    y: Math.max(viewportPadding, window.innerHeight - bubbleSize - 24),
  }
}

const getBubbleBounds = () => {
  if (typeof window === 'undefined') {
    return {
      minX: viewportPadding,
      minY: viewportPadding,
      maxX: viewportPadding,
      maxY: viewportPadding,
    }
  }

  return {
    minX: viewportPadding,
    minY: viewportPadding,
    maxX: Math.max(viewportPadding, window.innerWidth - bubbleSize - viewportPadding),
    maxY: Math.max(viewportPadding, window.innerHeight - bubbleSize - viewportPadding),
  }
}

const getPanelPosition = (bubblePosition, panelRect) => {
  if (typeof window === 'undefined' || !panelRect) {
    return { x: viewportPadding, y: viewportPadding }
  }

  const panelWidth = panelRect.width
  const panelHeight = panelRect.height
  const space = 16

  let x = bubblePosition.x + bubbleSize - panelWidth
  x = clamp(x, viewportPadding, window.innerWidth - panelWidth - viewportPadding)

  let y = bubblePosition.y - panelHeight - space
  if (y < viewportPadding) {
    y = bubblePosition.y + bubbleSize + space
  }
  y = clamp(y, viewportPadding, window.innerHeight - panelHeight - viewportPadding)

  return { x, y }
}

function FaqChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [bubblePosition, setBubblePosition] = useState(getInitialBubblePosition)
  const [panelPosition, setPanelPosition] = useState(() => ({
    x: viewportPadding,
    y: viewportPadding,
  }))
  const [messages, setMessages] = useState(() => [
    createMessage(
      'bot',
      'Hola. Soy el asistente informativo de la cooperativa hortofruticola de La Mojonera. Puedo responder preguntas habituales sobre ubicacion, productos, campana y funcionamiento.',
    ),
  ])
  const inputRef = useRef(null)
  const endRef = useRef(null)
  const panelRef = useRef(null)
  const bubbleRef = useRef(null)
  const bubbleCoreRef = useRef(null)
  const orbitTopRef = useRef(null)
  const orbitBottomRef = useRef(null)
  const bubblePositionRef = useRef(getInitialBubblePosition())
  const timeoutsRef = useRef([])
  const idleTweenRef = useRef(null)
  const inertiaRef = useRef({
    active: false,
    tick: null,
    vx: 0,
    vy: 0,
  })
  const dragStateRef = useRef({
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    velocityX: 0,
    velocityY: 0,
    moved: false,
  })
  const suppressClickRef = useRef(false)

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const focusTimeout = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 160)

    return () => {
      window.clearTimeout(focusTimeout)
    }
  }, [isOpen])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, isTyping, isOpen])

  useEffect(() => {
    bubblePositionRef.current = bubblePosition
  }, [bubblePosition])

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
      idleTweenRef.current?.kill()
      if (inertiaRef.current.tick) {
        gsap.ticker.remove(inertiaRef.current.tick)
      }
    }
  }, [])

  useEffect(() => {
    if (!bubbleRef.current) {
      return undefined
    }

    gsap.set(bubbleRef.current, { transformOrigin: '50% 50%' })
    gsap.set([bubbleCoreRef.current, orbitTopRef.current, orbitBottomRef.current], {
      transformOrigin: '50% 50%',
    })

    idleTweenRef.current = gsap.to(bubbleRef.current, {
      y: -5,
      duration: 1.9,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    })

    return () => {
      idleTweenRef.current?.kill()
    }
  }, [])

  useEffect(() => {
    const handleResize = () => {
      const bounds = getBubbleBounds()

      setBubblePosition((currentPosition) => ({
        x: clamp(currentPosition.x, bounds.minX, bounds.maxX),
        y: clamp(currentPosition.y, bounds.minY, bounds.maxY),
      }))
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  useLayoutEffect(() => {
    if (!isOpen || !panelRef.current) {
      return
    }

    const nextPosition = getPanelPosition(bubblePosition, panelRef.current.getBoundingClientRect())
    setPanelPosition(nextPosition)
  }, [isOpen, bubblePosition, messages, isTyping])

  const queueBotReply = (text) => {
    setIsTyping(true)

    const replyTimeout = window.setTimeout(() => {
      setMessages((currentMessages) => [...currentMessages, createMessage('bot', text)])
      setIsTyping(false)
      timeoutsRef.current = timeoutsRef.current.filter((timeoutId) => timeoutId !== replyTimeout)
    }, 420)

    timeoutsRef.current = [...timeoutsRef.current, replyTimeout]
  }

  const handleQuestion = (rawQuestion) => {
    const question = rawQuestion.trim()
    if (!question || isTyping) {
      return
    }

    setMessages((currentMessages) => [...currentMessages, createMessage('user', question)])
    setInputValue('')

    const entry = findFaqAnswer(question)
    queueBotReply(entry?.answer ?? fallbackAnswer)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    handleQuestion(inputValue)
  }

  const stopInertia = () => {
    if (inertiaRef.current.tick) {
      gsap.ticker.remove(inertiaRef.current.tick)
    }

    inertiaRef.current = {
      active: false,
      tick: null,
      vx: 0,
      vy: 0,
    }
  }

  const resetBubbleShape = () => {
    gsap.to(bubbleRef.current, {
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      y: 0,
      duration: 0.85,
      ease: 'elastic.out(1, 0.45)',
      overwrite: true,
      onComplete: () => {
        idleTweenRef.current?.restart()
      },
    })
    gsap.to(bubbleCoreRef.current, {
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.7,
      ease: 'elastic.out(1, 0.5)',
      overwrite: true,
    })
    gsap.to(orbitTopRef.current, {
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.72,
      ease: 'elastic.out(1, 0.5)',
      overwrite: true,
    })
    gsap.to(orbitBottomRef.current, {
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.74,
      ease: 'elastic.out(1, 0.5)',
      overwrite: true,
    })
  }

  const bounceBubbleAgainstEdge = (impactX, impactY) => {
    const stretch = 1 + Math.min((Math.abs(impactX) + Math.abs(impactY)) / 36, 0.2)
    const squash = 1 - (stretch - 1) * 0.74

    gsap.fromTo(
      bubbleRef.current,
      {
        rotation: clamp((impactX - impactY) * 2.2, -16, 16),
        scaleX: Math.abs(impactX) >= Math.abs(impactY) ? squash : stretch,
        scaleY: Math.abs(impactY) > Math.abs(impactX) ? squash : stretch,
      },
      {
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 0.64,
        ease: 'elastic.out(1, 0.44)',
        overwrite: true,
      },
    )

    gsap.fromTo(
      bubbleCoreRef.current,
      {
        x: clamp(impactX * 4, -8, 8),
        y: clamp(impactY * 4, -8, 8),
      },
      {
        x: 0,
        y: 0,
        duration: 0.54,
        ease: 'elastic.out(1, 0.45)',
        overwrite: true,
      },
    )

    gsap.fromTo(
      orbitTopRef.current,
      {
        x: clamp(impactX * 6, -12, 12),
        y: clamp(impactY * 6, -12, 12),
      },
      {
        x: 0,
        y: 0,
        duration: 0.58,
        ease: 'elastic.out(1, 0.45)',
        overwrite: true,
      },
    )

    gsap.fromTo(
      orbitBottomRef.current,
      {
        x: clamp(impactX * -6, -12, 12),
        y: clamp(impactY * -6, -12, 12),
      },
      {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.45)',
        overwrite: true,
      },
    )
  }

  const startInertia = (velocityX, velocityY) => {
    stopInertia()

    if (Math.hypot(velocityX, velocityY) < 0.8) {
      resetBubbleShape()
      return
    }

    idleTweenRef.current?.pause()

    inertiaRef.current.vx = velocityX
    inertiaRef.current.vy = velocityY
    inertiaRef.current.active = true

    const tick = () => {
      const bounds = getBubbleBounds()
      let nextX = bubblePositionRef.current.x + inertiaRef.current.vx
      let nextY = bubblePositionRef.current.y + inertiaRef.current.vy
      let impactX = 0
      let impactY = 0

      if (nextX <= bounds.minX || nextX >= bounds.maxX) {
        nextX = clamp(nextX, bounds.minX, bounds.maxX)
        impactX = inertiaRef.current.vx
        inertiaRef.current.vx *= -bounceRestitution
      }

      if (nextY <= bounds.minY || nextY >= bounds.maxY) {
        nextY = clamp(nextY, bounds.minY, bounds.maxY)
        impactY = inertiaRef.current.vy
        inertiaRef.current.vy *= -bounceRestitution
      }

      inertiaRef.current.vx *= bounceFriction
      inertiaRef.current.vy *= bounceFriction

      bubblePositionRef.current = { x: nextX, y: nextY }
      setBubblePosition(bubblePositionRef.current)

      if (impactX || impactY) {
        bounceBubbleAgainstEdge(
          clamp(impactX / 12, -1, 1),
          clamp(impactY / 12, -1, 1),
        )
      }

      if (Math.abs(inertiaRef.current.vx) < 0.25 && Math.abs(inertiaRef.current.vy) < 0.25) {
        stopInertia()
        resetBubbleShape()
      }
    }

    inertiaRef.current.tick = tick
    gsap.ticker.add(tick)
  }

  const handleBubblePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return
    }

    stopInertia()

    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: bubblePosition.x,
      originY: bubblePosition.y,
      lastX: bubblePosition.x,
      lastY: bubblePosition.y,
      lastTime: event.timeStamp,
      velocityX: 0,
      velocityY: 0,
      moved: false,
    }

    bubbleRef.current?.setPointerCapture(event.pointerId)
    idleTweenRef.current?.pause()

    gsap.to(bubbleRef.current, {
      y: 0,
      scaleX: 1.08,
      scaleY: 0.9,
      rotation: 0,
      duration: 0.18,
      ease: 'power2.out',
      overwrite: true,
    })
    gsap.to(bubbleCoreRef.current, {
      scale: 0.92,
      y: 2,
      duration: 0.18,
      ease: 'power2.out',
      overwrite: true,
    })
    gsap.to(orbitTopRef.current, {
      x: 4,
      y: -5,
      scale: 1.08,
      duration: 0.18,
      ease: 'power2.out',
      overwrite: true,
    })
    gsap.to(orbitBottomRef.current, {
      x: -4,
      y: 5,
      scale: 1.08,
      duration: 0.18,
      ease: 'power2.out',
      overwrite: true,
    })
  }

  const handleBubblePointerMove = (event) => {
    const dragState = dragStateRef.current
    if (dragState.pointerId !== event.pointerId) {
      return
    }

    const deltaX = event.clientX - dragState.startX
    const deltaY = event.clientY - dragState.startY
    const distance = Math.hypot(deltaX, deltaY)
    const bounds = getBubbleBounds()
    const nextX = clamp(dragState.originX + deltaX, bounds.minX, bounds.maxX)
    const nextY = clamp(dragState.originY + deltaY, bounds.minY, bounds.maxY)
    const deltaTime = Math.max(event.timeStamp - dragState.lastTime, 8)

    if (distance > dragThreshold) {
      dragState.moved = true
    }

    const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI)
    const stretch = Math.min(distance / 180, 0.22)
    const rotate = clamp(angle * 0.22, -18, 18)
    const orbitShiftX = clamp(deltaX * 0.05, -8, 8)
    const orbitShiftY = clamp(deltaY * 0.05, -8, 8)

    gsap.to(bubbleRef.current, {
      y: 0,
      rotation: rotate,
      scaleX: 1 + stretch,
      scaleY: 1 - stretch * 0.72,
      duration: 0.12,
      ease: 'power2.out',
      overwrite: true,
    })
    gsap.to(bubbleCoreRef.current, {
      x: clamp(deltaX * 0.025, -5, 5),
      y: clamp(deltaY * 0.025, -5, 5),
      scale: 0.94 + stretch * 0.06,
      duration: 0.12,
      ease: 'power2.out',
      overwrite: true,
    })
    gsap.to(orbitTopRef.current, {
      x: 4 + orbitShiftX,
      y: -5 + orbitShiftY,
      scale: 1.06 + stretch * 0.22,
      duration: 0.12,
      ease: 'power2.out',
      overwrite: true,
    })
    gsap.to(orbitBottomRef.current, {
      x: -4 - orbitShiftX,
      y: 5 - orbitShiftY,
      scale: 1.06 + stretch * 0.22,
      duration: 0.12,
      ease: 'power2.out',
      overwrite: true,
    })

    dragState.velocityX =
      ((nextX - dragState.lastX) / deltaTime) * 16.67 * (1 - velocityDamping) +
      dragState.velocityX * velocityDamping
    dragState.velocityY =
      ((nextY - dragState.lastY) / deltaTime) * 16.67 * (1 - velocityDamping) +
      dragState.velocityY * velocityDamping
    dragState.lastX = nextX
    dragState.lastY = nextY
    dragState.lastTime = event.timeStamp

    if (nextX === bounds.minX || nextX === bounds.maxX || nextY === bounds.minY || nextY === bounds.maxY) {
      bounceBubbleAgainstEdge(
        nextX === bounds.minX || nextX === bounds.maxX ? clamp(dragState.velocityX / 14, -1, 1) : 0,
        nextY === bounds.minY || nextY === bounds.maxY ? clamp(dragState.velocityY / 14, -1, 1) : 0,
      )
    }

    bubblePositionRef.current = { x: nextX, y: nextY }
    setBubblePosition(bubblePositionRef.current)
  }

  const handleBubblePointerUp = (event) => {
    const dragState = dragStateRef.current
    if (dragState.pointerId !== event.pointerId) {
      return
    }

    if (dragState.moved) {
      suppressClickRef.current = true
    }

    bubbleRef.current?.releasePointerCapture(event.pointerId)
    startInertia(dragState.velocityX, dragState.velocityY)

    dragStateRef.current = {
      pointerId: null,
      startX: 0,
      startY: 0,
      originX: bubblePosition.x,
      originY: bubblePosition.y,
      lastX: bubblePosition.x,
      lastY: bubblePosition.y,
      lastTime: 0,
      velocityX: 0,
      velocityY: 0,
      moved: false,
    }
  }

  const handleBubbleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }

    setIsOpen((currentValue) => !currentValue)
  }

  const bubbleStyle = {
    left: `${bubblePosition.x}px`,
    top: `${bubblePosition.y}px`,
  }

  const panelStyle = {
    left: `${panelPosition.x}px`,
    top: `${panelPosition.y}px`,
  }

  return (
    <div className={`faq-chat-widget${isOpen ? ' is-open' : ''}`}>
      <section
        ref={panelRef}
        className="faq-chat-panel"
        aria-hidden={!isOpen}
        aria-label="Preguntas frecuentes de la cooperativa"
        style={panelStyle}
      >
        <header className="faq-chat-header">
          <div>
            <strong>Preguntas rapidas</strong>
            <p>Respuestas automaticas sobre la cooperativa en La Mojonera.</p>
          </div>

          <button
            className="faq-chat-close"
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Cerrar panel de preguntas"
          >
            X
          </button>
        </header>

        <div className="faq-chat-messages" aria-live="polite">
          {messages.map((message) => (
            <article
              key={message.id}
              className={`faq-chat-message faq-chat-message-${message.sender}`}
            >
              <p>{message.text}</p>
            </article>
          ))}

          {isTyping ? (
            <div className="faq-chat-typing" aria-label="Escribiendo respuesta automatica">
              <span></span>
              <span></span>
              <span></span>
            </div>
          ) : null}

          <div ref={endRef}></div>
        </div>

        <div className="faq-chat-suggestions" aria-label="Preguntas sugeridas">
          {quickQuestionIds.map((id) => {
            const entry = faqEntries.find((faqEntry) => faqEntry.id === id)
            if (!entry) {
              return null
            }

            return (
              <button
                key={entry.id}
                className="faq-chat-chip"
                type="button"
                onClick={() => handleQuestion(entry.label)}
              >
                {entry.label}
              </button>
            )
          })}
        </div>

        <form className="faq-chat-form" onSubmit={handleSubmit}>
          <label className="faq-chat-label" htmlFor="faq-chat-input">
            Escribe tu pregunta
          </label>
          <div className="faq-chat-input-row">
            <input
              id="faq-chat-input"
              ref={inputRef}
              className="faq-chat-input"
              type="text"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder="Ejemplo: que productos trabajais"
            />
            <button className="faq-chat-submit" type="submit">
              Enviar
            </button>
          </div>
        </form>
      </section>

      <button
        ref={bubbleRef}
        className="faq-chat-toggle"
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Ocultar preguntas frecuentes' : 'Mostrar preguntas frecuentes'}
        onPointerDown={handleBubblePointerDown}
        onPointerMove={handleBubblePointerMove}
        onPointerUp={handleBubblePointerUp}
        onPointerCancel={handleBubblePointerUp}
        onClick={handleBubbleClick}
        style={bubbleStyle}
      >
        <span className="faq-chat-bubble-shine" aria-hidden="true"></span>
        <span ref={bubbleCoreRef} className="faq-chat-bubble-core" aria-hidden="true"></span>
        <span
          ref={orbitTopRef}
          className="faq-chat-bubble-orbit faq-chat-bubble-orbit-top"
          aria-hidden="true"
        ></span>
        <span
          ref={orbitBottomRef}
          className="faq-chat-bubble-orbit faq-chat-bubble-orbit-bottom"
          aria-hidden="true"
        ></span>
      </button>
    </div>
  )
}

export default FaqChatWidget
