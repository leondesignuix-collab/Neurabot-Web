import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'framer-motion'
import Platform from './Platform'

const shell = 'mx-auto w-[calc(100%-2rem)] max-w-[80rem] sm:w-[calc(100%-4rem)] lg:w-[89%]'
const title = 'font-semi text-[clamp(2rem,4vw,3rem)] leading-[1.12] tracking-[-0.038em]'
const pill = 'group inline-flex w-fit min-h-11 cursor-pointer items-center justify-center gap-3 rounded-full bg-brand-strong px-5 py-2 font-medium-face text-sm leading-[1.43] text-white transition-colors duration-150 ease-out hover:bg-brand-hover'
const cardHover = 'transition-[border-color,box-shadow] duration-150 ease-out hover:border-[#b7c7e8] hover:shadow-[0_8px_20px_rgba(9,13,24,0.06)]'
const linkHover = 'transition-colors duration-150 ease-out'
const address = 'Jl. Kebun Raya No. 73, RT/RW: 20/06, Kel. Rejowinangun, Kec. Kotagede, Yogyakarta, Daerah Istimewa Yogyakarta 55171'
const phone = 'tel:+6289515691077'
const email = 'mailto:lab@neurabot.ai'
const heroCopy = 'Miliki platform laboratorium patologi citra digital, radiologi, dan lainnya dengan menciptakan sistem laboratorium virtual yang menghubungkan data, perangkat, peneliti, dan kecerdasan buatan.'

const easeOutCurve: [number, number, number, number] = [0.22, 1, 0.36, 1]
const cardSpring = { type: 'spring' as const, stiffness: 360, damping: 28 }
const viewportOnce = { once: true, amount: 0.12 as const }

const heroContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const heroItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: easeOutCurve },
  },
}

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: easeOutCurve },
  },
}

const staggerGrid = (stagger = 0.08): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: stagger },
  },
})

const gridItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: easeOutCurve },
  },
}

const products = [
  { id: 'neura-scanner', name: 'Neura Scanner', lead: 'Neura Scan', copy: ' adalah perangkat scanner mikroskop lokal dari Neurabot yang dirancang untuk membantu digitalisasi spesimen menjadi format Whole Slide Image (WSI) dengan harga yang terjangkau.', image: '' },
  { id: 'neura-file', name: 'Neura File Management', lead: 'Neurabot File Management', copy: ' menghadirkan platform manajemen file berbasis cloud yang terintegrasi untuk menyederhanakan sistem dan infrastruktur IT Anda.', image: '4a58861d60fd18f1.png' },
  { id: 'neura-ai', name: 'Neura AI', lead: 'Neura AI', copy: ' adalah solusi kecerdasan buatan otonom untuk pengolahan citra berbasis data dan kecerdasan alami yang dirancang untuk menyelesaikan berbagai permasalahan industri.', image: 'a077e236e181c8b7.png' },
]

const benefits = [
  ['Efektivitas Biaya', 'Dengan Neurabot, permasalahan biaya Anda bisa menurun 20%–30% dari segi infrastruktur dan manajemen data Anda.'],
  ['Memberdayakan Data', 'Anda dapat menciptakan data baru dan memberdayakan data yang ada menjadi informasi berharga untuk pengambilan keputusan.'],
  ['Kecerdasan Buatan', 'Solusi kecerdasan buatan membantu mempercepat analisis tanpa menggantikan fungsi fundamental dalam suatu industri.'],
  ['Skalabilitas', 'Solusi kami terukur dan dapat berkembang bersama bisnis Anda, memastikan Anda memperoleh nilai maksimal dari investasi Anda.'],
]

const stories = [
  {
    category: 'Telediagnostik Patologi',
    name: 'Digitalisasi Preparat Mikroskopis untuk Kolaborasi Diagnostik Malaria',
    copy: 'Mengubah preparat mikroskopis menjadi Whole Slide Image (WSI) agar tenaga kesehatan dan peneliti dapat meninjau sampel secara jarak jauh dalam satu platform.',
    points: ['Whole Slide Imaging (WSI)', 'Tinjauan kolaboratif lintas lokasi'],
    base: 'df13c0832f43f775.png',
    image: '54f298fbc3adbd46.png',
    overlay: '5f7d54e1806ba160.png',
  },
  {
    category: 'Manajemen Data Cloud',
    name: 'Sentralisasi Arsip Citra Laboratorium pada Infrastruktur Cloud Terintegrasi',
    copy: 'Menyatukan penyimpanan, pencarian, dan kontrol akses citra resolusi tinggi untuk menyederhanakan alur kerja tim laboratorium dan infrastruktur IT.',
    points: ['Arsip citra terpusat', 'Integrasi alur kerja laboratorium'],
    base: '0a9f389bff8c3f13.png',
    image: '93c362276c2d8575.png',
  },
  {
    category: 'Analisis Citra AI',
    name: 'Otomatisasi Pengolahan Citra Medis dan Riset Berbasis Kecerdasan Buatan',
    copy: 'Mendukung tim riset dan klinis dalam mempercepat identifikasi pola pada citra digital sekaligus menjaga kendali penuh di tangan ahli.',
    points: ['Deteksi pola berbantuan AI', 'Skalabel untuk riset dan industri'],
    base: '97dd284cce3a79c3.png',
    image: 'c83ee452bf39d2aa.png',
  },
]

const institutions = [
  ['df5931cfe3eaa0f7.png', 94.4, 61.6, 'Logo institusi kolaborator Neurabot 1'],
  ['9020bfd46cdd5b9c.svg', 117.6, 51.2, 'Logo institusi kolaborator Neurabot 2'],
  ['e1ac78460fca2164.png', 64, 64, 'Logo institusi kolaborator Neurabot 3'],
  ['b1cecea1748efa83.png', 116.8, 53.6, 'Logo institusi kolaborator Neurabot 4'],
  ['004b3f6827fd0e45.png', 61.6, 60, 'Logo institusi kolaborator Neurabot 5'],
  ['e6d3da963edeca42.png', 71.2, 72, 'Logo institusi kolaborator Neurabot 6'],
] as const

