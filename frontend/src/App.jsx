import { useState, useEffect } from 'react'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'

import LoginPage from './components/Auth/LoginPage'
import WardrobeGallery from './components/Wardrobe/WardrobeGallery'
import CameraCapture from './components/Camera/CameraCapture'
import ItemConfirmation from './components/Wardrobe/ItemConfirmation'
import OutfitCanvas from './components/OutfitBuilder/OutfitCanvas'
import OutfitHistory from './components/OutfitBuilder/OutfitHistory'
import ShopTab from './components/Shop/ShopTab'
import OutfitSuggester from './components/AI/OutfitSuggester'
import useWardrobeStore from './store/wardrobeStore'

const TABS = ['Ormar', 'Outfit Builder', 'Shop', 'AI Stilist']

// WardrobeTab orchestrates gallery / scan / confirm views
function WardrobeTab() {
  const [view, setView] = useState('gallery') // gallery | scan | confirm
  const [scanItems, setScanItems] = useState([])
  const { addItem, fetchItems } = useWardrobeStore()

  function onScanResult(items) {
    setScanItems(items)
    setView('confirm')
  }

  function onConfirmDone(saved) {
    saved.forEach((item) => addItem(item))
    setView('gallery')
  }

  if (view === 'scan') return <CameraCapture onScanResult={onScanResult} onCancel={() => setView('gallery')} />
  if (view === 'confirm') return <ItemConfirmation items={scanItems} onDone={onConfirmDone} onCancel={() => setView('gallery')} />
  return <WardrobeGallery onAddNew={() => setView('scan')} />
}

// OutfitTab shows canvas + history toggle
function OutfitTab() {
  const [sub, setSub] = useState('builder')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button style={{ ...subBtn, ...(sub === 'builder' ? subActive : {}) }} onClick={() => setSub('builder')}>Kreiraj</button>
        <button style={{ ...subBtn, ...(sub === 'history' ? subActive : {}) }} onClick={() => setSub('history')}>Sačuvani</button>
      </div>
      {sub === 'builder' ? <OutfitCanvas /> : <OutfitHistory />}
    </div>
  )
}

const subBtn = { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', padding: '6px 16px', borderRadius: 'var(--radius)', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }
const subActive = { background: 'var(--color-surface)', color: 'var(--color-text)', borderColor: 'var(--color-accent)' }

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'))
  const [tab, setTab] = useState(0)

  if (!authed) return <LoginPage onLogin={() => setAuthed(true)} />

  return (
    <DndProvider backend={HTML5Backend}>
      <div style={s.shell}>
        <header style={s.header}>
          <span style={s.logo}>SmartOrmar</span>
          <nav style={s.nav}>
            {TABS.map((t, i) => (
              <button
                key={t}
                style={{ ...s.navBtn, ...(tab === i ? s.navBtnActive : {}) }}
                onClick={() => setTab(i)}
              >
                {t}
              </button>
            ))}
          </nav>
          <button style={s.logout} onClick={() => { localStorage.removeItem('token'); setAuthed(false) }}>
            Odjava
          </button>
        </header>

        <main style={s.main}>
          {tab === 0 && <WardrobeTab />}
          {tab === 1 && <OutfitTab />}
          {tab === 2 && <ShopTab />}
          {tab === 3 && <OutfitSuggester />}
        </main>
      </div>
    </DndProvider>
  )
}

const s = {
  shell: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  header: { display: 'flex', alignItems: 'center', gap: '16px', padding: '0 24px', height: '56px', background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)', position: 'sticky', top: 0, zIndex: 100 },
  logo: { fontWeight: '700', fontSize: '16px', color: 'var(--color-accent)', marginRight: '8px', flexShrink: 0 },
  nav: { display: 'flex', gap: '4px', flex: 1, overflowX: 'auto' },
  navBtn: { background: 'none', color: 'var(--color-text-muted)', padding: '6px 14px', borderRadius: 'var(--radius)', fontSize: '14px', fontWeight: '500', whiteSpace: 'nowrap' },
  navBtnActive: { background: 'var(--color-surface-2)', color: 'var(--color-text)' },
  logout: { background: 'none', color: 'var(--color-text-muted)', fontSize: '13px', padding: '6px 10px', borderRadius: 'var(--radius)', flexShrink: 0, cursor: 'pointer' },
  main: { flex: 1, padding: '24px', maxWidth: '1200px', width: '100%', margin: '0 auto' },
}
