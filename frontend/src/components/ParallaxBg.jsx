import { useEffect, useRef } from 'react'

export default function ParallaxBg() {
  const mx = useRef(0), my = useRef(0), sy = useRef(0), raf = useRef()
  const glowRef = useRef(null), gridRef = useRef(null), dotsRef = useRef(null)

  useEffect(() => {
    const onMove = (e) => {
      mx.current = e.clientX / window.innerWidth - 0.5
      my.current = e.clientY / window.innerHeight - 0.5
    }
    const onScroll = () => { sy.current = window.scrollY }
    const update = () => {
      if (glowRef.current) glowRef.current.style.transform = `translate(${mx.current * 30}px, ${my.current * 30 + sy.current * 0.02}px)`
      if (gridRef.current) gridRef.current.style.transform = `translate(${mx.current * 14}px, ${my.current * 14 + sy.current * 0.06}px)`
      if (dotsRef.current) dotsRef.current.style.transform = `translate(${mx.current * 45}px, ${my.current * 45 + sy.current * 0.10}px)`
      raf.current = requestAnimationFrame(update)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('scroll', onScroll)
    raf.current = requestAnimationFrame(update)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf.current)
    }
  }, [])

  return (
    <div className="parallax-wrap">
      <div ref={glowRef} className="pl-layer pl-glow" />
      <div ref={gridRef} className="pl-layer pl-grid" />
      <div ref={dotsRef} className="pl-layer pl-dots" />
    </div>
  )
}
