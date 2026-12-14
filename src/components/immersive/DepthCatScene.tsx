import { useEffect, useRef } from 'react'

export const catImageSrc = './assets/create-cat-spatial.webp'
const depthImageSrc = './assets/create-cat-depth.webp'

const vertexShaderSource = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`

const fragmentShaderSource = `
  precision mediump float;
  varying vec2 vUv;
  uniform sampler2D uImage;
  uniform sampler2D uDepth;
  uniform vec2 uView;
  uniform float uPush;

  void main() {
    float depth = texture2D(uDepth, vUv).r;
    float depthZoom = 1.0 + uPush * depth;
    vec2 uv = (vUv - 0.5) / depthZoom + 0.5;
    uv += uView * (depth - 0.22);
    uv = (uv - 0.5) * 0.965 + 0.5;
    vec3 color = texture2D(uImage, clamp(uv, 0.001, 0.999)).rgb;
    gl_FragColor = vec4(color, 1.0);
  }
`

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = source
  })
}

function createShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('Unable to create shader')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(message || 'Unable to compile shader')
  }
  return shader
}

function createProgram(gl: WebGLRenderingContext) {
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource)
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource)
  const program = gl.createProgram()
  if (!program) throw new Error('Unable to create WebGL program')
  gl.attachShader(program, vertexShader)
  gl.attachShader(program, fragmentShader)
  gl.linkProgram(program)
  gl.deleteShader(vertexShader)
  gl.deleteShader(fragmentShader)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw new Error(message || 'Unable to link WebGL program')
  }
  return program
}

export default function DepthCatScene() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const containerNode = containerRef.current
    const canvasNode = canvasRef.current
    const interactionNode = containerNode?.closest('.creator-comparison')
    if (!containerNode || !canvasNode || !(interactionNode instanceof HTMLElement)) return

    const container: HTMLDivElement = containerNode
    const canvas: HTMLCanvasElement = canvasNode
    const interaction: HTMLElement = interactionNode
    const context = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    })
    if (!context) return
    const gl: WebGLRenderingContext = context

    let disposed = false
    let ready = false
    let visible = true
    let frameId = 0
    let program: WebGLProgram | null = null
    let buffer: WebGLBuffer | null = null
    let viewLocation: WebGLUniformLocation | null = null
    let pushLocation: WebGLUniformLocation | null = null
    const textures: WebGLTexture[] = []
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = motionQuery.matches
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      const width = Math.max(1, Math.round(container.clientWidth * ratio))
      const height = Math.max(1, Math.round(container.clientHeight * ratio))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
    }

    function draw(time: number) {
      if (!ready) return
      resize()
      const seconds = reducedMotion ? 0 : time * 0.001
      pointer.x += (pointer.targetX - pointer.x) * 0.065
      pointer.y += (pointer.targetY - pointer.y) * 0.065
      const viewX = reducedMotion ? 0 : Math.sin(seconds * 0.55) * 0.009 + pointer.x * 0.006
      const viewY = reducedMotion ? 0 : Math.cos(seconds * 0.38) * 0.0025 + pointer.y * 0.003
      const push = reducedMotion ? 0.018 : 0.022 + Math.sin(seconds * 0.42) * 0.004
      gl.uniform2f(viewLocation, viewX, viewY)
      gl.uniform1f(pushLocation, push)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    function stop() {
      if (frameId) cancelAnimationFrame(frameId)
      frameId = 0
    }

    function tick(time: number) {
      draw(time)
      frameId = !disposed && visible && !reducedMotion ? requestAnimationFrame(tick) : 0
    }

    function start() {
      if (!ready || reducedMotion || !visible || frameId) return
      frameId = requestAnimationFrame(tick)
    }

    function handlePointerMove(event: globalThis.PointerEvent) {
      if (reducedMotion) return
      const bounds = interaction.getBoundingClientRect()
      pointer.targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
      pointer.targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * -2
    }

    function handlePointerLeave() {
      pointer.targetX = 0
      pointer.targetY = 0
    }

    function handleMotionChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches
      if (reducedMotion) {
        stop()
        pointer.x = 0
        pointer.y = 0
        draw(0)
      } else {
        start()
      }
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    intersectionObserver.observe(container)
    interaction.addEventListener('pointermove', handlePointerMove)
    interaction.addEventListener('pointerleave', handlePointerLeave)
    motionQuery.addEventListener('change', handleMotionChange)

    async function initialize() {
      try {
        program = createProgram(gl)
        gl.useProgram(program)
        const [image, depthImage] = await Promise.all([loadImage(catImageSrc), loadImage(depthImageSrc)])
        if (disposed) return

        ;[image, depthImage].forEach((source, index) => {
          const texture = gl.createTexture()
          if (!texture) throw new Error('Unable to create texture')
          textures.push(texture)
          gl.activeTexture(gl.TEXTURE0 + index)
          gl.bindTexture(gl.TEXTURE_2D, texture)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        })

        buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
        const positionLocation = gl.getAttribLocation(program, 'aPosition')
        gl.enableVertexAttribArray(positionLocation)
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)
        gl.uniform1i(gl.getUniformLocation(program, 'uImage'), 0)
        gl.uniform1i(gl.getUniformLocation(program, 'uDepth'), 1)
        viewLocation = gl.getUniformLocation(program, 'uView')
        pushLocation = gl.getUniformLocation(program, 'uPush')

        ready = true
        resize()
        draw(0)
        canvas.dataset.ready = 'true'
        canvas.style.opacity = '1'
        start()
      } catch {
        canvas.style.opacity = '0'
      }
    }

    initialize()

    return () => {
      disposed = true
      stop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      interaction.removeEventListener('pointermove', handlePointerMove)
      interaction.removeEventListener('pointerleave', handlePointerLeave)
      motionQuery.removeEventListener('change', handleMotionChange)
      textures.forEach((texture) => gl.deleteTexture(texture))
      if (buffer) gl.deleteBuffer(buffer)
      if (program) gl.deleteProgram(program)
    }
  }, [])

  return (
    <div ref={containerRef} className="comparison-depth-scene">
      <img
        className="comparison-depth-poster"
        src={catImageSrc}
        alt=""
        width="1152"
        height="864"
        loading="lazy"
        draggable={false}
      />
      <canvas ref={canvasRef} className="comparison-depth-canvas" data-renderer="webgl-depth" aria-hidden="true" />
    </div>
  )
}