const awards = [
  ['e96fd11cef0979cd.svg', 147, 61.918, '', 'Logo penghargaan Neurabot 1'],
  ['0bc4d8966a5ec884.png', 154, 82, 'absolute -top-[48.78%] h-[187.8%] w-full max-w-none', 'Logo penghargaan Neurabot 2'],
  ['e58fb39fa25e3e5b.png', 151, 75, 'size-full object-cover', 'Logo penghargaan Neurabot 3'],
  ['9939563471cea2ea.png', 89, 89, 'size-full object-cover', 'Logo penghargaan Neurabot 4'],
  ['64f09a585d072293.png', 116, 81.882, 'absolute -left-[41.18%] h-full w-[182.35%] max-w-none', 'Logo penghargaan Neurabot 5'],
] as const

const partners = [
  ['13fea8276e3fcba2.png', 'NVIDIA', 191, 80.842], ['61201e8d69555eb7.png', 'AWS', 135, 83.198],
  ['3f02d0e48b8097b2.png', 'QNAP', 149, 34.446], ['f8a3b7265e8830a5.png', 'Intel', 114, 47.806],
  ['467bc27f3c004f5d.png', 'PHAOS|TECH', 252, 62.392],
] as const

const certifications = [
  ['220e7abee8896144.svg', 'Logo pembinaan dan sertifikasi Neurabot 1'],
  ['e79166002daeffb0.svg', 'Logo pembinaan dan sertifikasi Neurabot 2'],
  ['675ec3a54724c457.png', 'Logo pembinaan dan sertifikasi Neurabot 3'],
  ['6d82614fab0631f4.png', 'Logo pembinaan dan sertifikasi Neurabot 4'],
] as const

const asset = (name: string) => `/assets/${name}`

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 300, damping: 35, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden="true"
      data-testid="scroll-progress"
      style={{ scaleX, transformOrigin: '0%' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-brand"
    />
  )
}

function Art({ name, alt = '', className = '', eager = false }: { name: string; alt?: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  return failed
    ? <span role={alt ? 'img' : undefined} aria-label={alt || undefined} className={`${className} grid place-items-center bg-surface-tint px-2 text-center text-sm leading-tight text-text-secondary`}>{alt || 'Gambar tidak tersedia'}</span>
    : <img src={asset(name)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} className={`block ${className}`} />
}

function Icon({ children, brand = false }: { children: string; brand?: boolean }) {
  return <span aria-hidden="true" className={brand ? 'font-brands' : 'font-solid'}>{children}</span>
}

function Badge({ children, lime = false, bold = false }: { children: ReactNode; lime?: boolean; bold?: boolean }) {
  return <span className={`inline-flex w-fit items-center rounded-md px-[11px] py-1.5 ${bold ? 'font-mono-bold' : 'font-mono-face'} text-[0.6875rem] leading-[1.45] tracking-[0.04em] uppercase text-brand ${lime ? 'bg-brand-lime' : 'border border-[#dce6ff] bg-surface-tint'}`}>{children}</span>
}

function Arrow() {
  return <span aria-hidden="true" className="grid size-[21px] place-items-center rounded-full border border-current text-[0.9375rem] leading-none motion-safe:transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5">→</span>
}

function BenefitArt({ index }: { index: number }) {
  if (index === 0) return <div className="relative h-[71px] w-[47px]" aria-hidden="true">
    {['72f985faba57b951.svg', '4db820863ea4b80e.svg', 'f98641932c8988a4.svg', '89e2af2649aea7b9.svg', '10666db67e3ca0ec.svg', 'f6cb9820644e668d.svg'].map((name) => <Art key={name} name={name} className="absolute left-0 top-0 max-w-none" />)}
  </div>
  if (index === 1) return <div className="relative h-[71px] w-[78px]" aria-hidden="true">
    {['45e0e4eedc431322.svg', 'cf7219243b71e3ae.svg', '5dd414b68b460983.svg'].map((name) => <Art key={name} name={name} className="absolute left-[0.56px] top-[0.12px] max-w-none" />)}
    {([
      ['77ea03010841c1a1.svg', 39.05, 8.62, 25.01, '38.498px', '8.5px'],
      ['5a037de348a55329.svg', 65.8, 8.28, 11.6, '65.242px', '8.156px'],
    ] as const).map(([name, left, top, width, mx, my]) =>
      <div key={name} className="absolute mask-luminance mask-no-repeat" style={{ left, top, width, maskImage: `url(${asset('62cf93424d43e44f.svg')})`, maskSize: '77px 70px', maskPosition: `-${mx} -${my}` }}><Art name={name} className="max-w-none" /></div>)}
  </div>
  if (index === 2) return <div className="h-[71px] w-[69px] mask-luminance mask-no-repeat" style={{ maskImage: `url(${asset('4bc7250e03e07d98.svg')})` }}><Art name="294563209b9fdb4d.svg" /></div>
  return <div className="h-[71px]"><Art name="516fc9c9bc2a6b46.svg" /></div>
}

function ProductArt({ product }: { product: typeof products[number] }) {
  return <div className="relative aspect-[728/372] min-w-0 overflow-hidden rounded-[15px] bg-[#e4eaf5]" role="img" aria-label={product.name}>
    <Art name="a9bb59f799a20c8b.svg" className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2" />
    {product.image
      ? <Art name={product.image} className="absolute left-0 top-0 h-[139.25%] w-full object-cover" />
      : <>
        <div className="absolute left-[21.79%] top-[-33.09%] h-[166.74%] w-[117.51%] overflow-hidden">
          <Art name="0872046c5b888622.png" alt="" className="absolute left-[0.01%] top-[-11.64%] h-[117.91%] w-[113.99%] max-w-none" />
        </div>
        <Art name="204e2d4b47a41146.png" className="absolute left-[-5.63%] top-[-39.25%] h-[178.49%] w-[63.76%] max-w-none object-bottom" />
      </>}
  </div>
}

function Banner({ digital = false }: { digital?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], [-18, 18])

  return (
    <motion.section
      ref={ref}
      id={digital ? 'lab-digital' : 'solusi'}
      data-surface="brand"
      variants={sectionVariants}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className={`${shell} relative isolate flex scroll-mt-6 items-center overflow-hidden rounded-[14px] bg-brand px-6 py-8 text-white sm:px-10 lg:px-14 ${digital ? 'min-h-[331px] border border-[#263755]' : 'min-h-[293px]'}`}
    >
      <motion.div
        aria-hidden="true"
        style={reduceMotion ? undefined : { y: bgY }}
        className={`pointer-events-none absolute right-[7.7%] -z-10 max-lg:opacity-25 ${digital ? 'top-1/2 -translate-y-1/2' : 'top-[34px]'}`}
      >
        <Art name={digital ? '67840c6c24b2fd98.svg' : 'b2b6056cefd7f63f.svg'} className="max-w-none" />
      </motion.div>
      <span className="absolute right-[6%] top-8 hidden font-mono-face text-xs leading-[1.4] tracking-[0.04em] text-[#dce6ff] lg:block">{digital ? '02 / LAB DIGITAL' : '01 / PLATFORM'}</span>
      <div className="min-w-0 max-w-[730px]">
        {!digital && <Badge lime bold>Layanan Kami</Badge>}
        <h2 className={`break-words font-semi text-[clamp(1.625rem,5.5vw,2.875rem)] leading-[1.15] tracking-[-0.038em] ${digital ? 'lg:text-[2.9375rem]' : 'mt-[23px]'}`}>
          {digital ? 'Menghadirkan Laboratorium Digital 4.0 untuk Anda.' : 'Menyederhanakan Sistem Laboratorium dan Infrastruktur IT Anda dengan AI'}
        </h2>
        {digital && <p className="mt-7 max-w-[720px] text-base leading-[1.56] text-[#ccd8ef]">Satu platform untuk menghubungkan orang, sistem, dan data Anda. Saat kamera, sensor, dan alur kerja Anda terhubung, seluruh organisasi Anda beroperasi sebagai satu kesatuan. Hal ini berarti pengambilan keputusan yang lebih cepat dan tepat untuk efisiensi organisasi yang aman, terukur, dan fleksibel.</p>}
      </div>
    </motion.section>
  )
}

