import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import SlideViewer, { type SlideInfo } from './SlideViewer'

const SLIDE_PREVIEW_SRC = '/assets/pathology-slide.jpg'

type NavSection =
  | 'All Files'
  | 'Favourites'
  | 'Recently Accessed'
  | 'Shared Lab'
  | 'Voice to Text'
  | 'Notebooks'
  | 'Deleted Files'
  | 'Settings'
  | 'Help & FAQ'

type FileKind = 'File Folder' | 'File PNG' | 'File JPG'
type SortKey = 'name' | 'type' | 'sizeBytes'

type LabItem = {
  id: string
  name: string
  fullName: string
  dateModified: string
  type: FileKind
  sizeLabel: string
  sizeBytes: number
  favourite?: boolean
  deleted?: boolean
  shared?: boolean
  recent?: boolean
}

const initialFiles: LabItem[] = [
  {
    id: 'f-1',
    name: 'Research Laboratory Folder',
    fullName: 'Research Laboratory Folder',
    dateModified: '2018/01/21 11:01 AM',
    type: 'File Folder',
    sizeLabel: '—',
    sizeBytes: 0,
    recent: true,
    shared: true,
  },
  {
    id: 'f-2',
    name: 'Research X-Ray Folder',
    fullName: 'Research X-Ray Folder',
    dateModified: '2018/01/21 11:01 AM',
    type: 'File Folder',
    sizeLabel: '203 KB',
    sizeBytes: 203_000,
    favourite: true,
    recent: true,
  },
  {
    id: 'f-3',
    name: 'Research Pathology Folder',
    fullName: 'Research Pathology Folder',
    dateModified: '2018/01/21 11:01 AM',
    type: 'File Folder',
    sizeLabel: '203 KB',
    sizeBytes: 203_000,
    favourite: true,
    shared: true,
  },
  {
    id: 'f-4',
    name: 'hematology_slide_01.png',
    fullName: 'hematology_slide_01.png',
    dateModified: '2018/01/21 11:01 AM',
    type: 'File PNG',
    sizeLabel: '203 KB',
    sizeBytes: 203_000,
    recent: true,
  },
  {
    id: 'f-5',
    name: 'histopathology_sample_02.png',
    fullName: 'histopathology_sample_02.png',
    dateModified: '2018/01/21 11:01 AM',
    type: 'File PNG',
    sizeLabel: '203 KB',
    sizeBytes: 203_000,
  },
  {
    id: 'f-6',
    name: 'malaria_smear_03.png',
    fullName: 'malaria_smear_03.png',
    dateModified: '2018/01/21 11:01 AM',
    type: 'File PNG',
    sizeLabel: '203 KB',
    sizeBytes: 203_000,
  },
  {
    id: 'f-7',
    name: 'laboratory_picture_04.png',
    fullName: 'laboratory_picture_04.png',
    dateModified: '2018/01/21 11:01 AM',
    type: 'File PNG',
    sizeLabel: '203 KB',
    sizeBytes: 203_000,
  },
]

const recentCards = [
  { id: 'r-1', fullName: 'My projects', meta: 'Folder: Main', kind: 'folder' as const },
  { id: 'r-2', fullName: 'My projects — Photos', meta: 'Folder: Photos', kind: 'folder' as const },
  { id: 'r-3', fullName: 'Research_blood_Cancer_Slide_01.png', meta: 'PNG, 2 MB', kind: 'image' as const },
  { id: 'r-4', fullName: 'Research_blood_Cancer_Slide_02.jpg', meta: 'JPG, 2 MB', kind: 'image' as const },
  { id: 'r-5', fullName: 'Research_blood_Cancer_Summary.png', meta: 'PNG, 13 KB', kind: 'doc' as const },
]

const mainMenu: NavSection[] = [
  'All Files',
  'Favourites',
  'Recently Accessed',
  'Shared Lab',
  'Voice to Text',
  'Notebooks',
  'Deleted Files',
]

const prefMenu: NavSection[] = ['Settings', 'Help & FAQ']

const easeOutCurve: [number, number, number, number] = [0.22, 1, 0.36, 1]
const cardSpring = { type: 'spring' as const, duration: 0.3, bounce: 0 }
const indicatorSpring = { type: 'spring' as const, duration: 0.35, bounce: 0 }

const staggerCards: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
}

const cardItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: easeOutCurve } },
}

