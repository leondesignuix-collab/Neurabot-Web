import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { motion } from 'framer-motion'

export type SlideInfo = {
  id: string
  name: string
  imageSrc: string
}

type ToolId = 'pan' | 'pencil' | 'polygon' | 'rect' | 'ruler' | 'select' | 'note' | 'ai'
type PanelTab = 'ai' | 'notes' | 'comments'
type ViewerTheme = 'light' | 'dark'

type SuggestedRegion = {
  id: string
  code: string
  title: string
  location: string
  color: string
  badgeBg: string
  dashed: boolean
  points: string
  labelX: number
  labelY: number
  status: 'pending' | 'accepted' | 'dismissed'
}

type DrawnShape =
  | { id: string; kind: 'pencil'; label: string; color: string; width: number; points: Array<[number, number]> }
  | { id: string; kind: 'polygon'; label: string; color: string; width: number; points: Array<[number, number]> }
  | { id: string; kind: 'rect'; label: string; color: string; width: number; x: number; y: number; w: number; h: number }
  | { id: string; kind: 'ruler'; label: string; color: string; x1: number; y1: number; x2: number; y2: number; distanceUm: number }

type SlideNote = {
  id: string
  code: string
  x: number
  y: number
  text: string
  createdAt: string
  sharedWith: string[]
}

type ProjectComment = {
  id: string
  author: string
  role: string
  text: string
  timestamp: string
  resolved?: boolean
}

const initialRegions: SuggestedRegion[] = [
  {
    id: 'reg-01',
    code: '01',
    title: 'Annotation 01',
    location: 'Upper-left region',
    color: '#6d28d9',
    badgeBg: '#5b21b6',
    dashed: false,
    points: '170,220 225,188 292,198 334,252 325,332 278,386 214,398 164,344 152,272',
    labelX: 186,
    labelY: 222,
    status: 'pending',
  },
  {
    id: 'reg-02',
    code: '02',
    title: 'Annotation 02',
    location: 'Right-side region',
    color: '#0f766e',
    badgeBg: '#0f766e',
    dashed: true,
    points: '598,274 654,262 710,294 726,356 694,412 632,424 584,380 578,318',
    labelX: 608,
    labelY: 294,
    status: 'pending',
  },
  {
    id: 'reg-03',
    code: '03',
    title: 'Annotation 03',
    location: 'Lower-center region',
    color: '#9a4d1a',
    badgeBg: '#9a4d1a',
    dashed: true,
    points: '374,476 446,456 508,494 522,554 472,598 394,588 352,540',
    labelX: 382,
    labelY: 492,
    status: 'pending',
  },
]

const initialComments: ProjectComment[] = [
  {
    id: 'c-1',
    author: 'Dr. Elsa Murhandarwati',
    role: 'Pathology Lead',
    text: 'Please review the upper-left follicular cluster (Region 01) before finalizing the diagnostic report.',
    timestamp: 'Today, 10:15 AM',
  },
]

const drawColors = [
  { name: 'Purple', value: '#6d28d9' },
  { name: 'Teal', value: '#0f766e' },
  { name: 'Amber', value: '#b45309' },
  { name: 'Red', value: '#dc2626' },
  { name: 'Blue', value: '#0637c1' },
]

const zoomSteps = [1, 2, 5, 7, 10, 20, 40]
const zoomScaleMap: Record<number, number> = {
  1: 0.7,
  2: 0.85,
  5: 1,
  7: 1.45,
  10: 2.0,
  20: 3.1,
  40: 4.5,
}

function pointsToPath(points: Array<[number, number]>) {
  if (points.length === 0) return ''
  if (points.length === 1) {
    const [x, y] = points[0]
    return `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + 0.1).toFixed(1)} ${(y + 0.1).toFixed(1)}`
  }
  return points.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
}

function pointsToPolygonStr(points: Array<[number, number]>) {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
}

function calcDistanceUm(x1: number, y1: number, x2: number, y2: number) {
  return Math.round(Math.hypot(x2 - x1, y2 - y1) * 0.95)
}

function formatNow() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

function ToolIcon({ name, className = 'size-[18px]' }: { name: string; className?: string }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: `shrink-0 ${className}`,
  }
  switch (name) {
    case 'list':
      return <svg {...props}><path d="M8 7h12M8 12h12M8 17h12M4.5 7h.01M4.5 12h.01M4.5 17h.01" /></svg>
    case 'pan':
      return <svg {...props}><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" /></svg>
    case 'pencil':
      return <svg {...props}><path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4L16.5 4.5Z" /></svg>
    case 'polygon':
      return <svg {...props}><path d="M12 3.5 20 9l-3 10.5H7L4 9l8-5.5Z" /></svg>
    case 'rect':
      return <svg {...props}><rect x="4.5" y="4.5" width="15" height="15" rx="1.5" /></svg>
    case 'ruler':
      return <svg {...props}><rect x="3" y="8" width="18" height="8" rx="1.5" /><path d="M7 8v3M11 8v4M15 8v3" /></svg>
    case 'select':
      return <svg {...props}><path d="m5 4 6.5 16 2.3-6.2L20 11.5 5 4Z" /></svg>
    case 'sparkle':
      return <svg {...props}><path d="M12 3.5 14 9l5.5 2-5.5 2-2 5.5-2-5.5L4.5 11 10 9l2-5.5Z" /></svg>
    case 'note':
      return <svg {...props}><path d="M6 3.5h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" /><path d="M14.5 3.5v4h4M8.5 11.5h7M8.5 15.5h5" /></svg>
    case 'comment':
      return <svg {...props}><path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16H10l-4.5 4v-4H7a2.5 2.5 0 0 1-2.5-2.5v-7Z" /></svg>
    case 'eye':
      return <svg {...props}><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></svg>
    case 'share':
      return <svg {...props}><circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" /><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" /></svg>
    case 'settings':
      return <svg {...props}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></svg>
    case 'search':
      return <svg {...props}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
    case 'chevron':
      return <svg {...props}><path d="m6 9 6 6 6-6" /></svg>
    case 'check':
      return <svg {...props}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
    case 'undo':
      return <svg {...props}><path d="M9 7H4v5M4 12a8 8 0 1 0 2.3-5.6L4 9" /></svg>
    case 'trash':
      return <svg {...props}><path d="M4.5 7h15M9.5 4h5M7 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h5a1.5 1.5 0 0 0 1.5-1.5L17 7" /></svg>
    case 'help':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6M12 17.2h.01" /></svg>
    case 'minus':
      return <svg {...props}><path d="M5 12h14" /></svg>
    case 'plus':
      return <svg {...props}><path d="M12 5v14M5 12h14" /></svg>
    case 'reset':
      return <svg {...props}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
    case 'mail':
      return <svg {...props}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4.5 7 7.5 5.5L19.5 7" /></svg>
    case 'sun':
      return <svg {...props}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
    case 'moon':
      return <svg {...props}><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.8 6.8 0 0 0 11 11Z" /></svg>
    default:
      return null
  }
}