function Testimonial() {
  return (
    <motion.section
      id="testimoni"
      aria-label="Testimoni"
      variants={sectionVariants}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className={`${shell} scroll-mt-6 rounded-[14px] border border-border-subtle bg-surface-subtle px-6 py-10 sm:px-12 lg:px-[clamp(48px,10.76vw,155px)] lg:py-16`}
    >
      <div className="flex items-center gap-5 border-b border-border-subtle pb-[22px]">
        <div className="relative size-[54px] shrink-0 overflow-hidden">
          <Art name="d85fba04e8163f52.png" className="absolute inset-0 size-full" />
          <Art name="e797b9852cd3b628.png" alt="Prof. dr. E. Elsa Herdiana Murhandarwati" className="absolute -left-[2.07px] -top-2 h-[86px] w-[65.372px] max-w-none object-cover" />
          <span className="pointer-events-none absolute inset-0 bg-[#1e90fa3d] mix-blend-hue" />
        </div>
        <span className="font-mono-face text-xs leading-[1.4] tracking-[0.04em] text-brand">TESTIMONI</span>
      </div>
      <div>
        <blockquote className="mt-7 text-[clamp(1.3125rem,2.1vw,1.8125rem)] leading-[1.48] tracking-[-0.015em]">
          Identifikasi Plasmodium penyebab malaria dengan pemeriksaan mikroskopis merupakan standar emas.{' '}
          <em className="font-inter">Whole Slide Imaging</em> (WSI) yang dikembangkan Neurabot berpotensi untuk meningkatkan kompetensi tenaga kesehatan dalam mengonfirmasi diagnostik malaria. WSI diharapkan dapat diaplikasikan dalam platform telediagnostik malaria.
        </blockquote>
        <p className="mt-5 font-semi text-base leading-[1.45]">Prof. dr. E. Elsa Herdiana Murhandarwati, M.Kes, Ph.D.</p>
        <p className="mt-1 text-sm leading-[1.55] text-text-muted">Ketua Departemen Parasitologi dan peneliti Pusat Kedokteran Tropis, FKKMK UGM</p>
      </div>
    </motion.section>
  )
}

const steps = ['Kami menjadwalkan panggilan sesuai keinginan Anda', 'Kami menjadwalkan meeting dan konsultasi', 'Kami menyiapkan proposal']
const fields = [
  ['Nama depan', 'first', 'text', 'given-name'], ['Nama belakang', 'last', 'text', 'family-name'],
  ['Perusahaan / Organisasi', 'company', 'text', 'organization'], ['Email perusahaan', 'email', 'email', 'email'],
  ['Nomor telepon / WA', 'phone', 'tel', 'tel'],
]
const inputStyle = 'min-h-11 w-full min-w-0 rounded-[7px] border border-border-control bg-white px-3.5 py-2 font-regular text-base text-text-primary sm:text-sm'