function SvgIcon({ name, className = 'size-[18px]' }: { name: string; className?: string }) {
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
    case 'brand':
      return (
        <svg {...props} strokeWidth={2}>
          <circle cx="5" cy="17" r="2.2" />
          <circle cx="10.5" cy="9" r="2.2" />
          <circle cx="15.5" cy="15" r="2.2" />
          <circle cx="19.5" cy="6.5" r="2.2" />
          <path d="M6.4 15.2 9.2 10.8M12 10.7l2.1 2.6M16.7 13.1l2-4.6" />
        </svg>
      )
    case 'folder':
      return (
        <svg {...props}>
          <path d="M3 7a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
        </svg>
      )
    case 'star':
      return (
        <svg {...props}>
          <path d="m12 3.5 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17.4 6.6 20.3l1-6.1-4.4-4.3 6.1-.9L12 3.5Z" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      )
    case 'shared':
      return (
        <svg {...props}>
          <path d="M3 7a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
          <path d="M10 13h4m-1.5-2 2 2-2 2" />
        </svg>
      )
    case 'mic':
      return (
        <svg {...props}>
          <rect x="9" y="3.5" width="6" height="10.5" rx="3" />
          <path d="M6 11.5a6 6 0 0 0 12 0M12 17.5v3.5m-3 0h6" />
        </svg>
      )
    case 'notebook':
      return (
        <svg {...props}>
          <rect x="5" y="3.5" width="14" height="17" rx="2" />
          <path d="M9 8h6M9 12h6M9 16h4" />
        </svg>
      )
    case 'trash':
      return (
        <svg {...props}>
          <path d="M4.5 7h15M9.5 4h5M7 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h5a1.5 1.5 0 0 0 1.5-1.5L17 7M10 11v6M14 11v6" />
        </svg>
      )
    case 'settings':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
        </svg>
      )
    case 'help':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6M12 17.2h.01" />
        </svg>
      )
    case 'cloud':
      return (
        <svg {...props}>
          <path d="M7 18h10.5a3.5 3.5 0 0 0 .5-6.96A5.5 5.5 0 0 0 7.2 9.4 4 4 0 0 0 7 18Z" />
        </svg>
      )
    case 'sidebar':
      return (
        <svg {...props}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
          <path d="M9 4.5v15" />
        </svg>
      )
    case 'bell':
      return (
        <svg {...props}>
          <path d="M18 16H6l1.5-2V10a4.5 4.5 0 1 1 9 0v4l1.5 2ZM10 19a2 2 0 0 0 4 0" />
        </svg>
      )
    case 'mail':
      return (
        <svg {...props}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
          <path d="m4.5 7 7.5 5.5L19.5 7" />
        </svg>
      )
    case 'image':
      return (
        <svg {...props}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
          <circle cx="9" cy="9.5" r="1.3" />
          <path d="m20.5 15.5-4.5-4.5-6.5 6.5M12.5 14.5l-2-2-4 4" />
        </svg>
      )
    case 'doc':
      return (
        <svg {...props}>
          <path d="M7 3.5h7l4 4v13a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20.5v-15A1.5 1.5 0 0 1 7.5 3.5Z" />
          <path d="M14 3.5v4h4" />
        </svg>
      )
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>
      )
    case 'grid':
      return (
        <svg {...props}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
        </svg>
      )
    case 'list':
      return (
        <svg {...props}>
          <path d="M8 7h12M8 12h12M8 17h12M4.5 7h.01M4.5 12h.01M4.5 17h.01" />
        </svg>
      )
    case 'info':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      )
    case 'dots':
      return (
        <svg {...props} fill="currentColor" stroke="none">
          <circle cx="6" cy="12" r="1.4" />
          <circle cx="12" cy="12" r="1.4" />
          <circle cx="18" cy="12" r="1.4" />
        </svg>
      )
    case 'chevron':
      return (
        <svg {...props}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      )
    case 'sort':
      return (
        <svg {...props} className={`shrink-0 ${className}`}>
          <path d="m8 9 4-4 4 4M16 15l-4 4-4-4" />
        </svg>
      )
    default:
      return null
  }
}

const menuIcons: Record<NavSection, string> = {
  'All Files': 'folder',
  Favourites: 'star',
  'Recently Accessed': 'clock',
  'Shared Lab': 'shared',
  'Voice to Text': 'mic',
  Notebooks: 'notebook',
  'Deleted Files': 'trash',
  Settings: 'settings',
  'Help & FAQ': 'help',
}

