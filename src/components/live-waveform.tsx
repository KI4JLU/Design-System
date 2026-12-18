// Imported with shadcn from ElevenLabs UI (MIT): https://raw.githubusercontent.com/elevenlabs/ui/main/apps/www/public/r/live-waveform.json
// (the same item as https://ui.elevenlabs.io/r/live-waveform.json, which refuses non-browser clients).
import { useEffect, useRef, useState, type HTMLAttributes } from "react"

import { cn } from "../lib/utils"

/** The opacity of the quietest bar; below about 0.62 a bar loses 3:1 against the card in either theme. */
const BAR_MIN_ALPHA = 0.7

// The DOM `onError` (an event handler) is left out: this `onError` reports a microphone setup error.
export type LiveWaveformProps = Omit<HTMLAttributes<HTMLDivElement>, "onError"> & {
  active?: boolean
  processing?: boolean
  deviceId?: string
  barWidth?: number
  barHeight?: number
  barGap?: number
  barRadius?: number
  barColor?: string
  fadeEdges?: boolean
  fadeWidth?: number
  height?: string | number
  sensitivity?: number
  smoothingTimeConstant?: number
  fftSize?: number
  historySize?: number
  updateRate?: number
  mode?: "scrolling" | "static"
  onError?: (error: Error) => void
  onStreamReady?: (stream: MediaStream) => void
  onStreamEnd?: () => void
}