function Consultation({ topic, setTopic }: { topic: string; setTopic: (topic: string) => void }) {
  const [draft, setDraft] = useState('')
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const body = [...fields.map(([label, key]) => `${label}: ${data.get(key)}`), `Layanan: ${data.get('topic')}`, `Pesan: ${data.get('message')}`].join('\n')
    setDraft(`${email}?subject=${encodeURIComponent('Jadwalkan Konsultasi Gratis')}&body=${encodeURIComponent(body)}`)
  }
  return (
    <motion.section
      id="hubungi"
      variants={sectionVariants}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className={`${shell} relative isolate grid scroll-mt-6 overflow-hidden rounded-[0.875rem] bg-surface-section lg:min-h-[48rem] lg:grid-cols-[59.6%_40.4%] lg:before:absolute lg:before:inset-x-0 lg:before:top-0 lg:before:-z-10 lg:before:h-[13.5rem] lg:before:bg-brand-strong`}
    >
      <div className="min-w-0">
        <div data-surface="brand" className="bg-brand-strong px-6 py-8 text-white sm:px-10 lg:min-h-[223px] lg:bg-transparent lg:px-12 lg:pb-5 lg:pt-[47px]">
          <Badge lime>Hubungi Kami</Badge>
          <h2 className="mt-4 max-w-[670px] font-semi text-[clamp(1.875rem,3.4vw,2.8125rem)] leading-[1.155] tracking-[-0.038em]">Bermitra dengan Kami untuk kemajuan yang komprehensif</h2>
        </div>
        <div className="px-6 py-8 sm:px-10 lg:px-12 lg:pb-12 lg:pt-[82px]">
          <p className="max-w-[660px] text-[1.0625rem] leading-[1.6] text-text-secondary">Kami akan dengan senang hati menjawab pertanyaan apa pun yang Anda miliki dan membantu Anda menentukan layanan kami mana yang paling sesuai dengan kebutuhan Anda.</p>
          <a href={phone} className="mt-5 inline-flex min-h-11 items-center font-semi text-[1.125rem] leading-[1.4] text-brand hover:underline">Hubungi Kami : +62 895-1569-1077</a>
          <h3 className="mt-[25px] font-semi text-[1.125rem] leading-[1.4]">Neurabot Lab :</h3>
          <address className="mt-1 max-w-[430px] text-[0.9375rem] not-italic leading-[1.6] text-text-secondary">{address}</address>
          <h3 className="mt-9 border-t border-border-subtle pt-8 font-semi text-[1.125rem] leading-[1.4]">Bagaimana cara kami bekerja?</h3>
          <ol className="mt-6 flex flex-wrap items-start justify-between gap-y-4">
            {steps.map((step, index) => <li key={step} className="flex items-start gap-2">
              <span className="shrink-0 font-mono-face text-[1.3125rem] leading-[1.15] text-brand">{index + 1}</span>
              <span className="max-w-[143px] text-[0.8125rem] leading-[1.54] text-text-secondary">{step}</span>
              {index < 2 && <Art name={index === 0 ? 'e6ab252c5a4c0ef4.svg' : 'b9bbe3084f5b41b9.svg'} className="ml-2 hidden xl:block" />}
            </li>)}
          </ol>
        </div>
      </div>
      <form onSubmit={prepare} onChange={() => setDraft('')} className="mx-4 mb-5 min-w-0 rounded-xl border border-border-subtle bg-white px-5 py-7 shadow-[0_10px_16px_#080f2617] sm:mx-8 sm:px-8 lg:ml-0 lg:mr-[clamp(20px,3.125vw,45px)] lg:mt-11 lg:mb-[37px] lg:px-[clamp(22px,3vw,43px)] lg:py-9">
        <h3 className="font-semi text-[1.375rem] leading-[1.32] tracking-[-0.02em]">Jadwalkan Konsultasi Gratis</h3>
        <div className="mt-8 grid gap-x-5 gap-y-[18px] sm:grid-cols-2">
          {fields.map(([label, name, type, autoComplete], index) => <label key={name} className={`grid min-w-0 gap-1.5 font-medium-face text-sm leading-[1.3] ${index > 1 ? 'sm:col-span-2' : ''}`}>
            {label}<input className={inputStyle} name={name} type={type} autoComplete={autoComplete} required={name !== 'phone'} />
          </label>)}
          <label className="grid gap-1.5 font-medium-face text-sm leading-[1.3] sm:col-span-2">Bagaimana kami dapat membantu Anda?
            <span className="relative">
              <select name="topic" required value={topic} onChange={(event) => setTopic(event.target.value)} className={`${inputStyle} appearance-none pr-10`}>
                <option value="" disabled>Pilih Layanan</option>
                {products.map(({ name }) => <option key={name}>{name}</option>)}
                <option>Konsultasi lainnya</option>
              </select>
              <Art name="16e749a24814cbb7.svg" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 -scale-y-100" />
            </span>
          </label>
          <label className="grid gap-1.5 font-medium-face text-sm leading-[1.3] sm:col-span-2">Pesan
            <textarea name="message" required className={`${inputStyle} min-h-[100px] resize-y placeholder:text-text-muted`} placeholder="Jelaskan kebutuhan laboratorium atau pertanyaan Anda..." />
          </label>
        </div>
        <motion.button type="submit" whileTap={{ scale: 0.96 }} transition={{ duration: 0.15, ease: 'easeOut' }} className={`${pill} mt-5`}>Kirim Permintaan <Arrow /></motion.button>
        <div role="status" aria-live="polite" className={draft ? 'mt-3 rounded-lg bg-surface-tint p-3 text-sm leading-[1.5] text-text-secondary' : 'sr-only'}>
          {draft ? <>Draf email siap. Data belum dikirim atau disimpan. <a href={draft} className="inline-flex min-h-11 items-center font-medium-face text-brand underline">Buka aplikasi email</a></> : ''}
        </div>
      </form>
    </motion.section>
  )
}

type Panel = { title: string; category?: string; body: ReactNode; topic?: string; download?: boolean }