export default function Platform({ onBack }: { onBack: () => void }) {
  const [activeNav, setActiveNav] = useState<NavSection>('All Files')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [files, setFiles] = useState<LabItem[]>(initialFiles)
  const [query, setQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | FileKind>('all')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [sortBy, setSortBy] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [selectedItem, setSelectedItem] = useState<LabItem | null>(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const [newFolderOpen, setNewFolderOpen] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [lastDeleted, setLastDeleted] = useState<LabItem | null>(null)
  const [activeSlide, setActiveSlide] = useState<SlideInfo | null>(null)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const newFolderInputRef = useRef<HTMLInputElement>(null)
  const newFolderTriggerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    document.title = `${activeNav} — MyLab Platform | Neurabot`
  }, [activeNav])

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  // Close menus on outside click
  useEffect(() => {
    if (!openMenuId && !profileOpen) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null
      if (!target?.closest('[data-menu-root]')) {
        setOpenMenuId(null)
        setProfileOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [openMenuId, profileOpen])

  // Escape handling
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (newFolderOpen) closeNewFolder()
      else if (openMenuId) setOpenMenuId(null)
      else if (profileOpen) setProfileOpen(false)
      else if (mobileMenuOpen) setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [newFolderOpen, openMenuId, profileOpen, mobileMenuOpen])

  useEffect(() => {
    if (newFolderOpen) {
      requestAnimationFrame(() => newFolderInputRef.current?.focus())
    }
  }, [newFolderOpen])

  function openNewFolder() {
    newFolderTriggerRef.current = document.activeElement as HTMLElement | null
    setNewFolderOpen(true)
  }

  function closeNewFolder() {
    setNewFolderOpen(false)
    requestAnimationFrame(() => newFolderTriggerRef.current?.focus())
  }

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = files.filter((item) => {
      if (activeNav === 'Deleted Files') {
        if (!item.deleted) return false
      } else {
        if (item.deleted) return false
        if (activeNav === 'Favourites' && !item.favourite) return false
        if (activeNav === 'Recently Accessed' && !item.recent) return false
        if (activeNav === 'Shared Lab' && !item.shared) return false
      }
      if (filterType !== 'all' && item.type !== filterType) return false
      if (q && !item.name.toLowerCase().includes(q) && !item.fullName.toLowerCase().includes(q) && !item.type.toLowerCase().includes(q)) return false
      return true
    })

    return [...list].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1
      if (sortBy === 'sizeBytes') return (a.sizeBytes - b.sizeBytes) * mul
      return a[sortBy].localeCompare(b[sortBy]) * mul
    })
  }, [files, activeNav, filterType, query, sortBy, sortDir])

  const totalUsedMb = useMemo(() => {
    const bytes = files.filter((f) => !f.deleted).reduce((acc, f) => acc + f.sizeBytes, 1_100_000)
    return Number((bytes / 1_000_000).toFixed(1))
  }, [files])

  const storagePercent = Math.min(100, Math.max(4, (totalUsedMb / 5000) * 100))

  function toggleSort(key: SortKey) {
    if (sortBy === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(key)
      setSortDir('asc')
    }
  }

  function handleCreateFolder(event: FormEvent) {
    event.preventDefault()
    const clean = folderName.trim()
    if (!clean) return
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const stamp = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`
    const created: LabItem = {
      id: `f-${Date.now()}`,
      name: clean,
      fullName: clean,
      dateModified: stamp,
      type: 'File Folder',
      sizeLabel: '—',
      sizeBytes: 0,
      recent: true,
    }
    setFiles((prev) => [created, ...prev])
    setFolderName('')
    closeNewFolder()
    setActiveNav('All Files')
    setStatusMessage(`Folder "${clean}" created.`)
  }

  function handleUploadFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files
    if (!picked || picked.length === 0) return
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const stamp = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`
    const added: LabItem[] = Array.from(picked).map((file, idx) => {
      const isJpg = /\.jpe?g$/i.test(file.name)
      const kb = Math.max(1, Math.round(file.size / 1024))
      return {
        id: `u-${Date.now()}-${idx}`,
        name: file.name,
        fullName: file.name,
        dateModified: stamp,
        type: isJpg ? 'File JPG' : 'File PNG',
        sizeLabel: kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
        sizeBytes: file.size || 1024,
        recent: true,
      }
    })
    setFiles((prev) => [...added, ...prev])
    setActiveNav('All Files')
    setStatusMessage(`${added.length} ${added.length === 1 ? 'file' : 'files'} added to MyLab Platform.`)
    event.target.value = ''
  }

  function toggleFavourite(item: LabItem) {
    setFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, favourite: !f.favourite } : f)))
    setStatusMessage(item.favourite ? `"${item.fullName}" removed from Favourites.` : `"${item.fullName}" added to Favourites.`)
    setOpenMenuId(null)
  }

  function moveToTrash(item: LabItem) {
    setFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, deleted: true } : f)))
    setLastDeleted(item)
    setStatusMessage(`"${item.fullName}" moved to Deleted Files.`)
    setOpenMenuId(null)
  }

  function undoDelete() {
    if (!lastDeleted) return
    setFiles((prev) => prev.map((f) => (f.id === lastDeleted.id ? { ...f, deleted: false } : f)))
    setStatusMessage(`"${lastDeleted.fullName}" restored to All Files.`)
    setLastDeleted(null)
  }

  const renderSidebar = (collapsed: boolean) => (
    <div
      data-surface="brand"
      className={`flex h-full flex-col bg-platform-brand py-5 text-white ${collapsed ? 'items-center px-3' : 'px-4'}`}
    >
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2 px-2'}`}>
        <button
          type="button"
          onClick={onBack}
          aria-label={collapsed ? 'MyLab Platform — Back to Home' : undefined}
          title={collapsed ? 'MyLab Platform — Back to Home' : undefined}
          className={`inline-flex min-h-11 cursor-pointer items-center rounded-lg text-left font-semi text-[1.0625rem] tracking-[-0.02em] text-white transition-opacity duration-150 ease-out hover:opacity-90 ${
            collapsed ? 'size-11 justify-center' : 'gap-2.5'
          }`}
        >
          <img
            src="/assets/mylab-logo.png"
            alt=""
            aria-hidden="true"
            className="size-7 shrink-0 object-contain"
          />
          {!collapsed && <span className="whitespace-nowrap">MyLab Platform</span>}
        </button>
        {!collapsed && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="grid size-11 cursor-pointer place-items-center rounded-lg text-xl text-white/90 hover:bg-white/10 lg:hidden"
          >
            ×
          </button>
        )}
      </div>

      <nav
        aria-label="MyLab Platform navigation"
        className={`mt-7 flex-1 overflow-y-auto overscroll-contain ${collapsed ? 'w-full' : ''}`}
      >
        {!collapsed && <p className="px-3 font-medium-face text-xs tracking-[0.02em] text-platform-muted">Main Menu</p>}
        <ul className={`${collapsed ? 'flex flex-col items-center gap-2' : 'mt-2 space-y-1'}`}>
          {mainMenu.map((item) => {
            const active = activeNav === item
            return (
              <li key={item} className={collapsed ? '' : 'w-full'}>
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  aria-label={collapsed ? item : undefined}
                  title={collapsed ? item : undefined}
                  onClick={() => {
                    setActiveNav(item)
                    setMobileMenuOpen(false)
                  }}
                  className={`relative flex cursor-pointer items-center font-medium-face text-sm transition-colors duration-150 ease-out ${
                    collapsed ? 'size-12 justify-center rounded-xl' : 'min-h-11 w-full gap-3 rounded-lg px-3'
                  } ${active ? 'text-platform-brand' : 'text-platform-nav hover:bg-white/10 hover:text-white'}`}
                >
                  {active && (
                    <motion.span
                      layoutId="platform-sidebar-active"
                      transition={indicatorSpring}
                      className={`absolute inset-0 shadow-xs ${collapsed ? 'rounded-xl bg-[#e8efff]' : 'rounded-lg bg-white'}`}
                    />
                  )}
                  <span className={`relative z-10 flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
                    <SvgIcon name={menuIcons[item]} className={collapsed ? 'size-5' : 'size-[18px]'} />
                    {!collapsed && <span className="whitespace-nowrap">{item}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        <div className={`my-5 border-t border-white/25 ${collapsed ? 'mx-2' : ''}`} />

        {!collapsed && <p className="px-3 font-medium-face text-xs tracking-[0.02em] text-platform-muted">Preferences</p>}
        <ul className={`${collapsed ? 'flex flex-col items-center gap-2' : 'mt-2 space-y-1'}`}>
          {prefMenu.map((item) => {
            const active = activeNav === item
            return (
              <li key={item} className={collapsed ? '' : 'w-full'}>
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  aria-label={collapsed ? item : undefined}
                  title={collapsed ? item : undefined}
                  onClick={() => {
                    setActiveNav(item)
                    setMobileMenuOpen(false)
                  }}
                  className={`relative flex cursor-pointer items-center font-medium-face text-sm transition-colors duration-150 ease-out ${
                    collapsed ? 'size-12 justify-center rounded-xl' : 'min-h-11 w-full gap-3 rounded-lg px-3'
                  } ${active ? 'text-platform-brand' : 'text-platform-nav hover:bg-white/10 hover:text-white'}`}
                >
                  {active && (
                    <motion.span
                      layoutId="platform-sidebar-active"
                      transition={indicatorSpring}
                      className={`absolute inset-0 shadow-xs ${collapsed ? 'rounded-xl bg-[#e8efff]' : 'rounded-lg bg-white'}`}
                    />
                  )}
                  <span className={`relative z-10 flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
                    <SvgIcon name={menuIcons[item]} className={collapsed ? 'size-5' : 'size-[18px]'} />
                    {!collapsed && <span className="whitespace-nowrap">{item}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className={`mt-6 pt-3 ${collapsed ? 'flex justify-center' : ''}`}>
        {collapsed ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            aria-label={`Storage: ${totalUsedMb} MB of 5 GB used — Upgrade Storage`}
            title={`Storage: ${totalUsedMb} MB of 5 GB used — Upgrade Storage`}
            onClick={() => setStatusMessage('Upgrade Storage: contact lab@neurabot.ai for institutional capacity plans.')}
            className="grid size-12 cursor-pointer place-items-center rounded-xl text-white transition-colors duration-150 ease-out hover:bg-white/10"
          >
            <SvgIcon name="cloud" className="size-5" />
          </motion.button>
        ) : (
          <>
            <div className="flex items-center gap-2 text-xs text-[#dce6ff] tabular-nums">
              <SvgIcon name="cloud" className="size-4" />
              <span className="whitespace-nowrap">{totalUsedMb} MB of 5 GB used</span>
            </div>
            <div
              className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/25 ring-1 ring-white/40"
              role="progressbar"
              aria-label="Storage usage"
              aria-valuenow={totalUsedMb}
              aria-valuemin={0}
              aria-valuemax={5000}
            >
              <div className="h-full rounded-full bg-white transition-[width] duration-300 ease-out" style={{ width: `${storagePercent}%` }} />
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              onClick={() => setStatusMessage('Upgrade Storage: contact lab@neurabot.ai for institutional capacity plans.')}
              className="mt-3.5 flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-white/60 bg-transparent px-4 font-medium-face text-sm text-white transition-colors duration-150 ease-out hover:bg-white/10"
            >
              Upgrade Storage
            </motion.button>
          </>
        )}
      </div>
    </div>
  )

  if (activeSlide) {
    return <SlideViewer slide={activeSlide} onBack={() => setActiveSlide(null)} />
  }

  return (
    <div lang="en" className="flex h-dvh overflow-hidden bg-white text-text-primary">
      <div inert={newFolderOpen || undefined} className="flex h-full w-full min-w-0 overflow-hidden">
        <a
          href="#platform-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-brand-strong focus:px-4 focus:font-medium-face focus:text-sm focus:text-white"
        >
          Skip to main content
        </a>

        {/* Desktop Sidebar (fixed height, never scrolls with right pane; collapses to 4.5rem icon rail) */}
        <motion.aside
          initial={false}
          animate={{ width: sidebarOpen ? '15rem' : '4.5rem' }}
          transition={indicatorSpring}
          className="hidden h-full shrink-0 overflow-hidden bg-platform-brand lg:block"
        >
          {renderSidebar(!sidebarOpen)}
        </motion.aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              key="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(event) => { if (event.target === event.currentTarget) setMobileMenuOpen(false) }}
              className="fixed inset-0 z-40 bg-[#090d18]/50 lg:hidden"
            >
              <motion.aside
                key="mobile-drawer-panel"
                initial={{ x: '-100%' }}
                animate={{ x: 0, transition: { duration: 0.28, ease: easeOutCurve } }}
                exit={{ x: '-100%', transition: { duration: 0.2, ease: 'easeOut' } }}
                className="h-full w-64 max-w-[82vw] shadow-xl"
              >
                {renderSidebar(false)}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Area (only the right pane scrolls) */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
          {/* Top Bar */}
          <header className="z-20 flex min-h-16 shrink-0 items-center justify-between gap-4 border-b border-border-subtle bg-white px-4 sm:px-7 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 1024) setMobileMenuOpen((v) => !v)
                  else setSidebarOpen((v) => !v)
                }}
                aria-label="Toggle navigation sidebar"
                className="grid size-11 cursor-pointer place-items-center rounded-lg text-text-secondary transition-colors duration-150 ease-out hover:bg-surface-tint hover:text-brand"
              >
                <SvgIcon name="sidebar" className="size-5" />
              </button>
              <span aria-hidden="true" className="h-5 w-px bg-border-subtle" />
              <span className="truncate font-medium-face text-sm text-text-primary">{activeNav}</span>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setStatusMessage('No new notifications.')}
                className="relative grid size-11 cursor-pointer place-items-center rounded-lg text-text-secondary transition-colors duration-150 ease-out hover:bg-surface-tint hover:text-brand"
              >
                <SvgIcon name="bell" className="size-5" />
                <span aria-hidden="true" className="absolute right-2.5 top-2.5 size-2 rounded-full bg-badge-dot ring-2 ring-white" />
              </button>
              <button
                type="button"
                aria-label="Inbox messages"
                onClick={() => setStatusMessage('All laboratory messages are read.')}
                className="relative grid size-11 cursor-pointer place-items-center rounded-lg text-text-secondary transition-colors duration-150 ease-out hover:bg-surface-tint hover:text-brand"
              >
                <SvgIcon name="mail" className="size-5" />
                <span aria-hidden="true" className="absolute right-2.5 top-2.5 size-2 rounded-full bg-badge-dot ring-2 ring-white" />
              </button>

              <div className="relative" data-menu-root>
                <button
                  type="button"
                  aria-expanded={profileOpen}
                  aria-label="User account menu"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-1.5 transition-colors duration-150 ease-out hover:bg-surface-tint"
                >
                  <span className="grid size-9 place-items-center overflow-hidden rounded-full bg-[#e0e8ff] font-semi text-xs text-brand-strong">
                    <img
                      src="/assets/e797b9852cd3b628.png"
                      alt="Neurabot Researcher"
                      className="size-full object-cover object-top"
                    />
                  </span>
                  <SvgIcon name="chevron" className="size-4 text-text-muted" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      key="profile-menu"
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.18, ease: easeOutCurve } }}
                      exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12, ease: 'easeOut' } }}
                      style={{ transformOrigin: 'top right' }}
                      className="absolute right-0 top-full z-30 mt-1.5 w-52 rounded-xl border border-border-subtle bg-white p-1.5 shadow-lg"
                    >
                      <div className="border-b border-border-subtle px-3 py-2">
                        <p className="font-semi text-sm text-text-primary">Lab Researcher</p>
                        <p className="text-xs text-text-muted">lab@neurabot.ai</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false)
                          onBack()
                        }}
                        className="mt-1 flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3 text-left font-medium-face text-sm text-brand transition-colors duration-150 ease-out hover:bg-surface-tint"
                      >
                        Back to Home
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          {/* Main Workspace — independent scroll pane, full fluid width with balanced padding */}
          <main id="platform-main" className="flex-1 overflow-y-auto scroll-pt-4">
            <div className="w-full px-4 pb-24 pt-6 sm:px-7 lg:px-8">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-text-muted">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-8 cursor-pointer items-center hover:text-brand hover:underline"
              >
                Home
              </button>
              <span aria-hidden="true">›</span>
              <span className="font-medium-face text-text-primary">{activeNav}</span>
            </nav>

            {/* Title + Primary Actions */}
            <div className="mt-1 flex flex-wrap items-center justify-between gap-4">
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-semi text-[clamp(1.625rem,3vw,2rem)] leading-[1.2] tracking-[-0.03em] text-text-primary focus:outline-none"
              >
                {activeNav}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  onClick={openNewFolder}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-border-control bg-white px-4 font-medium-face text-sm text-text-primary transition-colors duration-150 ease-out hover:bg-surface-subtle"
                >
                  New Folder
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-platform-brand px-5 font-medium-face text-sm text-white transition-colors duration-150 ease-out hover:bg-brand-hover"
                >
                  Upload
                </motion.button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleUploadFiles}
                  className="sr-only"
                  aria-label="Upload files to MyLab Platform"
                />
              </div>
            </div>

            {/* Persistent polite live region */}
            <div
              role="status"
              aria-live="polite"
              className={statusMessage ? 'mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#dce6ff] bg-surface-tint px-4 py-2.5 text-sm text-text-secondary' : 'sr-only'}
            >
              <span>{statusMessage}</span>
              {statusMessage && (
                <div className="flex items-center gap-3">
                  {lastDeleted && (
                    <button
                      type="button"
                      onClick={undoDelete}
                      className="min-h-8 cursor-pointer font-medium-face text-brand underline"
                    >
                      Undo
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setStatusMessage('')
                      setLastDeleted(null)
                    }}
                    aria-label="Dismiss notification"
                    className="min-h-8 cursor-pointer text-text-muted hover:text-text-primary"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>

            {/* Secondary views */}
            {(activeNav === 'Settings' || activeNav === 'Help & FAQ' || activeNav === 'Voice to Text' || activeNav === 'Notebooks') ? (
              <section className="mt-7 rounded-xl border border-border-subtle bg-surface-subtle p-6 sm:p-8">
                <h2 className="font-semi text-lg text-text-primary">{activeNav}</h2>
                <p className="mt-2 max-w-[60ch] text-sm leading-[1.6] text-text-secondary">
                  {activeNav === 'Settings' && 'Manage account preferences, laboratory sharing permissions, and Neurabot cloud storage integrations.'}
                  {activeNav === 'Help & FAQ' && 'Need assistance with Whole Slide Imaging (WSI), slide uploads, or scanner integration? Contact our team at lab@neurabot.ai or +62 895-1569-1077.'}
                  {activeNav === 'Voice to Text' && 'No laboratory voice transcriptions yet. Start a voice note from a connected workstation to save it here.'}
                  {activeNav === 'Notebooks' && 'No research notebooks created yet. Use New Folder or open All Files to organize your laboratory projects.'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveNav('All Files')}
                  className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-platform-brand px-4 font-medium-face text-sm text-white hover:bg-brand-hover"
                >
                  Open All Files
                </button>
              </section>
            ) : (
              <>
                {/* Recent Files Section */}
                {activeNav === 'All Files' && (
                  <section aria-labelledby="recent-file-heading" className="mt-6">
                    <h2 id="recent-file-heading" className="font-semi text-base text-text-primary">
                      Recent Files
                    </h2>
                    <motion.div
                      variants={staggerCards}
                      initial="hidden"
                      animate="visible"
                      className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5"
                    >
                      {recentCards.map((card) => (
                        <motion.article
                          key={card.id}
                          variants={cardItem}
                          whileHover={{ y: -2 }}
                          transition={cardSpring}
                          className="flex flex-col justify-between rounded-xl border border-border-subtle bg-white p-4 transition-[border-color,box-shadow] duration-150 ease-out hover:border-[#b7c7e8] hover:shadow-[0_6px_16px_rgba(9,13,24,0.06)]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            {card.kind === 'folder' ? (
                              <span className="grid size-10 place-items-center rounded-lg border border-border-subtle bg-surface-subtle text-text-secondary">
                                <SvgIcon name="folder" className="size-5" />
                              </span>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Open ${card.fullName} in slide viewer`}
                                onClick={() => setActiveSlide({ id: card.id, name: card.fullName, imageSrc: SLIDE_PREVIEW_SRC })}
                                className="size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border-subtle bg-white transition-transform duration-150 ease-out hover:scale-105"
                              >
                                <img src={SLIDE_PREVIEW_SRC} alt="" className="size-full object-cover" />
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`Options for ${card.fullName}`}
                              onClick={() => {
                                setSelectedItem({
                                  id: card.id,
                                  name: card.fullName,
                                  fullName: card.fullName,
                                  dateModified: '2018/01/21 11:01 AM',
                                  type: card.kind === 'folder' ? 'File Folder' : 'File PNG',
                                  sizeLabel: card.meta,
                                  sizeBytes: 0,
                                })
                                setInfoOpen(true)
                              }}
                              className="grid size-8 cursor-pointer place-items-center rounded-md text-text-muted transition-colors duration-150 ease-out hover:bg-surface-tint hover:text-brand"
                            >
                              <SvgIcon name="dots" className="size-4" />
                            </button>
                          </div>
                          <div className="mt-4 min-w-0">
                            <button
                              type="button"
                              title={card.fullName}
                              onClick={() => {
                                if (card.kind !== 'folder') {
                                  setActiveSlide({ id: card.id, name: card.fullName, imageSrc: SLIDE_PREVIEW_SRC })
                                  return
                                }
                                setSelectedItem({
                                  id: card.id,
                                  name: card.fullName,
                                  fullName: card.fullName,
                                  dateModified: '2018/01/21 11:01 AM',
                                  type: 'File Folder',
                                  sizeLabel: card.meta,
                                  sizeBytes: 0,
                                })
                                setInfoOpen(true)
                              }}
                              className="block min-h-8 w-full cursor-pointer truncate py-1 text-left font-semi text-sm text-text-primary hover:text-brand"
                            >
                              {card.fullName}
                            </button>
                            <p className="text-xs text-text-muted tabular-nums">{card.meta}</p>
                          </div>
                        </motion.article>
                      ))}
                    </motion.div>
                  </section>
                )}

                {/* All Files Table / Grid Section */}
                <section aria-labelledby="all-file-section-heading" className="mt-8">
                  <h2 id="all-file-section-heading" className="font-semi text-base text-text-primary">
                    {activeNav}
                  </h2>

                  {/* Toolbar */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label htmlFor="platform-search" className="text-sm text-text-secondary">
                        Search:
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="platform-search"
                          type="search"
                          value={query}
                          onChange={(event) => setQuery(event.target.value)}
                          placeholder="Search in platform…"
                          className="min-h-11 w-52 rounded-lg border border-border-control bg-white px-3.5 text-base text-text-primary placeholder:text-text-muted sm:w-64 sm:text-sm"
                        />
                        <button
                          type="button"
                          aria-label="Search files"
                          onClick={() => setStatusMessage(query ? `Showing ${filteredFiles.length} results for "${query}".` : `Showing ${filteredFiles.length} files.`)}
                          className="grid size-11 cursor-pointer place-items-center rounded-lg border border-border-control bg-white text-text-secondary transition-colors duration-150 ease-out hover:bg-surface-subtle hover:text-brand"
                        >
                          <SvgIcon name="search" className="size-[18px]" />
                        </button>
                      </div>
                      <label className="relative inline-flex items-center">
                        <span className="sr-only">Filter by file type</span>
                        <select
                          value={filterType}
                          onChange={(event) => setFilterType(event.target.value as 'all' | FileKind)}
                          className="min-h-11 cursor-pointer appearance-none rounded-lg border border-border-control bg-white pl-3.5 pr-9 text-base text-text-primary sm:text-sm"
                        >
                          <option value="all">Filter by</option>
                          <option value="File Folder">File Folder</option>
                          <option value="File PNG">File PNG</option>
                          <option value="File JPG">File JPG</option>
                        </select>
                        <SvgIcon name="chevron" className="pointer-events-none absolute right-3 size-4 text-text-muted" />
                      </label>
                    </div>

                    <div className="flex items-center gap-2">
                      <div role="group" aria-label="View layout" className="inline-flex rounded-lg border border-border-control bg-white p-0.5">
                        {(['grid', 'list'] as const).map((mode) => {
                          const active = viewMode === mode
                          return (
                            <button
                              key={mode}
                              type="button"
                              aria-pressed={active}
                              aria-label={mode === 'grid' ? 'Grid view' : 'List view'}
                              onClick={() => setViewMode(mode)}
                              className={`relative grid size-10 cursor-pointer place-items-center rounded-md transition-colors duration-150 ease-out ${
                                active ? 'text-text-primary' : 'text-text-muted hover:text-text-primary'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="platform-view-mode"
                                  transition={indicatorSpring}
                                  className="absolute inset-0 rounded-md bg-surface-muted"
                                />
                              )}
                              <span className="relative z-10">
                                <SvgIcon name={mode} className="size-4" />
                              </span>
                            </button>
                          )
                        })}
                      </div>
                      <button
                        type="button"
                        aria-label="Toggle file details panel"
                        aria-expanded={infoOpen}
                        onClick={() => setInfoOpen((v) => !v)}
                        className={`grid size-11 cursor-pointer place-items-center rounded-lg border border-border-control transition-colors duration-150 ease-out ${
                          infoOpen ? 'bg-surface-tint text-brand' : 'bg-white text-text-secondary hover:bg-surface-subtle'
                        }`}
                      >
                        <SvgIcon name="info" className="size-[18px]" />
                      </button>
                    </div>
                  </div>

                  {/* Content + optional Info side panel */}
                  <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      {filteredFiles.length === 0 ? (
                        <div className="rounded-xl border border-border-subtle bg-surface-subtle px-6 py-12 text-center">
                          <p className="font-semi text-base text-text-primary">
                            {query ? `No results for "${query}"` : `No files in ${activeNav} yet`}
                          </p>
                          <p className="mt-1 text-sm text-text-muted">
                            {query ? 'Try a different keyword or clear the active filters.' : 'Upload a file or create a folder to organize your laboratory data.'}
                          </p>
                          <div className="mt-4 flex justify-center gap-3">
                            {(query || filterType !== 'all') ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setQuery('')
                                  setFilterType('all')
                                }}
                                className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-border-control bg-white px-4 font-medium-face text-sm text-text-primary hover:bg-surface-muted"
                              >
                                Clear Filters
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={openNewFolder}
                                className="inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-platform-brand px-4 font-medium-face text-sm text-white hover:bg-brand-hover"
                              >
                                Create Folder
                              </button>
                            )}
                          </div>
                        </div>
                      ) : viewMode === 'list' ? (
                        <div
                          tabIndex={0}
                          role="region"
                          aria-label="MyLab Platform files table"
                          className="overflow-x-auto rounded-xl border border-border-subtle bg-white"
                        >
                          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                            <thead>
                              <tr className="border-b border-border-subtle bg-surface-subtle text-xs font-medium-face text-text-secondary">
                                <th scope="col" aria-sort={sortBy === 'name' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'} className="px-5 py-2">
                                  <button type="button" onClick={() => toggleSort('name')} className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 py-1 hover:text-brand">
                                    Name <SvgIcon name="sort" className="size-3.5 text-text-muted" />
                                  </button>
                                </th>
                                <th scope="col" className="px-4 py-2">Date Modified</th>
                                <th scope="col" aria-sort={sortBy === 'type' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'} className="px-4 py-2">
                                  <button type="button" onClick={() => toggleSort('type')} className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 py-1 hover:text-brand">
                                    File Type <SvgIcon name="sort" className="size-3.5 text-text-muted" />
                                  </button>
                                </th>
                                <th scope="col" aria-sort={sortBy === 'sizeBytes' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'} className="px-4 py-2">
                                  <button type="button" onClick={() => toggleSort('sizeBytes')} className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 py-1 hover:text-brand">
                                    Size <SvgIcon name="sort" className="size-3.5 text-text-muted" />
                                  </button>
                                </th>
                                <th scope="col" className="px-4 py-2 text-right">Manage</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border-subtle">
                              {filteredFiles.map((item, rowIndex) => {
                                const openUpward = rowIndex >= filteredFiles.length - 2 && filteredFiles.length > 2
                                return (
                                  <tr
                                    key={item.id}
                                    className={`transition-colors duration-150 ease-out hover:bg-surface-subtle ${selectedItem?.id === item.id ? 'bg-surface-tint/60' : ''}`}
                                  >
                                    <td className="px-5 py-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (item.type !== 'File Folder') {
                                            setActiveSlide({ id: item.id, name: item.fullName, imageSrc: SLIDE_PREVIEW_SRC })
                                            return
                                          }
                                          setSelectedItem(item)
                                          setInfoOpen(true)
                                        }}
                                        className="inline-flex min-h-9 cursor-pointer items-center gap-3 py-1.5 text-left font-medium-face text-text-primary hover:text-brand"
                                      >
                                        {item.type === 'File Folder' ? (
                                          <SvgIcon name="folder" className="size-[18px] text-text-secondary" />
                                        ) : (
                                          <img
                                            src={SLIDE_PREVIEW_SRC}
                                            alt=""
                                            className="size-8 shrink-0 rounded-md border border-border-subtle bg-white object-cover"
                                          />
                                        )}
                                        <span>{item.name}</span>
                                        {item.favourite && <span className="rounded bg-surface-tint px-1.5 py-0.5 text-[0.6875rem] text-brand">Fav</span>}
                                      </button>
                                    </td>
                                    <td className="px-4 py-2 text-text-muted tabular-nums">{item.dateModified}</td>
                                    <td className="px-4 py-2 text-text-muted">{item.type}</td>
                                    <td className="px-4 py-2 text-text-muted tabular-nums">{item.sizeLabel}</td>
                                    <td className="relative px-4 py-2 text-right" data-menu-root>
                                      <button
                                        type="button"
                                        aria-label={`Manage ${item.fullName}`}
                                        aria-expanded={openMenuId === item.id}
                                        onClick={() => setOpenMenuId((cur) => (cur === item.id ? null : item.id))}
                                        className="inline-grid size-10 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors duration-150 ease-out hover:bg-surface-tint hover:text-brand"
                                      >
                                        <SvgIcon name="dots" className="size-4" />
                                      </button>
                                      <AnimatePresence>
                                        {openMenuId === item.id && (
                                          <motion.div
                                            key={`menu-${item.id}`}
                                            initial={{ opacity: 0, y: openUpward ? 4 : -4, scale: 0.97 }}
                                            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.16, ease: easeOutCurve } }}
                                            exit={{ opacity: 0, y: openUpward ? 4 : -4, scale: 0.98, transition: { duration: 0.12, ease: 'easeOut' } }}
                                            style={{ transformOrigin: openUpward ? 'bottom right' : 'top right' }}
                                            className={`absolute right-4 z-20 w-48 rounded-xl border border-border-subtle bg-white p-1 text-left shadow-lg ${
                                              openUpward ? 'bottom-12' : 'top-12'
                                            }`}
                                          >
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setSelectedItem(item)
                                                setInfoOpen(true)
                                                setOpenMenuId(null)
                                              }}
                                              className="flex min-h-10 w-full cursor-pointer items-center rounded-lg px-3 text-sm text-text-primary hover:bg-surface-tint"
                                            >
                                              View details
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => toggleFavourite(item)}
                                              className="flex min-h-10 w-full cursor-pointer items-center rounded-lg px-3 text-sm text-text-primary hover:bg-surface-tint"
                                            >
                                              {item.favourite ? 'Remove from Favourites' : 'Add to Favourites'}
                                            </button>
                                            {!item.deleted && (
                                              <button
                                                type="button"
                                                onClick={() => moveToTrash(item)}
                                                className="flex min-h-10 w-full cursor-pointer items-center rounded-lg px-3 text-sm text-danger hover:bg-danger-subtle"
                                              >
                                                Move to Trash
                                              </button>
                                            )}
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                          {filteredFiles.map((item) => (
                            <motion.article
                              key={item.id}
                              whileHover={{ y: -2 }}
                              transition={cardSpring}
                              className="rounded-xl border border-border-subtle bg-white p-4 transition-[border-color,box-shadow] duration-150 ease-out hover:border-[#b7c7e8] hover:shadow-[0_6px_16px_rgba(9,13,24,0.06)]"
                            >
                              <div className="flex items-start justify-between gap-2">
                                {item.type === 'File Folder' ? (
                                  <span className="grid size-10 place-items-center rounded-lg border border-border-subtle bg-surface-subtle text-text-secondary">
                                    <SvgIcon name="folder" className="size-5" />
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    aria-label={`Open ${item.fullName} in slide viewer`}
                                    onClick={() => setActiveSlide({ id: item.id, name: item.fullName, imageSrc: SLIDE_PREVIEW_SRC })}
                                    className="size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border-subtle bg-white"
                                  >
                                    <img src={SLIDE_PREVIEW_SRC} alt="" className="size-full object-cover" />
                                  </button>
                                )}
                                <span className="text-xs text-text-muted tabular-nums">{item.sizeLabel}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (item.type !== 'File Folder') {
                                    setActiveSlide({ id: item.id, name: item.fullName, imageSrc: SLIDE_PREVIEW_SRC })
                                    return
                                  }
                                  setSelectedItem(item)
                                  setInfoOpen(true)
                                }}
                                className="mt-3 block min-h-8 w-full cursor-pointer truncate py-1 text-left font-semi text-sm text-text-primary hover:text-brand"
                                title={item.fullName}
                              >
                                {item.fullName}
                              </button>
                              <p className="text-xs text-text-muted tabular-nums">{item.type} · {item.dateModified}</p>
                            </motion.article>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Optional Details Drawer */}
                    <AnimatePresence>
                      {infoOpen && (
                        <motion.aside
                          key="info-drawer"
                          initial={{ opacity: 0, x: 16 }}
                          animate={{ opacity: 1, x: 0, transition: { duration: 0.24, ease: easeOutCurve } }}
                          exit={{ opacity: 0, x: 12, transition: { duration: 0.15, ease: 'easeOut' } }}
                          aria-label="File details"
                          className="w-full shrink-0 rounded-xl border border-border-subtle bg-surface-subtle p-5 lg:w-72"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-semi text-sm text-text-primary">File Details</h3>
                            <button
                              type="button"
                              aria-label="Close file details"
                              onClick={() => setInfoOpen(false)}
                              className="grid size-8 cursor-pointer place-items-center rounded-md text-text-muted hover:bg-white hover:text-text-primary"
                            >
                              ×
                            </button>
                          </div>
                          {selectedItem ? (
                            <dl className="mt-4 space-y-3 text-sm">
                              <div>
                                <dt className="text-xs text-text-muted">Full name</dt>
                                <dd className="mt-0.5 break-words font-medium-face text-text-primary">{selectedItem.fullName}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-text-muted">Type</dt>
                                <dd className="mt-0.5 text-text-secondary">{selectedItem.type}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-text-muted">Size</dt>
                                <dd className="mt-0.5 text-text-secondary tabular-nums">{selectedItem.sizeLabel}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-text-muted">Date modified</dt>
                                <dd className="mt-0.5 text-text-secondary tabular-nums">{selectedItem.dateModified}</dd>
                              </div>
                            </dl>
                          ) : (
                            <p className="mt-3 text-xs leading-[1.6] text-text-muted">
                              Select a folder or file from the list to view its full name and metadata.
                            </p>
                          )}
                        </motion.aside>
                      )}
                    </AnimatePresence>
                  </div>
                </section>
              </>
            )}
            </div>
          </main>
        </div>

        {/* Floating Help button with 3:1 WCAG 1.4.11 border contrast */}
        <motion.button
          type="button"
          aria-label="MyLab Platform help"
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          onClick={() => setActiveNav('Help & FAQ')}
          className="fixed bottom-5 right-5 z-30 grid size-11 cursor-pointer place-items-center rounded-xl border border-border-control bg-white text-text-secondary shadow-md transition-colors duration-150 ease-out hover:bg-surface-tint hover:text-brand"
        >
          <SvgIcon name="help" className="size-5" />
        </motion.button>
      </div>

      {/* New Folder Modal */}
      <AnimatePresence>
        {newFolderOpen && (
          <motion.div
            key="new-folder-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(event) => { if (event.target === event.currentTarget) closeNewFolder() }}
            className="fixed inset-0 z-50 grid place-items-center bg-[#090d18]/50 p-4"
          >
            <motion.form
              key="new-folder-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-folder-title"
              onSubmit={handleCreateFolder}
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.25, ease: easeOutCurve } }}
              exit={{ opacity: 0, scale: 0.98, y: -6, transition: { duration: 0.14, ease: 'easeOut' } }}
              className="max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-border-subtle bg-white p-6 shadow-xl"
            >
              <h2 id="new-folder-title" className="font-semi text-lg text-text-primary">Create New Folder</h2>
              <label className="mt-4 grid gap-1.5 text-sm font-medium-face text-text-secondary">
                Folder name
                <input
                  ref={newFolderInputRef}
                  type="text"
                  required
                  value={folderName}
                  onChange={(event) => setFolderName(event.target.value)}
                  placeholder="e.g. Research Malaria 2026"
                  className="min-h-11 rounded-lg border border-border-control bg-white px-3.5 text-base text-text-primary sm:text-sm"
                />
              </label>
              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeNewFolder}
                  className="min-h-11 cursor-pointer rounded-lg border border-border-control bg-white px-4 font-medium-face text-sm text-text-primary hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="min-h-11 cursor-pointer rounded-lg bg-platform-brand px-5 font-medium-face text-sm text-white hover:bg-brand-hover"
                >
                  Save Folder
                </motion.button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