// Known limits of the imported component, not fixed yet: a frozen processing frame ignores later
// changes of `fadeWidth`/`fadeEdges`/`barHeight`/`barRadius`; a settled waveform (processing
// frozen, capture ended) still asks for animation frames; starting a capture over a frozen
// processing frame blanks it until a resize; with reduced motion, recording straight into
// processing freezes on the last live levels.
export const LiveWaveform = ({
  active = false,
  processing = false,
  deviceId,
  barWidth = 3,
  barGap = 1,
  barRadius = 1.5,
  barColor,
  fadeEdges = true,
  fadeWidth = 24,
  barHeight: baseBarHeight = 4,
  height = 64,
  sensitivity = 1,
  smoothingTimeConstant = 0.8,
  fftSize = 256,
  historySize = 60,
  updateRate = 30,
  mode = "static",
  onError,
  onStreamReady,
  onStreamEnd,
  className,
  style,
  ...props
}: LiveWaveformProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const historyRef = useRef<number[]>([])
  const analyserRef = useRef<AnalyserNode | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const animationRef = useRef<number>(0)
  const lastUpdateRef = useRef<number>(0)
  const processingAnimationRef = useRef<number | null>(null)
  const lastActiveDataRef = useRef<number[]>([])
  const transitionProgressRef = useRef(0)
  const staticBarsRef = useRef<number[]>([])
  const needsRedrawRef = useRef(true)
  const gradientCacheRef = useRef<CanvasGradient | null>(null)
  const lastWidthRef = useRef(0)
  const lastFadeWidthRef = useRef(0)
  const lastColorRef = useRef("")
  // The browser ended the capture (a microphone unplugged, access revoked) while `active` stayed on:
  // the waveform is no longer live until the caller turns it off and on, or switches the device.
  // It is kept with the device it was for, so a switched device is live again, and dropped when the
  // caller turns the waveform off (derived during render, React's pattern for state that follows a prop).
  const [endedCapture, setEndedCapture] = useState<{ deviceId: string | undefined } | null>(null)
  // The capture that is connected (stream and analyser set up): live means connected, not only asked
  // for, so a permission prompt left open is not announced as a live waveform.
  const [connectedCapture, setConnectedCapture] = useState<{ deviceId: string | undefined } | null>(null)
  const [previousCapture, setPreviousCapture] = useState({ active, deviceId })
  if (previousCapture.active !== active || previousCapture.deviceId !== deviceId) {
    // A new capture attempt (turned off and on, or another device) starts again: not ended, not connected yet.
    setPreviousCapture({ active, deviceId })
    if (endedCapture) setEndedCapture(null)
    if (connectedCapture) setConnectedCapture(null)
  }
  const live =
    active &&
    connectedCapture !== null &&
    connectedCapture.deviceId === deviceId &&
    !(endedCapture && endedCapture.deviceId === deviceId)
  // The processing frame for the current width, kept once its motion stopped, so a resize can
  // lay the bars out again without restarting the motion.
  const processingFrameRef = useRef<(() => void) | null>(null)

  const heightStyle = typeof height === "number" ? `${height}px` : height

  // The latest callbacks, read when they fire: a new function from the caller must not restart the
  // microphone (an inline onStreamReady that sets state would stop the stream it was just handed).
  const onErrorRef = useRef(onError)
  const onStreamReadyRef = useRef(onStreamReady)
  const onStreamEndRef = useRef(onStreamEnd)
  const fftSizeRef = useRef(fftSize)
  const smoothingRef = useRef(smoothingTimeConstant)
  useEffect(() => {
    onErrorRef.current = onError
    onStreamReadyRef.current = onStreamReady
    onStreamEndRef.current = onStreamEnd
    fftSizeRef.current = fftSize
    smoothingRef.current = smoothingTimeConstant
  }, [onError, onStreamReady, onStreamEnd, fftSize, smoothingTimeConstant])

  // Handle canvas resizing
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const resizeObserver = new ResizeObserver(() => {
      // Layout size, not the transformed box: a scale-in transition would freeze a smaller canvas.
      const rect = { width: container.clientWidth, height: container.clientHeight }
      const dpr = window.devicePixelRatio || 1

      // Only the backing store follows the box: the canvas is laid out by CSS (out of flow), so its
      // last pixel width never holds a shrinking row open.
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr

      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.scale(dpr, dpr)
      }

      gradientCacheRef.current = null
      lastWidthRef.current = rect.width
      needsRedrawRef.current = true
      processingFrameRef.current?.()
    })

    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    // Processing shows whenever no capture is live (also after one failed or ended while `active` stayed on).
    if (processing && !live) {
      let time = 0
      transitionProgressRef.current = 0
      // Decorative motion stops on its own (WCAG 2.2.2: within 5 s), and after one frame for a
      // user who asked for reduced motion; the processing state stays named either way.
      const startedAt = performance.now()
      const reducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches

      // `advance` false lays out the current frame again (a resize after the motion stopped).
      const animateProcessing = (advance: boolean) => {
        if (advance) {
          time += 0.03
          transitionProgressRef.current = Math.min(
            1,
            transitionProgressRef.current + 0.02
          )
        }

        const processingData = []
        // A step of zero (or less) would make the count Infinity and freeze the tab.
        const barStep = barWidth + barGap
        const barCount =
          barStep > 0 && Number.isFinite(barStep)
            ? Math.floor(
                (containerRef.current?.clientWidth || 200) /
                  barStep
              )
            : 0

        if (mode === "static") {
          const halfCount = Math.floor(barCount / 2)

          for (let i = 0; i < barCount; i++) {
            const normalizedPosition = (i - halfCount) / halfCount
            const centerWeight = 1 - Math.abs(normalizedPosition) * 0.4

            const wave1 = Math.sin(time * 1.5 + normalizedPosition * 3) * 0.25
            const wave2 = Math.sin(time * 0.8 - normalizedPosition * 2) * 0.2
            const wave3 = Math.cos(time * 2 + normalizedPosition) * 0.15
            const combinedWave = wave1 + wave2 + wave3
            const processingValue = (0.2 + combinedWave) * centerWeight

            let finalValue = processingValue
            if (
              lastActiveDataRef.current.length > 0 &&
              transitionProgressRef.current < 1
            ) {
              const lastDataIndex = Math.min(
                i,
                lastActiveDataRef.current.length - 1
              )
              const lastValue = lastActiveDataRef.current[lastDataIndex] || 0
              finalValue =
                lastValue * (1 - transitionProgressRef.current) +
                processingValue * transitionProgressRef.current
            }

            processingData.push(Math.max(0.05, Math.min(1, finalValue)))
          }
        } else {
          for (let i = 0; i < barCount; i++) {
            const normalizedPosition = (i - barCount / 2) / (barCount / 2)
            const centerWeight = 1 - Math.abs(normalizedPosition) * 0.4

            const wave1 = Math.sin(time * 1.5 + i * 0.15) * 0.25
            const wave2 = Math.sin(time * 0.8 - i * 0.1) * 0.2
            const wave3 = Math.cos(time * 2 + i * 0.05) * 0.15
            const combinedWave = wave1 + wave2 + wave3
            const processingValue = (0.2 + combinedWave) * centerWeight

            let finalValue = processingValue
            if (
              lastActiveDataRef.current.length > 0 &&
              transitionProgressRef.current < 1
            ) {
              const lastDataIndex = Math.floor(
                (i / barCount) * lastActiveDataRef.current.length
              )
              const lastValue = lastActiveDataRef.current[lastDataIndex] || 0
              finalValue =
                lastValue * (1 - transitionProgressRef.current) +
                processingValue * transitionProgressRef.current
            }

            processingData.push(Math.max(0.05, Math.min(1, finalValue)))
          }
        }

        if (mode === "static") {
          staticBarsRef.current = processingData
        } else {
          historyRef.current = processingData
        }

        needsRedrawRef.current = true
        if (!advance) return
        if (reducedMotion || performance.now() - startedAt >= 5000) {
          processingFrameRef.current = () => animateProcessing(false)
          return
        }
        processingAnimationRef.current = requestAnimationFrame(() =>
          animateProcessing(true)
        )
      }

      animateProcessing(true)

      return () => {
        processingFrameRef.current = null
        if (processingAnimationRef.current) {
          cancelAnimationFrame(processingAnimationRef.current)
        }
      }
    } else if (!live && !processing) {
      const hasData =
        mode === "static"
          ? staticBarsRef.current.length > 0
          : historyRef.current.length > 0

      if (hasData) {
        let fadeProgress = 0
        let fadeFrame = 0
        const fadeToIdle = () => {
          fadeProgress += 0.03
          if (fadeProgress < 1) {
            if (mode === "static") {
              staticBarsRef.current = staticBarsRef.current.map(
                (value) => value * (1 - fadeProgress)
              )
            } else {
              historyRef.current = historyRef.current.map(
                (value) => value * (1 - fadeProgress)
              )
            }
            needsRedrawRef.current = true
            fadeFrame = requestAnimationFrame(fadeToIdle)
          } else {
            if (mode === "static") {
              staticBarsRef.current = []
            } else {
              historyRef.current = []
            }
            // Paint the empty state, or the last faded bars stay over the rest line.
            needsRedrawRef.current = true
          }
        }
        fadeToIdle()
        // A new recording or processing must not be faded out by the old fade.
        return () => cancelAnimationFrame(fadeFrame)
      }
    }
  }, [processing, live, barWidth, barGap, mode])

  // Only the current mode's bars are kept: the other buffer would never fade out and keep the
  // idle loop running.
  useEffect(() => {
    if (mode === "static") {
      historyRef.current = []
    } else {
      staticBarsRef.current = []
    }
    // The other mode's samples are not blended into a processing frame either.
    lastActiveDataRef.current = []
    needsRedrawRef.current = true
  }, [mode])

  // Handle microphone setup and teardown
  useEffect(() => {
    if (!active) {
      const hadStream = streamRef.current !== null
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
        streamRef.current = null
      }
      if (
        audioContextRef.current &&
        audioContextRef.current.state !== "closed"
      ) {
        audioContextRef.current.close()
        audioContextRef.current = null
      }
      // The old microphone's analyser must not keep drawing for the next one.
      analyserRef.current = null
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
        animationRef.current = 0
      }
      if (hadStream) onStreamEndRef.current?.()
      return
    }

    // Cleared by this run's cleanup: a stream granted after it (the permission prompt was still open
    // when the waveform stopped or unmounted) is stopped at once and never reported.
    let cancelled = false
    let removeGestureListeners = () => {}

    // A switched microphone starts from empty bars, not the last one's.
    historyRef.current = []
    staticBarsRef.current = []
    lastActiveDataRef.current = []
    needsRedrawRef.current = true

    const setupMicrophone = async () => {
      let stream: MediaStream | null = null
      let audioContext: AudioContext | null = null
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: deviceId
            ? {
                deviceId: { exact: deviceId },
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
              }
            : {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
              },
        })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        const AudioContextConstructor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext
        audioContext = new AudioContextConstructor()
        const analyser = audioContext.createAnalyser()
        analyser.fftSize = fftSizeRef.current
        analyser.smoothingTimeConstant = smoothingRef.current

        const source = audioContext.createMediaStreamSource(stream)
        source.connect(analyser)

        streamRef.current = stream
        audioContextRef.current = audioContext
        analyserRef.current = analyser

        // A context the browser created suspended (autoplay policy) gives the analyser no samples.
        // Ask it to resume, without waiting (the promise can stay pending), and try again on the
        // user's next click or key press until it runs.
        if (audioContext.state === "suspended") {
          const context = audioContext
          void context.resume().catch(() => undefined)
          const resumeOnGesture = () => {
            if (audioContextRef.current !== context || context.state !== "suspended") {
              removeGestureListeners()
              return
            }
            void context.resume().catch(() => undefined)
          }
          const onStateChange = () => {
            if (context.state !== "suspended") removeGestureListeners()
          }
          removeGestureListeners = () => {
            document.removeEventListener("pointerdown", resumeOnGesture, true)
            document.removeEventListener("pointerup", resumeOnGesture, true)
            document.removeEventListener("keydown", resumeOnGesture, true)
            context.removeEventListener?.("statechange", onStateChange)
          }
          // A mouse grants the gesture on pointerdown, touch and pen only on pointerup.
          document.addEventListener("pointerdown", resumeOnGesture, true)
          document.addEventListener("pointerup", resumeOnGesture, true)
          document.addEventListener("keydown", resumeOnGesture, true)
          context.addEventListener?.("statechange", onStateChange)
        }

        // Clear history when starting
        historyRef.current = []
        if (!cancelled) setConnectedCapture({ deviceId })
      } catch (error) {
        // A failed setup (an invalid fftSize, say) must not leave the microphone on.
        stream?.getTracks().forEach((track) => track.stop())
        if (audioContext && audioContext.state !== "closed") void audioContext.close()
        if (!cancelled) {
          // No input: not live, whether or not the caller listens for the error.
          setEndedCapture({ deviceId })
          onErrorRef.current?.(error as Error)
        }
        return
      }
      // The browser can end the capture itself (a microphone unplugged, access revoked): free it
      // once and say so, as when the caller stops it.
      const ended = stream
      stream.getTracks().forEach((track) =>
        track.addEventListener?.("ended", () => {
          if (streamRef.current !== ended) return
          ended.getTracks().forEach((one) => one.stop())
          streamRef.current = null
          if (audioContextRef.current && audioContextRef.current.state !== "closed") {
            void audioContextRef.current.close()
          }
          audioContextRef.current = null
          analyserRef.current = null
          removeGestureListeners()
          // The last levels are not the input any more: clear them and stop naming the waveform live.
          historyRef.current = []
          staticBarsRef.current = []
          lastActiveDataRef.current = []
          needsRedrawRef.current = true
          setEndedCapture({ deviceId })
          onStreamEndRef.current?.()
        })
      )
      // Reported only once the analyser is set up, and outside the setup's error handling: an error
      // thrown by the caller is not a microphone failure.
      onStreamReadyRef.current?.(stream)
    }

    // Only a caller's callback can make the setup reject (its own errors are handled inside): report
    // it as an uncaught error of the page, not as an unhandled rejection nor as a microphone failure.
    setupMicrophone().catch((error: unknown) => {
      if (typeof globalThis.reportError === "function") {
        globalThis.reportError(error)
      } else {
        console.error(error)
      }
    })

    return () => {
      cancelled = true
      removeGestureListeners()
      // Everything is released before the caller hears of it: a throwing onStreamEnd must not
      // leave the audio context open.
      const hadStream = streamRef.current !== null
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
        streamRef.current = null
      }
      if (
        audioContextRef.current &&
        audioContextRef.current.state !== "closed"
      ) {
        audioContextRef.current.close()
        audioContextRef.current = null
      }
      // The old microphone's analyser must not keep drawing for the next one.
      analyserRef.current = null
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
        animationRef.current = 0
      }
      if (hadStream) onStreamEndRef.current?.()
    }
  }, [
    active,
    deviceId,
  ])

  // Analyser settings apply to the open analyser; reopening the microphone for them would stop
  // a recording made from the stream (`onStreamReady`).
  useEffect(() => {
    const analyser = analyserRef.current
    if (!analyser) return
    try {
      analyser.fftSize = fftSize
      analyser.smoothingTimeConstant = smoothingTimeConstant
    } catch (error) {
      onErrorRef.current?.(error as Error)
    }
  }, [fftSize, smoothingTimeConstant])

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let rafId: number

    const animate = (currentTime: number) => {
      // Idle with nothing left on the canvas: stop; a change of state starts the loop again.
      if (
        !active &&
        !processing &&
        !needsRedrawRef.current &&
        historyRef.current.length === 0 &&
        staticBarsRef.current.length === 0
      ) {
        return
      }

      // Render waveform
      // Untransformed layout size, as the canvas was sized (see the resize observer).
      const rect = { width: canvas.clientWidth, height: canvas.clientHeight }

      // Update audio data if active
      if (active && currentTime - lastUpdateRef.current > updateRate) {
        lastUpdateRef.current = currentTime

        if (analyserRef.current) {
          const dataArray = new Uint8Array(
            analyserRef.current.frequencyBinCount
          )
          analyserRef.current.getByteFrequencyData(dataArray)

          if (mode === "static") {
            // For static mode, update bars in place
            const startFreq = Math.floor(dataArray.length * 0.05)
            const endFreq = Math.floor(dataArray.length * 0.4)
            const relevantData = dataArray.slice(startFreq, endFreq)

            // As in processing: no step, no bars (Infinity would never end the loop below).
            const barStep = barWidth + barGap
            const barCount =
              barStep > 0 && Number.isFinite(barStep)
                ? Math.floor(rect.width / barStep)
                : 0
            const halfCount = Math.floor(barCount / 2)
            const newBars: number[] = []

            // Mirror the data for symmetric display
            for (let i = halfCount - 1; i >= 0; i--) {
              const dataIndex = Math.floor(
                (i / halfCount) * relevantData.length
              )
              const value = Math.min(
                1,
                (relevantData[dataIndex] / 255) * sensitivity
              )
              newBars.push(Math.max(0.05, value))
            }

            for (let i = 0; i < halfCount; i++) {
              const dataIndex = Math.floor(
                (i / halfCount) * relevantData.length
              )
              const value = Math.min(
                1,
                (relevantData[dataIndex] / 255) * sensitivity
              )
              newBars.push(Math.max(0.05, value))
            }

            staticBarsRef.current = newBars
            lastActiveDataRef.current = newBars
          } else {
            // Scrolling mode - original behavior
            let sum = 0
            const startFreq = Math.floor(dataArray.length * 0.05)
            const endFreq = Math.floor(dataArray.length * 0.4)
            const relevantData = dataArray.slice(startFreq, endFreq)

            for (let i = 0; i < relevantData.length; i++) {
              sum += relevantData[i]
            }
            const average = (sum / relevantData.length / 255) * sensitivity

            // Add to history
            historyRef.current.push(Math.min(1, Math.max(0.05, average)))
            lastActiveDataRef.current = [...historyRef.current]

            // Maintain history size
            if (historyRef.current.length > historySize) {
              historyRef.current.splice(0, historyRef.current.length - historySize)
            }
          }
          needsRedrawRef.current = true
        }
      }

      // A smaller historySize applies at once to the captured samples (processing bars are not
      // samples: they fill the width).
      if (live && historyRef.current.length > historySize) {
        historyRef.current.splice(0, historyRef.current.length - historySize)
        needsRedrawRef.current = true
      }

      // A new text colour (a theme switch) repaints a frame that is otherwise left as it is.
      // `barColor` goes through the canvas's CSS colour, so a token (`var(--color-error)`) resolves;
      // the canvas ignores an unresolved `var()` as a fill.
      canvas.style.color = barColor ?? ""
      const currentColor = getComputedStyle(canvas).color
      if (currentColor !== lastColorRef.current) {
        lastColorRef.current = currentColor
        needsRedrawRef.current = true
      }

      // Only redraw if needed
      if (!needsRedrawRef.current && !active) {
        rafId = requestAnimationFrame(animate)
        return
      }

      needsRedrawRef.current = active
      ctx.clearRect(0, 0, rect.width, rect.height)

      const computedBarColor = currentColor || "#000"

      const step = barWidth + barGap
      const barCount = Math.floor(rect.width / step)
      const centerY = rect.height / 2

      // Draw bars based on mode
      if (mode === "static") {
        // Static mode - bars in fixed positions
        const dataToRender = processing
          ? staticBarsRef.current
          : active
            ? staticBarsRef.current
            : staticBarsRef.current.length > 0
              ? staticBarsRef.current
              : []

        for (let i = 0; i < barCount && i < dataToRender.length; i++) {
          const value = dataToRender[i] || 0.1
          const x = i * step
          const barHeight = Math.max(baseBarHeight, value * rect.height * 0.8)
          const y = centerY - barHeight / 2

          ctx.fillStyle = computedBarColor
          // At least 0.7: a quiet bar keeps 3:1 against the card (DESIGN_SYSTEM §5; 0.4 gave 2.2:1 for
          // the error red on white). The rest of the range still shows how loud it is.
          ctx.globalAlpha = BAR_MIN_ALPHA + value * (1 - BAR_MIN_ALPHA)

          if (barRadius > 0) {
            ctx.beginPath()
            ctx.roundRect(x, y, barWidth, barHeight, barRadius)
            ctx.fill()
          } else {
            ctx.fillRect(x, y, barWidth, barHeight)
          }
        }
      } else {
        // Scrolling mode - original behavior
        for (let i = 0; i < barCount && i < historyRef.current.length; i++) {
          const dataIndex = historyRef.current.length - 1 - i
          const value = historyRef.current[dataIndex] || 0.1
          const x = rect.width - (i + 1) * step
          const barHeight = Math.max(baseBarHeight, value * rect.height * 0.8)
          const y = centerY - barHeight / 2

          ctx.fillStyle = computedBarColor
          // At least 0.7: a quiet bar keeps 3:1 against the card (DESIGN_SYSTEM §5; 0.4 gave 2.2:1 for
          // the error red on white). The rest of the range still shows how loud it is.
          ctx.globalAlpha = BAR_MIN_ALPHA + value * (1 - BAR_MIN_ALPHA)

          if (barRadius > 0) {
            ctx.beginPath()
            ctx.roundRect(x, y, barWidth, barHeight, barRadius)
            ctx.fill()
          } else {
            ctx.fillRect(x, y, barWidth, barHeight)
          }
        }
      }

      // Apply edge fading
      if (fadeEdges && fadeWidth > 0 && rect.width > 0) {
        // Cache gradient if width hasn't changed
        if (
          !gradientCacheRef.current ||
          lastWidthRef.current !== rect.width ||
          lastFadeWidthRef.current !== fadeWidth
        ) {
          const gradient = ctx.createLinearGradient(0, 0, rect.width, 0)
          const fadePercent = Math.min(0.3, fadeWidth / rect.width)

          // destination-out: removes destination where source alpha is high
          // We want: fade edges out, keep center solid
          // Left edge: start opaque (1) = remove, fade to transparent (0) = keep
          gradient.addColorStop(0, "rgba(255,255,255,1)")
          gradient.addColorStop(fadePercent, "rgba(255,255,255,0)")
          // Center stays transparent = keep everything
          gradient.addColorStop(1 - fadePercent, "rgba(255,255,255,0)")
          // Right edge: fade from transparent (0) = keep to opaque (1) = remove
          gradient.addColorStop(1, "rgba(255,255,255,1)")

          gradientCacheRef.current = gradient
          lastWidthRef.current = rect.width
          lastFadeWidthRef.current = fadeWidth
        }

        // The mask removes the edges fully, whatever the last bar's alpha was.
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = "destination-out"
        ctx.fillStyle = gradientCacheRef.current
        ctx.fillRect(0, 0, rect.width, rect.height)
        ctx.globalCompositeOperation = "source-over"
      }

      ctx.globalAlpha = 1

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
      }
    }
  }, [
    active,
    live,
    processing,
    sensitivity,
    updateRate,
    historySize,
    barWidth,
    baseBarHeight,
    barGap,
    barRadius,
    barColor,
    fadeEdges,
    fadeWidth,
    mode,
  ])

  return (
    <div
      className={cn("relative h-full w-full", className)}
      ref={containerRef}
      // The caller's style joins the height instead of replacing it.
      style={{ height: heightStyle, ...style }}
      aria-label={
        live
          ? "Live-Audiowellenform"
          : processing
            ? "Audio wird verarbeitet"
            : "Audiowellenform inaktiv"
      }
      role="img"
      {...props}
    >
      {!live && !processing && (
        <div className="border-on-surface-variant/20 absolute top-1/2 right-0 left-0 -translate-y-1/2 border-t-2 border-dotted" />
      )}
      <canvas
        className="absolute inset-0 block h-full w-full"
        ref={canvasRef}
        aria-hidden="true"
      />
    </div>
  )
}