export default function SlideViewer({ slide, onBack }: { slide: SlideInfo; onBack: () => void }) {
  const [viewerTheme, setViewerTheme] = useState<ViewerTheme>('light')
  const [activeTool, setActiveTool] = useState<ToolId>('pencil')
  const [panelTab, setPanelTab] = useState<PanelTab>('ai')
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false)
  const [regions, setRegions] = useState<SuggestedRegion[]>(initialRegions)
  const [selectedRegionId, setSelectedRegionId] = useState<string>('reg-01')
  const [showOverlays, setShowOverlays] = useState(true)
  const [showMinimap, setShowMinimap] = useState(true)
  const [zoom, setZoom] = useState(5)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [spacePan, setSpacePan] = useState(false)

  // Unified drawing tools state (Pencil, Polygon, Rectangle, Measure Ruler, Select)
  const [drawColor, setDrawColor] = useState(drawColors[0].value)
  const [drawWidth, setDrawWidth] = useState(4.5)
  const [shapes, setShapes] = useState<DrawnShape[]>([])
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null)
  const [draftPencil, setDraftPencil] = useState<Array<[number, number]> | null>(null)
  const [draftPolygon, setDraftPolygon] = useState<Array<[number, number]>>([])
  const [draftRect, setDraftRect] = useState<{ startX: number; startY: number; curX: number; curY: number } | null>(null)
  const [draftRuler, setDraftRuler] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null)

  // Notes on slide (shareable via email)
  const [notes, setNotes] = useState<SlideNote[]>([])
  const [pendingPin, setPendingPin] = useState<[number, number] | null>(null)
  const [noteDraft, setNoteDraft] = useState('')
  const [shareNoteId, setShareNoteId] = useState<string | null>(null)
  const [shareEmail, setShareEmail] = useState('')
  const [shareMailto, setShareMailto] = useState<string | null>(null)

  // Project comments
  const [comments, setComments] = useState<ProjectComment[]>(initialComments)
  const [commentDraft, setCommentDraft] = useState('')

  const [statusMessage, setStatusMessage] = useState('Pencil tool ready. Drag on the slide to draw, or pick Polygon, Rectangle, Ruler, Select, or Pan.')

  const canvasRef = useRef<HTMLElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const panOrigin = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null)
  const backButtonRef = useRef<HTMLButtonElement>(null)
  const noteInputRef = useRef<HTMLTextAreaElement>(null)

  const isDark = viewerTheme === 'dark'

  useEffect(() => {
    document.title = `${slide.name} — Slide Viewer | MyLab Platform`
    backButtonRef.current?.focus()
  }, [slide.name])

  const selectedRegion = regions.find((r) => r.id === selectedRegionId) ?? regions[0]
  const selectedShape = shapes.find((s) => s.id === selectedShapeId) ?? null
  const acceptedCount = regions.filter((r) => r.status === 'accepted').length
  const visualScale = zoomScaleMap[zoom] ?? 1
  const panActive = activeTool === 'pan' || spacePan

  function stepZoom(direction: 1 | -1) {
    setZoom((current) => {
      const idx = zoomSteps.indexOf(current)
      const nextIdx = Math.max(0, Math.min(zoomSteps.length - 1, (idx === -1 ? 2 : idx) + direction))
      const next = zoomSteps[nextIdx]
      setStatusMessage(`Zoom set to ${next}x.`)
      return next
    })
  }

  function nudgePan(dx: number, dy: number) {
    const limit = Math.max(240, Math.round(visualScale * 360))
    setPan((prev) => ({
      x: Math.max(-limit, Math.min(limit, prev.x + dx)),
      y: Math.max(-limit, Math.min(limit, prev.y + dy)),
    }))
  }

  function resetView() {
    setZoom(5)
    setPan({ x: 0, y: 0 })
    setStatusMessage('View reset to 5x fit.')
  }

  function finishPolygon() {
    if (draftPolygon.length < 3) {
      setStatusMessage('Click at least 3 points on the slide to close a polygon.')
      return
    }
    const count = shapes.filter((s) => s.kind === 'polygon').length + 1
    const label = `Polygon ${String(count).padStart(2, '0')}`
    const created: DrawnShape = {
      id: `poly-${Date.now()}`,
      kind: 'polygon',
      label,
      color: drawColor,
      width: drawWidth,
      points: draftPolygon,
    }
    setShapes((prev) => [...prev, created])
    setSelectedShapeId(created.id)
    setDraftPolygon([])
    setStatusMessage(`${label} added to slide.`)
  }

  // Native non-passive wheel zoom listener
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      stepZoom(event.deltaY < 0 ? 1 : -1)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const step = event.shiftKey ? 100 : 40
      if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        stepZoom(1)
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault()
        stepZoom(-1)
      } else if (event.key === '0') {
        event.preventDefault()
        resetView()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        nudgePan(step, 0)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        nudgePan(-step, 0)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        nudgePan(0, step)
      } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        nudgePan(0, -step)
      } else if ((event.key === 'Delete' || event.key === 'Backspace') && selectedShapeId) {
        event.preventDefault()
        setShapes((prev) => prev.filter((s) => s.id !== selectedShapeId))
        setSelectedShapeId(null)
        setStatusMessage('Selected annotation deleted.')
      } else if (event.key === 'Escape' && draftPolygon.length > 0) {
        setDraftPolygon([])
        setStatusMessage('Polygon cancelled.')
      } else if (event.key === 'Enter' && activeTool === 'polygon' && draftPolygon.length >= 3) {
        event.preventDefault()
        finishPolygon()
      } else if (event.code === 'Space' && !event.repeat) {
        event.preventDefault()
        setSpacePan(true)
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') setSpacePan(false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [visualScale, selectedShapeId, draftPolygon, activeTool])

  function handleCanvasPointerDown(event: PointerEvent<HTMLElement>) {
    if (!panActive && event.button !== 1) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsPanning(true)
    panOrigin.current = { x: pan.x, y: pan.y, startX: event.clientX, startY: event.clientY }
  }

  function handleCanvasPointerMove(event: PointerEvent<HTMLElement>) {
    if (!panOrigin.current) return
    const dx = event.clientX - panOrigin.current.startX
    const dy = event.clientY - panOrigin.current.startY
    const limit = Math.max(240, Math.round(visualScale * 360))
    setPan({
      x: Math.max(-limit, Math.min(limit, panOrigin.current.x + dx)),
      y: Math.max(-limit, Math.min(limit, panOrigin.current.y + dy)),
    })
  }

  function handleCanvasPointerUp(event: PointerEvent<HTMLElement>) {
    if (!panOrigin.current) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    panOrigin.current = null
    setIsPanning(false)
  }

  function toSvgCoords(event: PointerEvent<SVGSVGElement>): [number, number] | null {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    const x = ((event.clientX - rect.left) / rect.width) * 1000
    const y = ((event.clientY - rect.top) / rect.height) * 667
    return [Math.max(0, Math.min(1000, x)), Math.max(0, Math.min(667, y))]
  }

  function handlePointerDown(event: PointerEvent<SVGSVGElement>) {
    if (panActive || event.button === 1) return
    const pt = toSvgCoords(event)
    if (!pt) return

    if (activeTool === 'select') {
      if (event.target === event.currentTarget) {
        setSelectedShapeId(null)
      }
      return
    }

    if (activeTool === 'note') {
      event.stopPropagation()
      setPendingPin(pt)
      setPanelTab('notes')
      setMobilePanelOpen(true)
      setStatusMessage(`Pin placed at (${Math.round(pt[0])}, ${Math.round(pt[1])}). Write your note in the Notes panel.`)
      requestAnimationFrame(() => noteInputRef.current?.focus())
      return
    }

    if (activeTool === 'polygon') {
      event.stopPropagation()
      const next = [...draftPolygon, pt]
      setDraftPolygon(next)
      setStatusMessage(
        next.length < 3
          ? `Polygon vertex ${next.length} placed. Click ${3 - next.length} more point(s).`
          : `Polygon has ${next.length} vertices. Click Finish Polygon (or press Enter) to close.`,
      )
      return
    }

    if (activeTool === 'pencil') {
      event.stopPropagation()
      event.currentTarget.setPointerCapture(event.pointerId)
      setDraftPencil([pt])
      return
    }

    if (activeTool === 'rect') {
      event.stopPropagation()
      event.currentTarget.setPointerCapture(event.pointerId)
      setDraftRect({ startX: pt[0], startY: pt[1], curX: pt[0], curY: pt[1] })
      return
    }

    if (activeTool === 'ruler') {
      event.stopPropagation()
      event.currentTarget.setPointerCapture(event.pointerId)
      setDraftRuler({ x1: pt[0], y1: pt[1], x2: pt[0], y2: pt[1] })
    }
  }

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    const pt = toSvgCoords(event)
    if (!pt) return
    if (activeTool === 'pencil' && draftPencil) {
      setDraftPencil((prev) => (prev ? [...prev, pt] : null))
    } else if (activeTool === 'rect' && draftRect) {
      setDraftRect((prev) => (prev ? { ...prev, curX: pt[0], curY: pt[1] } : null))
    } else if (activeTool === 'ruler' && draftRuler) {
      setDraftRuler((prev) => (prev ? { ...prev, x2: pt[0], y2: pt[1] } : null))
    }
  }

  function handlePointerUp(event: PointerEvent<SVGSVGElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (activeTool === 'pencil' && draftPencil) {
      const count = shapes.filter((s) => s.kind === 'pencil').length + 1
      const label = `Pencil ${String(count).padStart(2, '0')}`
      const created: DrawnShape = {
        id: `pencil-${Date.now()}`,
        kind: 'pencil',
        label,
        color: drawColor,
        width: drawWidth,
        points: draftPencil,
      }
      setShapes((prev) => [...prev, created])
      setSelectedShapeId(created.id)
      setDraftPencil(null)
      setStatusMessage(`${label} added to slide.`)
      return
    }

    if (activeTool === 'rect' && draftRect) {
      const x = Math.min(draftRect.startX, draftRect.curX)
      const y = Math.min(draftRect.startY, draftRect.curY)
      const w = Math.abs(draftRect.curX - draftRect.startX)
      const h = Math.abs(draftRect.curY - draftRect.startY)
      setDraftRect(null)
      if (w < 6 || h < 6) return
      const count = shapes.filter((s) => s.kind === 'rect').length + 1
      const label = `Rectangle ${String(count).padStart(2, '0')}`
      const created: DrawnShape = { id: `rect-${Date.now()}`, kind: 'rect', label, color: drawColor, width: drawWidth, x, y, w, h }
      setShapes((prev) => [...prev, created])
      setSelectedShapeId(created.id)
      setStatusMessage(`${label} (${Math.round(w * 0.95)} × ${Math.round(h * 0.95)} µm) added.`)
      return
    }

    if (activeTool === 'ruler' && draftRuler) {
      const dist = calcDistanceUm(draftRuler.x1, draftRuler.y1, draftRuler.x2, draftRuler.y2)
      const r = draftRuler
      setDraftRuler(null)
      if (dist < 4) return
      const count = shapes.filter((s) => s.kind === 'ruler').length + 1
      const label = `Ruler ${String(count).padStart(2, '0')} (${dist} µm)`
      const created: DrawnShape = {
        id: `ruler-${Date.now()}`,
        kind: 'ruler',
        label,
        color: drawColor,
        x1: r.x1,
        y1: r.y1,
        x2: r.x2,
        y2: r.y2,
        distanceUm: dist,
      }
      setShapes((prev) => [...prev, created])
      setSelectedShapeId(created.id)
      setStatusMessage(`Measured ${dist} µm.`)
    }
  }

  function handleAddNote(event: FormEvent) {
    event.preventDefault()
    const clean = noteDraft.trim()
    if (!clean) return
    const [x, y] = pendingPin ?? [500, 333]
    const code = `N${notes.length + 1}`
    const created: SlideNote = { id: `note-${Date.now()}`, code, x, y, text: clean, createdAt: formatNow(), sharedWith: [] }
    setNotes((prev) => [created, ...prev])
    setNoteDraft('')
    setPendingPin(null)
    setStatusMessage(`Note ${code} added to slide.`)
  }

  function handleShareNote(event: FormEvent, note: SlideNote) {
    event.preventDefault()
    const targetEmail = shareEmail.trim()
    if (!targetEmail) return
    setNotes((prev) =>
      prev.map((n) =>
        n.id === note.id && !n.sharedWith.includes(targetEmail)
          ? { ...n, sharedWith: [...n.sharedWith, targetEmail] }
          : n,
      ),
    )
    const subject = encodeURIComponent(`MyLab Slide Note (${note.code}) — ${slide.name}`)
    const body = encodeURIComponent(
      `Slide: ${slide.name}\nNote ${note.code} (pos ${Math.round(note.x)}, ${Math.round(note.y)}):\n\n${note.text}\n\nLink: ${window.location.href}`,
    )
    setShareMailto(`mailto:${encodeURIComponent(targetEmail)}?subject=${subject}&body=${body}`)
    setShareEmail('')
    setStatusMessage(`Note ${note.code} shared with ${targetEmail}. Email draft ready.`)
  }

  function handleAddComment(event: FormEvent) {
    event.preventDefault()
    const clean = commentDraft.trim()
    if (!clean) return
    const created: ProjectComment = {
      id: `c-${Date.now()}`,
      author: 'Lab Researcher',
      role: 'You',
      text: clean,
      timestamp: formatNow(),
    }
    setComments((prev) => [created, ...prev])
    setCommentDraft('')
    setStatusMessage('Comment posted to project.')
  }

  function acceptSelected() {
    if (!selectedRegion) return
    setRegions((prev) => prev.map((r) => (r.id === selectedRegion.id ? { ...r, status: 'accepted' } : r)))
    setStatusMessage(`${selectedRegion.title} accepted and added to slide.`)
  }

  function dismissOrRestoreSelected() {
    if (!selectedRegion) return
    const nextStatus = selectedRegion.status === 'dismissed' ? 'pending' : 'dismissed'
    setRegions((prev) => prev.map((r) => (r.id === selectedRegion.id ? { ...r, status: nextStatus } : r)))
    setStatusMessage(nextStatus === 'dismissed' ? `${selectedRegion.title} dismissed.` : `${selectedRegion.title} restored.`)
  }

  function undoShape() {
    if (shapes.length === 0) return
    const last = shapes[shapes.length - 1]
    setShapes((prev) => prev.slice(0, -1))
    if (selectedShapeId === last.id) setSelectedShapeId(null)
    setStatusMessage(`Removed ${last.label}.`)
  }

  function clearShapes() {
    if (shapes.length === 0) return
    setShapes([])
    setSelectedShapeId(null)
    setStatusMessage('Cleared all manual annotations.')
  }

  function handleShareSlide() {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {})
    }
    setStatusMessage(`Share link copied for ${slide.name}.`)
  }

  const canvasTools: Array<{ id: ToolId; label: string; icon: string; hint: string }> = [
    { id: 'pan', label: 'Pan slide', icon: 'pan', hint: 'Pan active: drag on slide or use Arrow keys to move.' },
    { id: 'pencil', label: 'Pencil annotation', icon: 'pencil', hint: 'Pencil active: click and drag on the slide to draw.' },
    { id: 'polygon', label: 'Polygon tool', icon: 'polygon', hint: 'Polygon active: click vertices on the slide, then Finish Polygon or press Enter.' },
    { id: 'rect', label: 'Rectangle tool', icon: 'rect', hint: 'Rectangle active: click and drag on the slide to draw a bounding box.' },
    { id: 'ruler', label: 'Measure ruler', icon: 'ruler', hint: 'Ruler active: click and drag between two points to measure distance in µm.' },
    { id: 'select', label: 'Select annotation', icon: 'select', hint: 'Select active: click any annotation or AI region to inspect or remove it.' },
  ]

  // Viewer-scoped theme classes (WCAG AA contrast in both Light and Dark mode)
  const t = {
    root: isDark ? 'bg-[#0e0f14] text-[#f1f5f9]' : 'bg-white text-text-primary',
    subBar: isDark ? 'border-[#2b2e3d] bg-[#181a24] text-[#cbd5e1]' : 'border-border-subtle bg-surface-subtle text-text-secondary',
    canvas: isDark ? 'bg-[#0e0f14]' : 'bg-white',
    panel: isDark ? 'border-[#2b2e3d] bg-[#14151c] text-[#f1f5f9]' : 'border-border-subtle bg-white text-text-primary',
    panelBorder: isDark ? 'border-[#2b2e3d]' : 'border-border-subtle',
    tabsBg: isDark ? 'bg-[#1b1d28]' : 'bg-surface-subtle',
    tabActive: isDark ? 'bg-[#2a2d3d] text-white shadow-xs' : 'bg-white text-platform-brand shadow-xs',
    tabIdle: isDark ? 'text-[#cbd5e1] hover:text-white' : 'text-text-secondary hover:text-text-primary',
    card: isDark ? 'border-[#2b2e3d] bg-[#1b1d28]' : 'border-border-subtle bg-white',
    cardSubtle: isDark ? 'border-[#2b2e3d] bg-[#1b1d28]' : 'border-border-subtle bg-surface-subtle',
    cardSelected: isDark ? 'border-[#60a5fa] bg-[#1e2942]' : 'border-platform-brand bg-viewer-selected',
    textPrimary: isDark ? 'text-[#f1f5f9]' : 'text-text-primary',
    textSecondary: isDark ? 'text-[#cbd5e1]' : 'text-text-secondary',
    textMuted: isDark ? 'text-[#94a3b8]' : 'text-text-muted',
    input: isDark
      ? 'border-[#64748b] bg-[#0e0f14] text-[#f1f5f9] placeholder:text-[#94a3b8]'
      : 'border-border-control bg-white text-text-primary placeholder:text-text-muted',
    btnOutline: isDark
      ? 'border-[#64748b] bg-[#1b1d28] text-[#f1f5f9] hover:bg-[#2a2d3d]'
      : 'border-border-control bg-white text-text-primary hover:bg-surface-subtle',
    badgeMuted: isDark ? 'bg-[#2a2d3d] text-[#cbd5e1]' : 'bg-surface-muted text-text-secondary',
    accentText: isDark ? 'text-[#93c5fd]' : 'text-platform-brand',
    dangerText: isDark ? 'text-[#fca5a5] hover:bg-[#3f1d24]' : 'text-danger hover:bg-danger-subtle',
    statusBar: isDark ? 'border-[#2b2e3d] bg-[#181a24] text-[#cbd5e1]' : 'border-border-subtle bg-surface-subtle text-text-secondary',
  }

  return (
    <div
      lang="en"
      data-viewer-theme={viewerTheme}
      data-surface={isDark ? 'brand' : undefined}
      className={`flex h-dvh flex-col overflow-hidden ${t.root}`}
    >
      {/* Skip Link */}
      <a
        href="#slide-canvas"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-brand-strong focus:px-4 focus:font-medium-face focus:text-sm focus:text-white"
      >
        Skip to slide canvas
      </a>

      {/* Dark Top Toolbar */}
      <header
        data-surface="brand"
        className="z-30 flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-2 bg-viewer-bg px-3 py-1.5 text-white sm:px-4"
      >
        <div className="flex items-center gap-2">
          <motion.button
            ref={backButtonRef}
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={onBack}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-white/40 bg-viewer-surface px-3 font-medium-face text-xs text-white transition-colors duration-150 ease-out hover:bg-viewer-hover"
          >
            <ToolIcon name="list" className="size-4" />
            <span>Slide List</span>
          </motion.button>
          <span className="hidden max-w-[150px] truncate text-xs text-white/80 xl:inline" title={slide.name}>
            {slide.name}
          </span>
        </div>

        {/* Center Tools — ALL interactive */}
        <div role="toolbar" aria-label="Slide viewer tools" className="flex flex-wrap items-center gap-1">
          {canvasTools.map((tool) => {
            const active = activeTool === tool.id
            return (
              <button
                key={tool.id}
                type="button"
                aria-label={tool.label}
                aria-pressed={active}
                title={tool.label}
                onClick={() => {
                  setActiveTool(tool.id)
                  if (tool.id !== 'polygon') setDraftPolygon([])
                  setStatusMessage(tool.hint)
                }}
                className={`grid size-9 cursor-pointer place-items-center rounded-lg transition-colors duration-150 ease-out ${
                  active ? 'bg-viewer-accent text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <ToolIcon name={tool.icon} className="size-[17px]" />
              </button>
            )
          })}

          <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-white/25 sm:inline-block" />

          {/* AI, Notes, Comments */}
          <button
            type="button"
            aria-label="AI annotations"
            aria-pressed={panelTab === 'ai'}
            title="AI annotations"
            onClick={() => {
              setPanelTab('ai')
              setShowOverlays(true)
              setMobilePanelOpen(true)
              setStatusMessage('Viewing AI suggested regions.')
            }}
            className={`grid size-9 cursor-pointer place-items-center rounded-lg transition-colors duration-150 ease-out ${
              panelTab === 'ai' ? 'bg-viewer-accent text-white' : 'bg-viewer-accent/55 text-white hover:bg-viewer-accent'
            }`}
          >
            <ToolIcon name="sparkle" className="size-[17px]" />
          </button>

          <button
            type="button"
            aria-label="Slide notes"
            aria-pressed={panelTab === 'notes'}
            title="Add and share slide notes"
            onClick={() => {
              setPanelTab('notes')
              setActiveTool('note')
              setMobilePanelOpen(true)
              setStatusMessage('Note mode active: click on the slide to place a note pin, or write a note in the panel.')
            }}
            className={`relative grid size-9 cursor-pointer place-items-center rounded-lg transition-colors duration-150 ease-out ${
              panelTab === 'notes' ? 'bg-platform-brand text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'
            }`}
          >
            <ToolIcon name="note" className="size-[17px]" />
            {notes.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-brand-lime text-[0.625rem] font-bold-face text-text-primary tabular-nums">
                {notes.length}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label="Project comments"
            aria-pressed={panelTab === 'comments'}
            title="Project comments"
            onClick={() => {
              setPanelTab('comments')
              setMobilePanelOpen(true)
              setStatusMessage('Viewing project comments.')
            }}
            className={`relative grid size-9 cursor-pointer place-items-center rounded-lg transition-colors duration-150 ease-out ${
              panelTab === 'comments' ? 'bg-platform-brand text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'
            }`}
          >
            <ToolIcon name="comment" className="size-[17px]" />
            {comments.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-brand-lime text-[0.625rem] font-bold-face text-text-primary tabular-nums">
                {comments.length}
              </span>
            )}
          </button>

          <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-white/25 sm:inline-block" />

          {/* Zoom Controls */}
          <div className="inline-flex items-center overflow-hidden rounded-lg border border-white/40 bg-viewer-surface">
            <button
              type="button"
              aria-label="Zoom out"
              title="Zoom out (-)"
              disabled={zoom <= zoomSteps[0]}
              onClick={() => stepZoom(-1)}
              className="grid size-9 cursor-pointer place-items-center text-white/85 transition-colors duration-150 ease-out hover:bg-viewer-hover hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ToolIcon name="minus" className="size-3.5" />
            </button>
            <label className="relative inline-flex items-center border-x border-white/25">
              <span className="sr-only">Zoom magnification</span>
              <ToolIcon name="search" className="pointer-events-none absolute left-2 size-3.5 text-white/75" />
              <select
                value={zoom}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  setZoom(next)
                  setStatusMessage(`Zoom set to ${next}x.`)
                }}
                className="min-h-9 cursor-pointer appearance-none bg-transparent pl-7 pr-6 text-base font-medium-face text-white tabular-nums hover:bg-viewer-hover sm:text-xs"
              >
                {zoomSteps.map((z) => (
                  <option key={z} value={z} className="bg-viewer-bg text-white">
                    {z}x
                  </option>
                ))}
              </select>
              <ToolIcon name="chevron" className="pointer-events-none absolute right-1.5 size-3 text-white/75" />
            </label>
            <button
              type="button"
              aria-label="Zoom in"
              title="Zoom in (+)"
              disabled={zoom >= zoomSteps[zoomSteps.length - 1]}
              onClick={() => stepZoom(1)}
              className="grid size-9 cursor-pointer place-items-center text-white/85 transition-colors duration-150 ease-out hover:bg-viewer-hover hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ToolIcon name="plus" className="size-3.5" />
            </button>
          </div>

          <button
            type="button"
            aria-label="Reset zoom and pan"
            title="Reset view (0)"
            onClick={resetView}
            className="grid size-9 cursor-pointer place-items-center rounded-lg border border-white/40 bg-viewer-surface text-white/85 transition-colors duration-150 ease-out hover:bg-viewer-hover hover:text-white"
          >
            <ToolIcon name="reset" className="size-3.5" />
          </button>

          {/* Viewer-only Dark / Light Mode Toggle */}
          <button
            type="button"
            aria-label={isDark ? 'Switch viewer to light mode' : 'Switch viewer to dark mode'}
            aria-pressed={isDark}
            title={isDark ? 'Light mode' : 'Dark mode'}
            onClick={() => {
              const next: ViewerTheme = isDark ? 'light' : 'dark'
              setViewerTheme(next)
              setStatusMessage(`Viewer switched to ${next} mode.`)
            }}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/40 bg-viewer-surface px-2.5 text-xs font-medium-face text-white transition-colors duration-150 ease-out hover:bg-viewer-hover"
          >
            <ToolIcon name={isDark ? 'sun' : 'moon'} className="size-3.5" />
            <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowMinimap((v) => !v)
              setStatusMessage(showMinimap ? 'Minimap hidden.' : 'Minimap visible.')
            }}
            className="hidden min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/40 bg-viewer-surface px-2.5 text-xs font-medium-face text-white transition-colors duration-150 ease-out hover:bg-viewer-hover xl:inline-flex"
          >
            <ToolIcon name="settings" className="size-3.5" />
            <span>View Setting</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobilePanelOpen((v) => !v)}
            className="inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-white/40 bg-viewer-surface px-2.5 text-xs font-medium-face text-white lg:hidden"
          >
            {mobilePanelOpen ? 'Hide Panel' : 'Panel'}
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={handleShareSlide}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3.5 font-medium-face text-xs text-text-primary transition-colors duration-150 ease-out hover:bg-surface-tint"
          >
            <ToolIcon name="share" className="size-3.5" />
            <span>Share</span>
          </motion.button>
        </div>
      </header>

      {/* Dedicated Context Sub-Bar for Active Tool */}
      <div
        role="region"
        aria-label="Active tool options"
        className={`z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-1.5 text-xs ${t.subBar}`}
      >
        {(activeTool === 'pencil' || activeTool === 'polygon' || activeTool === 'rect' || activeTool === 'ruler') && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-semi ${t.textPrimary}`}>
              {activeTool === 'pencil' && 'Pencil:'}
              {activeTool === 'polygon' && 'Polygon:'}
              {activeTool === 'rect' && 'Rectangle:'}
              {activeTool === 'ruler' && 'Ruler (µm):'}
            </span>
            <div className="flex items-center gap-1.5">
              {drawColors.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  aria-label={`Color ${c.name}`}
                  aria-pressed={drawColor === c.value}
                  onClick={() => setDrawColor(c.value)}
                  style={{ backgroundColor: c.value }}
                  className={`size-6 cursor-pointer rounded-full transition-transform duration-150 ease-out ${
                    drawColor === c.value ? 'scale-110 ring-2 ring-current ring-offset-2' : 'hover:scale-105'
                  }`}
                />
              ))}
            </div>

            {activeTool !== 'ruler' && (
              <>
                <span aria-hidden="true" className={`h-4 w-px ${isDark ? 'bg-[#33374a]' : 'bg-border-subtle'}`} />
                <div className="flex items-center gap-1">
                  {[
                    ['Thin', 2.5],
                    ['Med', 4.5],
                    ['Thick', 7.5],
                  ].map(([label, w]) => (
                    <button
                      key={label as string}
                      type="button"
                      aria-pressed={drawWidth === w}
                      onClick={() => setDrawWidth(w as number)}
                      className={`min-h-7 cursor-pointer rounded-md border px-2 font-medium-face ${
                        drawWidth === w ? 'border-platform-brand bg-platform-brand text-white' : t.btnOutline
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {activeTool === 'polygon' && (
              <>
                <span aria-hidden="true" className={`h-4 w-px ${isDark ? 'bg-[#33374a]' : 'bg-border-subtle'}`} />
                <span className={`${t.textMuted} tabular-nums`}>{draftPolygon.length} pts</span>
                <button
                  type="button"
                  disabled={draftPolygon.length < 3}
                  onClick={finishPolygon}
                  className="min-h-7 cursor-pointer rounded-md bg-platform-brand px-2.5 font-medium-face text-white hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Finish Polygon
                </button>
                {draftPolygon.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setDraftPolygon([])}
                    className={`min-h-7 cursor-pointer rounded-md px-2 font-medium-face ${t.dangerText}`}
                  >
                    Cancel
                  </button>
                )}
              </>
            )}

            <span aria-hidden="true" className={`h-4 w-px ${isDark ? 'bg-[#33374a]' : 'bg-border-subtle'}`} />
            <button
              type="button"
              onClick={undoShape}
              disabled={shapes.length === 0}
              aria-label="Undo last annotation"
              className={`inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-md px-2 font-medium-face disabled:cursor-not-allowed disabled:opacity-40 ${t.textSecondary}`}
            >
              <ToolIcon name="undo" className="size-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={clearShapes}
              disabled={shapes.length === 0}
              aria-label="Clear all manual annotations"
              className={`inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-md px-2 font-medium-face disabled:cursor-not-allowed disabled:opacity-40 ${t.dangerText}`}
            >
              <ToolIcon name="trash" className="size-3.5" />
              <span>Clear</span>
            </button>
          </div>
        )}

        {activeTool === 'pan' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-semi ${t.textPrimary}`}>Pan slide:</span>
            <span className={t.textMuted}>Drag canvas, press Arrow keys, or nudge:</span>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => nudgePan(60, 0)} aria-label="Pan left" className={`min-h-7 cursor-pointer rounded-md border px-2 font-medium-face ${t.btnOutline}`}>←</button>
              <button type="button" onClick={() => nudgePan(0, 60)} aria-label="Pan up" className={`min-h-7 cursor-pointer rounded-md border px-2 font-medium-face ${t.btnOutline}`}>↑</button>
              <button type="button" onClick={() => nudgePan(0, -60)} aria-label="Pan down" className={`min-h-7 cursor-pointer rounded-md border px-2 font-medium-face ${t.btnOutline}`}>↓</button>
              <button type="button" onClick={() => nudgePan(-60, 0)} aria-label="Pan right" className={`min-h-7 cursor-pointer rounded-md border px-2 font-medium-face ${t.btnOutline}`}>→</button>
            </div>
          </div>
        )}

        {activeTool === 'select' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-semi ${t.textPrimary}`}>Select:</span>
            {selectedShape ? (
              <>
                <span className={t.textSecondary}>Selected <strong>{selectedShape.label}</strong></span>
                <button
                  type="button"
                  onClick={() => {
                    setShapes((prev) => prev.filter((s) => s.id !== selectedShape.id))
                    setSelectedShapeId(null)
                    setStatusMessage(`Deleted ${selectedShape.label}.`)
                  }}
                  className={`min-h-7 cursor-pointer rounded-md px-2 font-medium-face ${t.dangerText}`}
                >
                  Delete selected
                </button>
              </>
            ) : (
              <span className={t.textMuted}>Click any drawn shape or AI region on the slide to select it.</span>
            )}
          </div>
        )}

        {activeTool === 'note' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-semi ${t.accentText}`}>Note Pin Mode:</span>
            <span>Click any spot on the slide to drop a note pin, then save &amp; share via email in the Notes panel.</span>
          </div>
        )}

        {activeTool === 'ai' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-semi ${t.textPrimary}`}>AI Regions:</span>
            <span className={t.textMuted}>Select any region overlay on the slide or in the right panel to accept or dismiss.</span>
          </div>
        )}
      </div>

      {/* Main Split Workspace */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        {/* Slide Canvas */}
        <main
          id="slide-canvas"
          ref={canvasRef}
          tabIndex={0}
          aria-label="Interactive pathology slide canvas"
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden select-none focus:outline-none ${t.canvas} ${
            panActive ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
          }`}
        >
          {/* Minimap top-left */}
          {showMinimap && (
            <div className={`pointer-events-none absolute left-4 top-4 z-10 hidden w-36 overflow-hidden rounded-lg border p-1 shadow-sm md:block ${t.card}`}>
              <div className="relative aspect-[3/2] overflow-hidden rounded bg-white">
                <img src={slide.imageSrc} alt="" className="size-full object-contain" />
                <span
                  aria-hidden="true"
                  style={{
                    width: `${Math.min(100, Math.max(18, 100 / visualScale))}%`,
                    height: `${Math.min(100, Math.max(18, 100 / visualScale))}%`,
                    transform: `translate(${-pan.x / (visualScale * 12)}px, ${-pan.y / (visualScale * 12)}px)`,
                  }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-badge-dot bg-badge-dot/10 transition-transform duration-75"
                />
              </div>
            </div>
          )}

          {/* Interactive Slide + SVG Annotation Layer */}
          <div
            data-testid="slide-stage"
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${visualScale})`,
              transformOrigin: 'center center',
            }}
            className={`relative aspect-[3/2] max-h-[82vh] w-[min(94%,1040px)] ${
              isPanning ? '' : 'transition-transform duration-150 ease-out'
            }`}
          >
            <img
              src={slide.imageSrc}
              alt={`Pathology whole slide image ${slide.name}`}
              draggable={false}
              className="pointer-events-none size-full rounded-sm object-contain"
            />
            <svg
              ref={svgRef}
              viewBox="0 0 1000 667"
              data-testid="annotation-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onDoubleClick={() => {
                if (activeTool === 'polygon' && draftPolygon.length >= 3) finishPolygon()
              }}
              className={`absolute inset-0 size-full touch-none ${
                panActive
                  ? isPanning
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : activeTool === 'select' || activeTool === 'ai'
                    ? 'cursor-default'
                    : 'cursor-crosshair'
              }`}
            >
              {/* AI Suggested Regions */}
              {showOverlays &&
                regions
                  .filter((r) => r.status !== 'dismissed')
                  .map((region) => {
                    const isSelected = region.id === selectedRegionId
                    const interactive = activeTool === 'select' || activeTool === 'ai'
                    return (
                      <g
                        key={region.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`${region.title}, ${region.location}`}
                        onClick={(event) => {
                          if (!interactive) return
                          event.stopPropagation()
                          setSelectedRegionId(region.id)
                          setPanelTab('ai')
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            setSelectedRegionId(region.id)
                            setPanelTab('ai')
                          }
                        }}
                        className={interactive ? 'cursor-pointer' : ''}
                      >
                        <polygon
                          points={region.points}
                          fill={isSelected ? `${region.color}1c` : 'transparent'}
                          stroke={region.color}
                          strokeWidth={isSelected ? 4 : 3}
                          strokeDasharray={region.dashed ? '9 7' : undefined}
                        />
                        <rect x={region.labelX} y={region.labelY} width={34} height={24} rx={6} fill={region.badgeBg} />
                        <text x={region.labelX + 17} y={region.labelY + 16} textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="600">
                          {region.code}
                        </text>
                      </g>
                    )
                  })}

              {/* Committed Drawn Shapes (Pencil, Polygon, Rectangle, Ruler) */}
              {shapes.map((shape) => {
                const isSelected = shape.id === selectedShapeId
                const onSelect = (event: React.MouseEvent) => {
                  if (activeTool !== 'select') return
                  event.stopPropagation()
                  setSelectedShapeId(shape.id)
                  setStatusMessage(`Selected ${shape.label}.`)
                }
                if (shape.kind === 'pencil') {
                  return (
                    <path
                      key={shape.id}
                      data-testid="pencil-stroke"
                      d={pointsToPath(shape.points)}
                      fill="none"
                      stroke={shape.color}
                      strokeWidth={isSelected ? shape.width + 2 : shape.width}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      onClick={onSelect}
                      className={activeTool === 'select' ? 'cursor-pointer' : ''}
                    />
                  )
                }
                if (shape.kind === 'polygon') {
                  return (
                    <polygon
                      key={shape.id}
                      data-testid="polygon-shape"
                      points={pointsToPolygonStr(shape.points)}
                      fill={`${shape.color}${isSelected ? '33' : '1a'}`}
                      stroke={shape.color}
                      strokeWidth={isSelected ? shape.width + 1.5 : shape.width}
                      strokeLinejoin="round"
                      onClick={onSelect}
                      className={activeTool === 'select' ? 'cursor-pointer' : ''}
                    />
                  )
                }
                if (shape.kind === 'rect') {
                  return (
                    <rect
                      key={shape.id}
                      data-testid="rect-shape"
                      x={shape.x}
                      y={shape.y}
                      width={shape.w}
                      height={shape.h}
                      fill={`${shape.color}${isSelected ? '33' : '14'}`}
                      stroke={shape.color}
                      strokeWidth={isSelected ? shape.width + 1.5 : shape.width}
                      onClick={onSelect}
                      className={activeTool === 'select' ? 'cursor-pointer' : ''}
                    />
                  )
                }
                const midX = (shape.x1 + shape.x2) / 2
                const midY = (shape.y1 + shape.y2) / 2
                return (
                  <g key={shape.id} data-testid="ruler-shape" onClick={onSelect} className={activeTool === 'select' ? 'cursor-pointer' : ''}>
                    <line
                      x1={shape.x1}
                      y1={shape.y1}
                      x2={shape.x2}
                      y2={shape.y2}
                      stroke={shape.color}
                      strokeWidth={isSelected ? 4.5 : 3}
                    />
                    <circle cx={shape.x1} cy={shape.y1} r={4.5} fill={shape.color} />
                    <circle cx={shape.x2} cy={shape.y2} r={4.5} fill={shape.color} />
                    <rect x={midX - 34} y={midY - 22} width={68} height={20} rx={5} fill={shape.color} />
                    <text x={midX} y={midY - 8} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="600">
                      {shape.distanceUm} µm
                    </text>
                  </g>
                )
              })}

              {/* Active Drafts */}
              {draftPencil && (
                <path d={pointsToPath(draftPencil)} fill="none" stroke={drawColor} strokeWidth={drawWidth} strokeLinecap="round" strokeLinejoin="round" />
              )}

              {draftPolygon.length > 0 && (
                <g>
                  <polyline
                    points={pointsToPolygonStr(draftPolygon)}
                    fill="none"
                    stroke={drawColor}
                    strokeWidth={drawWidth}
                    strokeDasharray="6 4"
                  />
                  {draftPolygon.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={5} fill="#ffffff" stroke={drawColor} strokeWidth={2.5} />
                  ))}
                </g>
              )}

              {draftRect && (
                <rect
                  x={Math.min(draftRect.startX, draftRect.curX)}
                  y={Math.min(draftRect.startY, draftRect.curY)}
                  width={Math.abs(draftRect.curX - draftRect.startX)}
                  height={Math.abs(draftRect.curY - draftRect.startY)}
                  fill={`${drawColor}14`}
                  stroke={drawColor}
                  strokeWidth={drawWidth}
                  strokeDasharray="6 4"
                />
              )}

              {draftRuler && (
                <g>
                  <line x1={draftRuler.x1} y1={draftRuler.y1} x2={draftRuler.x2} y2={draftRuler.y2} stroke={drawColor} strokeWidth={3} strokeDasharray="5 4" />
                  <circle cx={draftRuler.x1} cy={draftRuler.y1} r={4.5} fill={drawColor} />
                  <circle cx={draftRuler.x2} cy={draftRuler.y2} r={4.5} fill={drawColor} />
                </g>
              )}

              {/* Saved Note Pins */}
              {notes.map((note) => (
                <g
                  key={note.id}
                  data-testid="note-pin"
                  role="button"
                  tabIndex={0}
                  aria-label={`Slide note ${note.code}: ${note.text}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    setPanelTab('notes')
                    setMobilePanelOpen(true)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      setPanelTab('notes')
                      setMobilePanelOpen(true)
                    }
                  }}
                  className="cursor-pointer"
                >
                  <circle cx={note.x} cy={note.y} r={16} fill="#0637c1" stroke="#ffffff" strokeWidth={3} />
                  <text x={note.x} y={note.y + 4.5} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
                    {note.code}
                  </text>
                </g>
              ))}

              {pendingPin && <circle cx={pendingPin[0]} cy={pendingPin[1]} r={14} fill="#d1dc05" stroke="#0637c1" strokeWidth={3} />}
            </svg>
          </div>

          {/* Bottom-left Scale Bar */}
          <div className={`pointer-events-none absolute bottom-4 left-4 flex items-center gap-3 rounded-lg px-2.5 py-1 text-xs font-medium-face tabular-nums ${isDark ? 'bg-[#14151c]/85 text-[#f1f5f9]' : 'text-text-primary'}`}>
            <div className="flex flex-col items-center">
              <span className="text-[0.6875rem]">100 µm</span>
              <span className="mt-0.5 block h-1.5 w-24 border-x border-b border-current" />
            </div>
            <span>{zoom.toFixed(2)}x / 40x (100 µm)</span>
          </div>

          {/* Bottom-right Help Button */}
          <button
            type="button"
            aria-label="Viewer keyboard and drawing help"
            onClick={() => setStatusMessage('Shortcuts: +/− zoom, 0 reset, Arrow keys or Space+drag pan, Enter closes Polygon, Delete removes selected shape.')}
            className="absolute bottom-4 right-4 grid size-9 cursor-pointer place-items-center rounded-full border border-white/25 bg-viewer-bg text-white shadow-md transition-colors duration-150 ease-out hover:bg-viewer-hover"
          >
            <ToolIcon name="help" className="size-4" />
          </button>
        </main>

        {/* Right Panel */}
        <aside
          aria-label="Slide inspector panel"
          className={`${
            mobilePanelOpen ? 'flex h-[52dvh]' : 'hidden'
          } w-full shrink-0 flex-col border-t lg:flex lg:h-full lg:w-[21rem] lg:border-l lg:border-t-0 ${t.panel}`}
        >
          {/* Tabs */}
          <div role="tablist" aria-label="Inspector sections" className={`grid grid-cols-3 border-b p-1 ${t.panelBorder} ${t.tabsBg}`}>
            {(
              [
                ['ai', 'AI'],
                ['notes', `Notes (${notes.length})`],
                ['comments', `Comments (${comments.length})`],
              ] as const
            ).map(([tabId, label]) => {
              const active = panelTab === tabId
              return (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPanelTab(tabId)}
                  className={`min-h-9 cursor-pointer rounded-lg px-2 text-xs font-medium-face transition-colors duration-150 ease-out ${
                    active ? t.tabActive : t.tabIdle
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>

          {/* TAB 1: AI & DRAWN ANNOTATIONS */}
          {panelTab === 'ai' && (
            <>
              <div className={`border-b px-5 py-3.5 ${t.panelBorder}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={isDark ? 'text-[#a78bfa]' : 'text-viewer-accent'}>
                      <ToolIcon name="sparkle" className="size-5" />
                    </span>
                    <h1 className={`font-semi text-base ${t.textPrimary}`}>AI annotations</h1>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 font-medium-face text-xs ${t.badgeMuted}`}>Demo</span>
                </div>
                <p className={`mt-1 text-xs leading-[1.5] ${t.textMuted}`}>
                  Review suggested regions or manage your Pencil, Polygon, Rectangle, and Ruler annotations.
                </p>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
                <div className={`flex items-center gap-3 rounded-xl border p-3.5 ${t.card}`}>
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full ${isDark ? 'bg-[#0f3d2e] text-[#6ee7b7]' : 'bg-viewer-success-bg text-viewer-success'}`}>
                    <ToolIcon name="check" className="size-4" />
                  </span>
                  <div>
                    <p className={`font-semi text-sm ${t.textPrimary}`}>Analysis complete</p>
                    <p className={`text-xs tabular-nums ${t.textMuted}`}>3 regions suggested</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 py-1">
                  <span className={`inline-flex items-center gap-2 font-medium-face text-sm ${t.textPrimary}`}>
                    <ToolIcon name="eye" className={`size-4 ${t.textMuted}`} />
                    <span>Show overlays</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showOverlays}
                    aria-label="Show overlays"
                    onClick={() => setShowOverlays((v) => !v)}
                    className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors duration-150 ease-out ${
                      showOverlays ? 'bg-platform-brand' : 'bg-switch-off'
                    }`}
                  >
                    <span className={`inline-block size-4 rounded-full bg-white shadow-xs transition-transform duration-150 ease-out ${showOverlays ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-semi ${t.textPrimary}`}>Suggested regions</span>
                    <span className={`tabular-nums ${t.textMuted}`}>{acceptedCount} of 3 accepted</span>
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {regions.map((region) => {
                      const selected = region.id === selectedRegionId
                      return (
                        <button
                          key={region.id}
                          type="button"
                          onClick={() => setSelectedRegionId(region.id)}
                          className={`flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 ease-out ${
                            selected ? t.cardSelected : `${t.card} ${isDark ? 'hover:bg-[#232635]' : 'hover:bg-surface-subtle'}`
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`grid size-8 shrink-0 place-items-center rounded-lg font-semi text-xs tabular-nums ${
                                selected ? 'bg-platform-brand text-white' : t.badgeMuted
                              }`}
                            >
                              {region.code}
                            </span>
                            <div>
                              <p className={`font-semi text-sm ${t.textPrimary}`}>{region.title}</p>
                              <p className={`text-xs ${t.textMuted}`}>{region.location}</p>
                            </div>
                          </div>
                          <span className={`text-xs font-medium-face ${t.accentText}`}>
                            {region.status === 'accepted'
                              ? 'Accepted'
                              : region.status === 'dismissed'
                                ? 'Dismissed'
                                : selected
                                  ? 'Selected'
                                  : '›'}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {shapes.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semi ${t.textPrimary}`}>Manual annotations</span>
                      <span className={`tabular-nums ${t.textMuted}`}>{shapes.length} drawn</span>
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {shapes.map((shape) => (
                        <li
                          key={shape.id}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                            shape.id === selectedShapeId ? t.cardSelected : t.cardSubtle
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedShapeId(shape.id)}
                            className={`flex cursor-pointer items-center gap-2 font-medium-face ${t.textPrimary}`}
                          >
                            <span className="size-3 rounded-full" style={{ backgroundColor: shape.color }} />
                            <span>{shape.label}</span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${shape.label}`}
                            onClick={() => {
                              setShapes((prev) => prev.filter((s) => s.id !== shape.id))
                              if (selectedShapeId === shape.id) setSelectedShapeId(null)
                              setStatusMessage(`Deleted ${shape.label}.`)
                            }}
                            className={`min-h-7 cursor-pointer rounded px-2 ${t.dangerText}`}
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className={`rounded-xl border p-3.5 text-xs leading-[1.5] ${t.cardSubtle} ${t.textMuted}`}>
                  Simulated output. No AI analysis was performed on this slide.
                </div>
              </div>

              <div className={`border-t px-5 py-3.5 ${t.panelBorder}`}>
                <p className={`text-xs ${t.textMuted}`}>
                  Selected: Region {selectedRegion?.code} ({selectedRegion?.status})
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    onClick={dismissOrRestoreSelected}
                    className={`min-h-10 cursor-pointer rounded-lg border px-3 font-medium-face text-xs transition-colors duration-150 ease-out ${t.btnOutline}`}
                  >
                    {selectedRegion?.status === 'dismissed' ? 'Restore' : 'Dismiss'}
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    disabled={selectedRegion?.status === 'accepted'}
                    onClick={acceptSelected}
                    className="min-h-10 cursor-pointer rounded-lg bg-platform-brand px-3 font-medium-face text-xs text-white transition-colors duration-150 ease-out hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {selectedRegion?.status === 'accepted' ? 'Accepted' : 'Accept annotation'}
                  </motion.button>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: SLIDE NOTES */}
          {panelTab === 'notes' && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className={`border-b px-5 py-3.5 ${t.panelBorder}`}>
                <div className="flex items-center gap-2">
                  <span className={t.accentText}>
                    <ToolIcon name="note" className="size-5" />
                  </span>
                  <h2 className={`font-semi text-base ${t.textPrimary}`}>Slide Notes</h2>
                </div>
                <p className={`mt-1 text-xs leading-[1.5] ${t.textMuted}`}>
                  Add notes pinned to the slide and share them to another colleague&apos;s email account.
                </p>
              </div>

              <form onSubmit={handleAddNote} className={`border-b px-5 py-3.5 ${t.panelBorder}`}>
                <label className={`grid gap-1.5 text-xs font-medium-face ${t.textSecondary}`}>
                  {pendingPin
                    ? `New note at pin (${Math.round(pendingPin[0])}, ${Math.round(pendingPin[1])})`
                    : 'New slide note (click slide to pin or add directly)'}
                  <textarea
                    ref={noteInputRef}
                    required
                    rows={2}
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    placeholder="Write observation or diagnostic note…"
                    className={`w-full rounded-lg border px-3 py-2 text-base sm:text-sm ${t.input}`}
                  />
                </label>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTool('note')}
                    className={`min-h-9 cursor-pointer rounded-lg border px-3 text-xs font-medium-face ${t.btnOutline}`}
                  >
                    {activeTool === 'note' ? 'Pin mode active' : 'Pick spot on slide'}
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="min-h-9 cursor-pointer rounded-lg bg-platform-brand px-4 text-xs font-medium-face text-white hover:bg-brand-hover"
                  >
                    Add Note
                  </motion.button>
                </div>
              </form>

              <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4">
                {notes.length === 0 ? (
                  <p className={`rounded-xl border p-4 text-center text-xs ${t.cardSubtle} ${t.textMuted}`}>
                    No slide notes yet. Click on the slide or write a note above.
                  </p>
                ) : (
                  notes.map((note) => (
                    <article key={note.id} className={`rounded-xl border p-3.5 ${t.card}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2">
                          <span className="grid size-6 place-items-center rounded-full bg-platform-brand text-[0.6875rem] font-semi text-white">
                            {note.code}
                          </span>
                          <span className={`text-xs tabular-nums ${t.textMuted}`}>{note.createdAt}</span>
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setShareNoteId((cur) => (cur === note.id ? null : note.id))
                              setShareMailto(null)
                            }}
                            className={`inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium-face ${t.accentText}`}
                          >
                            <ToolIcon name="mail" className="size-3.5" />
                            <span>Share</span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete note ${note.code}`}
                            onClick={() => {
                              setNotes((prev) => prev.filter((n) => n.id !== note.id))
                              setStatusMessage(`Deleted note ${note.code}.`)
                            }}
                            className={`min-h-7 cursor-pointer rounded-md px-2 text-xs ${t.dangerText}`}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <p className={`mt-2 text-sm leading-[1.5] ${t.textPrimary}`}>{note.text}</p>

                      {note.sharedWith.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {note.sharedWith.map((recipient) => (
                            <span
                              key={recipient}
                              className={`rounded-full px-2.5 py-0.5 text-[0.6875rem] font-medium-face ${
                                isDark ? 'bg-[#1e2942] text-[#93c5fd]' : 'bg-surface-tint text-brand'
                              }`}
                            >
                              Shared: {recipient}
                            </span>
                          ))}
                        </div>
                      )}

                      {shareNoteId === note.id && (
                        <form onSubmit={(e) => handleShareNote(e, note)} className={`mt-3 border-t pt-3 ${t.panelBorder}`}>
                          <label className={`grid gap-1 text-xs font-medium-face ${t.textSecondary}`}>
                            Share note to email
                            <div className="flex gap-1.5">
                              <input
                                type="email"
                                required
                                value={shareEmail}
                                onChange={(event) => setShareEmail(event.target.value)}
                                placeholder="colleague@hospital.org"
                                className={`min-h-9 min-w-0 flex-1 rounded-lg border px-2.5 text-base sm:text-xs ${t.input}`}
                              />
                              <button
                                type="submit"
                                className="min-h-9 cursor-pointer rounded-lg bg-platform-brand px-3 text-xs font-medium-face text-white hover:bg-brand-hover"
                              >
                                Send
                              </button>
                            </div>
                          </label>
                          {shareMailto && (
                            <a href={shareMailto} className={`mt-2 inline-flex min-h-8 items-center text-xs font-medium-face underline ${t.accentText}`}>
                              Open draft in Email App
                            </a>
                          )}
                        </form>
                      )}
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PROJECT COMMENTS */}
          {panelTab === 'comments' && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className={`border-b px-5 py-3.5 ${t.panelBorder}`}>
                <div className="flex items-center gap-2">
                  <span className={t.accentText}>
                    <ToolIcon name="comment" className="size-5" />
                  </span>
                  <h2 className={`font-semi text-base ${t.textPrimary}`}>Project Comments</h2>
                </div>
                <p className={`mt-1 text-xs leading-[1.5] ${t.textMuted}`}>
                  Discuss findings and collaborate with your pathology team on {slide.name}.
                </p>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4">
                {comments.map((comment) => (
                  <article key={comment.id} className={`rounded-xl border p-3.5 ${comment.resolved ? `${t.cardSubtle} opacity-75` : t.card}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className={`font-semi text-xs ${t.textPrimary}`}>{comment.author}</p>
                        <p className={`text-[0.6875rem] tabular-nums ${t.textMuted}`}>
                          {comment.role} · {comment.timestamp}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setComments((prev) => prev.map((c) => (c.id === comment.id ? { ...c, resolved: !c.resolved } : c)))
                        }
                        className={`min-h-7 cursor-pointer rounded-md px-2 text-xs font-medium-face ${t.accentText}`}
                      >
                        {comment.resolved ? 'Reopen' : 'Resolve'}
                      </button>
                    </div>
                    <p className={`mt-2 text-sm leading-[1.5] ${t.textSecondary} ${comment.resolved ? 'line-through' : ''}`}>
                      {comment.text}
                    </p>
                  </article>
                ))}
              </div>

              <form onSubmit={handleAddComment} className={`border-t px-5 py-3.5 ${t.panelBorder}`}>
                <label className={`grid gap-1.5 text-xs font-medium-face ${t.textSecondary}`}>
                  Add project comment
                  <textarea
                    required
                    rows={2}
                    value={commentDraft}
                    onChange={(event) => setCommentDraft(event.target.value)}
                    placeholder="Write a comment for the project team…"
                    className={`w-full rounded-lg border px-3 py-2 text-base sm:text-sm ${t.input}`}
                  />
                </label>
                <div className="mt-2.5 flex justify-end">
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="min-h-10 cursor-pointer rounded-lg bg-platform-brand px-4 text-xs font-medium-face text-white hover:bg-brand-hover"
                  >
                    Post Comment
                  </motion.button>
                </div>
              </form>
            </div>
          )}

          {/* Persistent Live Status Bar */}
          <div role="status" aria-live="polite" className={`border-t px-5 py-2 text-xs ${t.statusBar}`}>
            {statusMessage}
          </div>
        </aside>
      </div>
    </div>
  )
}