function Details({ panel, close, chooseTopic }: { panel: Panel | null; close: () => void; chooseTopic: (topic: string) => void }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!panel) return
    triggerRef.current = document.activeElement as HTMLElement | null
    const raf = requestAnimationFrame(() => closeButtonRef.current?.focus())
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKeyDown)
      triggerRef.current?.focus()
    }
  }, [panel, close])

  function download() {
    const brochure = ['Neurabot — Platform Laboratorium Digital', heroCopy, ...products.map((p) => `${p.name}\n${p.lead}${p.copy}`), 'Hubungi: lab@neurabot.ai | +62 895-1569-1077'].join('\n\n')
    const href = URL.createObjectURL(new Blob([brochure], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = href
    link.download = 'Neurabot-Panduan-Produk.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(href), 1000)
  }

  return (
    <AnimatePresence>
      {panel && (
        <motion.div
          key="details-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={(event) => { if (event.target === event.currentTarget) close() }}
          className="fixed inset-0 z-50 grid place-items-center bg-[#090d18]/60 p-4"
        >
          <motion.div
            key="details-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="panel-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.3, ease: easeOutCurve } }}
            exit={{ opacity: 0, scale: 0.98, y: -8, transition: { duration: 0.15, ease: 'easeOut' } }}
            className="relative max-h-[90dvh] w-full max-w-[560px] overflow-y-auto overscroll-contain rounded-2xl border border-border-subtle bg-white p-6 text-text-primary shadow-xl sm:p-9"
          >
            <motion.button
              ref={closeButtonRef}
              type="button"
              onClick={close}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              aria-label="Tutup dialog"
              className="absolute right-3 top-3 grid size-11 cursor-pointer place-items-center rounded-lg bg-surface-muted text-2xl text-text-secondary transition-colors duration-150 ease-out hover:bg-surface-tint"
            >
              ×
            </motion.button>
            {panel.category && <Badge>{panel.category}</Badge>}
            <h2 id="panel-title" className="mt-3 pr-9 font-semi text-3xl leading-[1.2] tracking-[-0.02em]">{panel.title}</h2>
            <div className="mt-4 text-base leading-[1.6] text-text-secondary">{panel.body}</div>
            {panel.download ? (
              <motion.button type="button" onClick={download} whileTap={{ scale: 0.96 }} transition={{ duration: 0.15, ease: 'easeOut' }} className={`${pill} mt-6`}>Unduh Panduan <Arrow /></motion.button>
            ) : (
              <motion.a href="#hubungi" onClick={() => { if (panel.topic) chooseTopic(panel.topic); close() }} whileTap={{ scale: 0.96 }} transition={{ duration: 0.15, ease: 'easeOut' }} className={`${pill} mt-6`}>Hubungi Kami <Arrow /></motion.a>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const [view, setView] = useState<'landing' | 'platform'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#/platform' ? 'platform' : 'landing',
  )
  const [menu, setMenu] = useState(false)
  const [solutions, setSolutions] = useState(false)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [topic, setTopic] = useState('')
  const solutionButton = useRef<HTMLButtonElement>(null)
  const navButton = useRef<HTMLButtonElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroFigureY = useTransform(heroScroll, [0, 1], [0, 28])

  useEffect(() => {
    const syncHash = () => {
      setView(window.location.hash === '#/platform' ? 'platform' : 'landing')
    }
    window.addEventListener('hashchange', syncHash)
    return () => window.removeEventListener('hashchange', syncHash)
  }, [])

  useEffect(() => {
    if (view === 'landing') {
      document.title = 'Neurabot — Platform Laboratorium Digital'
    }
  }, [view])

  const openPlatform = () => {
    closeMenus()
    setPanel(null)
    window.history.pushState(null, '', '#/platform')
    setView('platform')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const backToLanding = () => {
    window.history.pushState(null, '', window.location.pathname + window.location.search)
    setView('landing')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const closeMenus = () => { setMenu(false); setSolutions(false) }
  const openDownload = () => {
    closeMenus()
    setPanel({
      title: 'Unduh Panduan',
      category: 'Panduan Produk',
      body: <>
        <p>Unduh ringkasan platform laboratorium digital dan produk Neurabot.</p>
        {import.meta.env.VITE_PORTABLE_EXPORT !== 'true' && <a href={`${import.meta.env.BASE_URL}neurabot-homepage.zip`} download className="mt-3 inline-flex min-h-11 items-center font-medium-face text-brand underline">Unduh kode sumber situs (ZIP)</a>}
      </>,
      download: true,
    })
  }
  const openInfo = (label: string) => setPanel({ title: label, body: 'Untuk informasi lebih lanjut, hubungi tim Neurabot di lab@neurabot.ai atau melalui formulir konsultasi.' })
  const footerProducts = [['Neura Scan', '#neura-scanner'], ['Neura Viewer', '#neura-file'], ['Neura AI', '#neura-ai']]
  const footerCompany = [['Tentang Kami', '#solusi'], ['Kasus Penggunaan', '#kasus'], ['Karir', ''], ['Syarat & Ketentuan', '']]
  const footerBlog = [['Blog', '#kasus'], ['Studi Kasus', '#kasus'], ['Acara', ''], ['FAQ', '']]

  if (view === 'platform') {
    return (
      <MotionConfig reducedMotion="user">
        <Platform onBack={backToLanding} />
      </MotionConfig>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-brand-strong focus:px-4 focus:font-medium-face focus:text-sm focus:text-white">Lewati ke konten utama</a>
      <header id="beranda" className={`${shell} relative z-20 mb-8 mt-4 flex min-h-[4.25rem] flex-wrap items-center justify-between gap-x-4 rounded-[1.25rem] bg-white px-4 lg:mb-11 lg:px-[1.125rem]`} onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        if (solutions) { setSolutions(false); solutionButton.current?.focus() }
        else if (menu) { closeMenus(); navButton.current?.focus() }
      }}>
        <div className="flex min-w-0 items-center gap-4 lg:gap-[19px]">
          <a href="#beranda" aria-label="Neurabot — Beranda" className="inline-flex min-h-11 items-center"><Art name="4e4220a0a4a95814.svg" alt="Neurabot" eager /></a>
          <div className="hidden items-center gap-[9px] min-[420px]:flex"><span className="w-[51px] text-[0.625rem] leading-[1.3] text-text-muted">Dibina oleh</span><Art name="db7c58b982a86b9b.svg" alt="Kementerian Kesehatan Republik Indonesia" eager /></div>
        </div>
        <button ref={navButton} type="button" aria-expanded={menu} aria-controls="main-nav" onClick={() => { if (menu) closeMenus(); else setMenu(true) }} className={`min-h-11 cursor-pointer rounded-lg px-3 font-medium-face text-sm text-brand ${linkHover} hover:bg-surface-tint xl:hidden`}>{menu ? 'Tutup' : 'Menu'} <span aria-hidden="true">{menu ? '×' : '☰'}</span></button>
        <nav id="main-nav" aria-label="Navigasi utama" className={`${menu ? 'flex' : 'hidden'} w-full flex-col gap-1 pb-4 font-medium-face text-sm text-text-secondary xl:flex xl:w-auto xl:flex-row xl:items-center xl:gap-[clamp(10px,2vw,29px)] xl:pb-0`}>
          <div className="relative">
            <button ref={solutionButton} type="button" aria-expanded={solutions} aria-controls="solution-nav" onClick={() => setSolutions(!solutions)} className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-2 ${linkHover} hover:bg-surface-tint`}>
              Solusi
              <motion.span animate={{ rotate: solutions ? 180 : 0 }} transition={{ duration: 0.15, ease: 'easeOut' }} className="inline-block text-xs text-text-muted">
                <Icon>{'\uf0d7'}</Icon>
              </motion.span>
            </button>
            <AnimatePresence>
              {solutions && (
                <motion.div
                  key="solution-nav"
                  id="solution-nav"
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: easeOutCurve } }}
                  exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.15, ease: 'easeOut' } }}
                  style={{ transformOrigin: 'top left' }}
                  className="min-w-[222px] rounded-xl border border-border-subtle bg-white p-1 shadow-sm xl:absolute xl:left-0 xl:top-full"
                >
                  {[['Platform Laboratorium', '#solusi'], ...products.map((p) => [p.name, `#${p.id}`])].map(([label, href]) => <a key={href} href={href} onClick={closeMenus} className={`flex min-h-11 items-center rounded-lg px-3 ${linkHover} hover:bg-surface-tint`}>{label}</a>)}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {[['Perusahaan', '#solusi'], ['Produk', '#produk'], ['Blog', '#kasus']].map(([label, href]) => <a key={href} href={href} onClick={closeMenus} className={`inline-flex min-h-11 items-center rounded-md px-2 ${linkHover} hover:bg-surface-tint`}>{label}</a>)}
          <button type="button" onClick={openDownload} className={`min-h-11 cursor-pointer self-start rounded-md px-2 text-left ${linkHover} hover:bg-surface-tint`}>Unduh</button>
          <a href="#hubungi" onClick={closeMenus} className="inline-flex min-h-11 items-center px-2 text-brand xl:hidden">Hubungi Kami</a>
        </nav>
        <div className="hidden items-center gap-5 xl:flex">
          <a href={phone} className="flex min-h-11 flex-col justify-center font-medium-face hover:underline"><span className="text-[0.6875rem] leading-[1.36] text-text-secondary">Dukungan Konsumen <span className="text-[0.5625rem]"><Icon>{'\uf061'}</Icon></span></span><span className="text-sm leading-[1.43]">+62 895-1569-1077</span></a>
          <motion.a href="#hubungi" whileTap={{ scale: 0.96 }} transition={{ duration: 0.15, ease: 'easeOut' }} className="inline-flex min-h-11 items-center rounded-lg bg-brand-strong px-3.5 font-medium-face text-sm text-white transition-colors duration-150 ease-out hover:bg-brand-hover">Hubungi Kami</motion.a>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <section ref={heroRef} aria-labelledby="hero-title" className={`${shell} grid items-start gap-8 lg:min-h-[30rem] lg:grid-cols-2 lg:gap-4`}>
          <motion.div variants={heroContainer} initial="hidden" animate="visible" className="min-w-0 lg:pt-5">
            <motion.div variants={heroItem}>
              <span className="inline-flex min-h-8 items-center rounded-md border border-[#dce6ff] bg-surface-tint px-3.5 font-mono-face text-xs leading-[1.5] tracking-[0.04em] text-brand">PLATFORM LABORATORIUM DIGITAL</span>
              <h1 id="hero-title" className="mt-5 font-semi text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.04] tracking-[-0.038em]">Membangun<br />Laboratorium<br /><span className="text-brand">Masa Depan</span></h1>
            </motion.div>
            <motion.p variants={heroItem} className="mt-4 max-w-[31rem] text-[1.125rem] leading-[1.58] text-text-secondary">{heroCopy}</motion.p>
            <motion.div variants={heroItem} className="mt-7 flex flex-wrap items-center gap-x-[23px] gap-y-3">
              <motion.button type="button" whileTap={{ scale: 0.96 }} transition={{ duration: 0.15, ease: 'easeOut' }} className={`${pill} min-w-[143px]`} onClick={openDownload}>Unduh Panduan <Arrow /></motion.button>
              <motion.button type="button" whileTap={{ scale: 0.96 }} transition={{ duration: 0.15, ease: 'easeOut' }} className="group inline-flex min-h-11 min-w-[160px] cursor-pointer items-center justify-center gap-2 rounded-full border border-brand-strong px-4 font-medium-face text-sm text-brand transition-colors duration-150 ease-out hover:bg-surface-tint" onClick={openPlatform}>Masuk Platform <span aria-hidden="true" className="text-[0.9375rem] motion-safe:transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5">→</span></motion.button>
            </motion.div>
          </motion.div>
          <motion.figure
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2, ease: easeOutCurve }}
            style={reduceMotion ? undefined : { y: heroFigureY }}
            className="min-w-0 overflow-hidden rounded-[14px] border border-border-subtle bg-surface-subtle"
          >
            <div className="flex h-10 items-center justify-between border-b border-border-subtle px-4 font-mono-face text-xs leading-[1.5] tracking-[0.04em] text-text-muted">
              <span aria-hidden="true" className="flex gap-[7px]">{[0, 1, 2].map((i) => <span key={i} className={`size-1.5 rounded-full ${i === 0 ? 'bg-brand' : 'bg-[#bdcadc]'}`} />)}</span><span>CITRA DIGITAL</span>
            </div>
            <div className="aspect-[632/434] bg-[linear-gradient(#edf1f7_1px,transparent_1px),linear-gradient(90deg,#edf1f7_1px,transparent_1px)] bg-[size:32px_32px]"><Art name="7fdc6eed99ff1517.png" alt="Peneliti meninjau citra digital di laboratorium" className="size-full object-cover" eager /></div>
            <figcaption className="flex h-10 items-center justify-between border-t border-border-subtle px-4 font-mono-face text-xs leading-[1.5] tracking-[0.04em] text-text-muted">NEURABOT <span className="text-brand">LAB. 01</span></figcaption>
          </motion.figure>
        </section>
        <motion.section
          aria-label="Institusi dan kolaborator"
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className={`${shell} my-11 flex min-h-[114px] flex-col items-center gap-5 rounded-xl border border-border-subtle bg-white p-5 lg:flex-row lg:gap-[38px]`}
        >
          <p className="shrink-0 font-mono-face text-xs leading-[1.4] tracking-[0.04em] text-text-muted">INSTITUSI &amp; KOLABORATOR</p>
          <div className="flex w-full flex-wrap items-center justify-around gap-x-4 gap-y-3">
            {institutions.map(([name, width, height, alt]) => <div key={name} className="grid shrink-0 place-items-center" style={{ width, height }}><Art name={name} alt={alt} className={name.endsWith('.png') ? 'size-full object-cover' : ''} /></div>)}
          </div>
        </motion.section>
        <Banner />
        <motion.section
          aria-label="Keunggulan Neurabot"
          variants={staggerGrid(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className={`${shell} my-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}
        >
          {benefits.map(([heading, body], index) => (
            <motion.article
              key={heading}
              variants={gridItem}
              whileHover={{ y: -3 }}
              transition={cardSpring}
              className={`relative min-h-[246px] rounded-xl border border-border-subtle bg-white p-[22px] ${cardHover}`}
            >
              <BenefitArt index={index} />
              <span className="absolute right-7 top-[22px] font-mono-face text-xs leading-[1.4] tracking-[0.04em] text-brand">0{index + 1}</span>
              <h3 className="mt-2 font-semi text-[1.3125rem] leading-[1.33] tracking-[-0.02em]">{heading}</h3>
              <p className="mt-[13px] text-sm leading-[1.57] text-text-muted">{body}</p>
            </motion.article>
          ))}
        </motion.section>
        <section id="produk" className="scroll-mt-0 bg-white py-[52px]">
          <div className={shell}>
            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={viewportOnce}>
              <Badge>PRODUK</Badge>
              <h2 className={`${title} mt-3 lg:text-[3.375rem] lg:leading-[1.1]`}>Produk Kami</h2>
            </motion.div>
            <div className="mt-[29px] grid gap-[23px]">
              {products.map((product) => (
                <motion.article
                  id={product.id}
                  key={product.id}
                  variants={sectionVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewportOnce}
                  className="grid scroll-mt-6 gap-4 md:grid-cols-[728fr_536fr]"
                >
                  <div><ProductArt product={product} /></div>
                  <div className="flex min-w-0 flex-col items-start justify-center rounded-[15px] bg-surface-muted p-6 lg:px-[clamp(28px,3.05vw,44px)]">
                    <h3 className="font-semi text-[clamp(1.625rem,3vw,2.3125rem)] leading-[1.162] tracking-[-0.037em]">{product.name}</h3>
                    <p className="mt-[13px] text-[1.0625rem] leading-[1.6] text-text-secondary"><strong className="font-bold-face">{product.lead}</strong>{product.copy}</p>
                    <motion.button type="button" whileTap={{ scale: 0.96 }} transition={{ duration: 0.15, ease: 'easeOut' }} className={`${pill} mt-5`} onClick={() => setPanel({ title: product.name, body: <p><strong className="font-bold-face">{product.lead}</strong>{product.copy}</p>, category: 'Produk', topic: product.name })}>Pelajari {product.name} <Arrow /></motion.button>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
        <div className="mt-[30px]"><Banner digital /></div>
        <section id="kasus" className={`${shell} my-11 scroll-mt-6`}>
          <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={viewportOnce}>
            <Badge>Berita Neurabot</Badge>
            <h2 className={`${title} mt-3`}>Kasus Penggunaan</h2>
          </motion.div>
          <motion.div
            variants={staggerGrid(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="mt-6 grid gap-5 md:grid-cols-3 xl:gap-8"
          >
            {stories.map((story, index) => (
              <motion.article
                key={story.name}
                variants={gridItem}
                whileHover={{ y: -3 }}
                transition={cardSpring}
                className={`flex min-w-0 flex-col rounded-xl border border-border-subtle bg-white p-[1.125rem] lg:min-h-[34rem] ${cardHover}`}
              >
                <div className="relative aspect-[367/201] overflow-hidden rounded-lg bg-surface-tint">
                  <div className={`absolute inset-0 ${index < 2 ? 'mask-no-repeat mask-size-[100%_100%]' : ''}`} style={index < 2 ? { maskImage: `url(${asset('1738a25823b12413.svg')})` } : undefined}>
                    <Art name={story.base} className="absolute -top-[16.8%] left-0 h-[133.3%] w-full" />
                    <Art name={story.image} className="absolute -left-[4%] -top-[16.8%] h-[133.3%] w-[109%] max-w-none object-cover" />
                  </div>
                  {story.overlay && <Art name={story.overlay} className="absolute inset-0 size-full rounded-lg object-cover" />}
                </div>
                <div className="flex flex-1 flex-col px-1 pt-7">
                  <span className="font-mono-face text-[0.6875rem] leading-[1.45] tracking-[0.04em] text-brand uppercase">{story.category}</span>
                  <h3 className="mt-1 font-semi text-[1.375rem] leading-[1.27] tracking-[-0.02em] lg:min-h-[84px]">{story.name}</h3>
                  <p className="mt-5 text-[0.9375rem] leading-[1.55] text-text-muted">{story.copy}</p>
                  <ul className="mt-auto list-disc space-y-1 pl-4 pt-5 font-medium-face text-sm leading-[1.55] text-text-secondary">
                    {story.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                  <button type="button" aria-label={`Baca selengkapnya: ${story.name}`} onClick={() => setPanel({ title: story.name, category: story.category, body: <><p>{story.copy}</p><ul className="mt-3 list-disc pl-5">{story.points.map((point) => <li key={point}>{point}</li>)}</ul></> })} className="group mt-5 flex min-h-11 w-full cursor-pointer items-center border-t border-border-subtle text-left font-medium-face text-sm text-brand hover:underline">Baca selengkapnya <span aria-hidden="true" className="ml-2 motion-safe:transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5">→</span></button>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </section>
        <Testimonial />
        <motion.section
          aria-label="Penghargaan dan pengakuan"
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className={`${shell} my-[30px] flex min-h-[131px] flex-col items-center gap-4 rounded-xl border border-border-subtle bg-white p-5 lg:flex-row lg:gap-8`}
        >
          <p className="shrink-0 font-mono-face text-[0.6875rem] leading-[1.55] tracking-[0.04em] text-text-muted">PENGHARGAAN DAN PENGAKUAN</p>
          <div className="flex w-full flex-wrap items-center justify-around gap-x-4 gap-y-2">
            {awards.map(([name, width, height, className, alt]) => <div key={name} className="relative grid shrink-0 place-items-center overflow-hidden" style={{ width, height }}><Art name={name} alt={alt} className={className} /></div>)}
          </div>
        </motion.section>
        <Consultation topic={topic} setTopic={setTopic} />
        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className={`${shell} grid min-h-[392px] items-center gap-8 py-12 lg:grid-cols-[464fr_732fr] lg:gap-[66px]`}
        >
          <div><Badge>Rekan Teknologi</Badge><h2 className={`${title} mt-4`}>Diakui oleh Rekan Teknologi</h2><p className="mt-4 text-[1.0625rem] leading-[1.6] text-text-muted">Neurabot berkolaborasi dengan mitra perangkat keras, komputasi awan, dan kecerdasan buatan global untuk menghadirkan infrastruktur laboratorium digital yang andal dan terukur.</p></div>
          <motion.div variants={staggerGrid(0.06)} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {partners.map(([name, alt, width, height], index) => (
              <motion.div
                key={alt}
                variants={gridItem}
                whileHover={{ y: -2 }}
                transition={cardSpring}
                className={`grid h-28 min-w-0 place-items-center overflow-hidden rounded-[10px] border border-border-subtle bg-white ${cardHover} ${index === 4 ? 'col-span-2' : ''}`}
              >
                <div className="max-w-[90%]" style={{ width, aspectRatio: width / height }}><Art name={name} alt={alt} className={`size-full object-cover ${index === 4 ? 'mix-blend-multiply' : ''}`} /></div>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>
      </main>
      <footer>
        <div data-surface="brand" className="bg-brand text-white">
          <div className={`${shell} grid gap-8 py-12 lg:min-h-[42rem] lg:grid-cols-2 lg:items-start lg:gap-0 lg:py-14`}>
            <div>
              <h2 className="font-semi text-[1.3125rem] leading-[1.33] tracking-[-0.02em]">Produk Kami</h2>
              <div className="mt-2 grid justify-items-start">{footerProducts.map(([label, href]) => <a key={label} href={href} className="flex min-h-11 items-center text-sm leading-[1.5] text-[#ccd8ef] hover:underline">{label}</a>)}</div>
              <h2 className="mt-8 font-semi text-[1.3125rem] leading-[1.33] tracking-[-0.02em]">Perusahaan</h2>
              <div className="mt-2 grid grid-cols-2">
                {[footerCompany, footerBlog].map((links, index) => <div key={index} className="grid content-start justify-items-start">{links.map(([label, href]) => href
                  ? <a key={label} href={href} className="flex min-h-11 items-center text-sm leading-[1.5] text-[#ccd8ef] hover:underline">{label}</a>
                  : <button key={label} type="button" onClick={() => openInfo(label)} className="min-h-11 cursor-pointer text-left text-sm leading-[1.5] text-[#ccd8ef] hover:underline">{label}</button>)}</div>)}
              </div>
              <div className="mt-12 flex flex-wrap items-center gap-3">
                {certifications.map(([name, alt]) => <div key={name} className="grid h-[67px] w-[clamp(75px,9.03vw,130px)] place-items-center overflow-hidden"><Art name={name} alt={alt} className={name.endsWith('.png') ? 'size-[54px] object-cover' : 'max-w-none max-sm:max-w-full'} /></div>)}
              </div>
            </div>
            <div className="relative isolate grid min-h-[260px] place-items-center overflow-hidden lg:min-h-[648px]">
              <Art name="d3f95d1e804e6076.svg" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 max-w-none -translate-x-1/2 -translate-y-1/2 opacity-55" />
              <div className="grid h-[192px] w-[230px] place-content-center justify-items-center gap-9 rounded-xl bg-brand">
                <Art name="d82ef2e42e91e0eb.svg" alt="Neurabot" />
                <motion.a href="#hubungi" whileTap={{ scale: 0.96 }} transition={{ duration: 0.15, ease: 'easeOut' }} className="grid min-h-11 place-items-center rounded-lg bg-white px-5 font-medium-face text-sm text-text-primary transition-colors duration-150 ease-out hover:bg-surface-tint">Jadwalkan Konsultasi</motion.a>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white">
          <div className={`${shell} flex min-h-[98px] flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-text-secondary`}>
            <a href="#beranda" className="flex min-h-11 items-center" aria-label="Neurabot — Beranda"><Art name="022d178d9fe7911e.svg" alt="Neurabot" /></a>
            <address className="max-w-[244px] text-[0.8125rem] not-italic leading-[1.46]">{address}</address>
            <div className="flex flex-wrap gap-x-4 font-medium-face text-[0.8125rem] leading-[1.46] lg:grid lg:gap-0">
              <a href={phone} className="flex min-h-11 items-center hover:underline lg:min-h-6">T: 0895-1569-1077</a><a href={email} className="flex min-h-11 items-center hover:underline lg:min-h-6">E: lab@neurabot.ai</a>
            </div>
            <div className="flex items-center gap-4">
              {[['LinkedIn', 'https://www.linkedin.com/company/neurabot/', '\uf08c'], ['Instagram', 'https://www.instagram.com/neurabot.ai/', ''], ['YouTube', 'https://www.youtube.com/@neurabot', '\uf167']].map(([label, href, glyph]) => <a key={label} href={href} target="_blank" rel="noreferrer" className="grid min-h-11 min-w-11 justify-items-center gap-1 font-medium-face text-xs leading-[1.5] hover:underline">
                {glyph ? <span className="text-[1.5rem] leading-none text-[#242627]"><Icon brand>{glyph}</Icon></span> : <Art name="6bd5233dd3110bb3.svg" />}{label}
              </a>)}
            </div>
          </div>
        </div>
        <div className="border-t border-border-subtle">
          <div className={`${shell} flex flex-wrap items-center justify-between gap-x-5 text-xs leading-[1.5] text-text-muted`}><p>© 2024 <a href="#beranda" className="inline-flex min-h-11 items-center hover:underline">neurabot.ai</a></p><div className="flex flex-wrap gap-x-6">{['Syarat & Ketentuan', 'Kebijakan Privasi'].map((label) => <button key={label} type="button" onClick={() => openInfo(label)} className="min-h-11 cursor-pointer hover:underline">{label}</button>)}</div></div>
        </div>
      </footer>
      <Details panel={panel} close={() => setPanel(null)} chooseTopic={setTopic} />
    </MotionConfig>
  )
}
