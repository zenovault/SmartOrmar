import { useState } from 'react'
import { useDrop } from 'react-dnd'
import { DRAG_TYPE } from '../Wardrobe/WardrobeItem'
import { SHOP_DRAG_TYPE } from '../Shop/ShopItem'
import api from '../../api/client'
import useOutfitStore from '../../store/outfitStore'

const ZONES = [
  { id: 'accessories', label: 'Dodaci', top: '2%', left: '32%', width: '36%', height: '16%', accepts: ['accessories'] },
  { id: 'upper', label: 'Gornji deo', top: '18%', left: '18%', width: '64%', height: '26%', accepts: ['tops', 'outerwear'] },
  { id: 'fullbody', label: 'Haljina', top: '18%', left: '18%', width: '64%', height: '56%', accepts: ['dresses'] },
  { id: 'lower', label: 'Donji deo', top: '44%', left: '18%', width: '64%', height: '30%', accepts: ['bottoms'] },
  { id: 'footwear', label: 'Obuća', top: '86%', left: '14%', width: '72%', height: '12%', accepts: ['footwear'] },
]

function DropZone({ zone, placed, onDrop, onRemove }) {
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: [DRAG_TYPE, SHOP_DRAG_TYPE],
    canDrop: (dragItem) => zone.accepts.includes(dragItem.category),
    drop: (dragItem) => onDrop(zone.id, dragItem),
    collect: (m) => ({ isOver: m.isOver(), canDrop: m.canDrop() }),
  }))

  const bg = isOver && canDrop
    ? 'rgba(200,169,110,0.35)'
    : canDrop
    ? 'rgba(200,169,110,0.08)'
    : 'transparent'

  const border = isOver && canDrop ? '2px dashed var(--color-accent)' : '2px dashed transparent'

  return (
    <div
      ref={drop}
      style={{
        position: 'absolute',
        top: zone.top, left: zone.left, width: zone.width, height: zone.height,
        background: bg, border, borderRadius: '8px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 0.15s, border 0.15s',
        zIndex: 2,
      }}
    >
      {placed ? (
        <div style={{ position: 'relative', width: '80%', height: '80%' }}>
          <img
            src={placed.image_path ? `/storage/wardrobe/${placed.image_path.split('/').pop()}` : placed.image_url}
            alt={placed.category}
            style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '6px' }}
          />
          <button
            onClick={() => onRemove(zone.id)}
            style={{ position: 'absolute', top: '-8px', right: '-8px', width: '20px', height: '20px', borderRadius: '50%', background: 'var(--color-danger)', color: '#fff', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', lineHeight: 1, zIndex: 5 }}
          >×</button>
          {placed.source === 'shop' && (
            <span style={{ position: 'absolute', bottom: '-6px', left: '50%', transform: 'translateX(-50%)', background: 'var(--color-accent)', color: '#0f0f0f', fontSize: '9px', padding: '1px 5px', borderRadius: '4px', whiteSpace: 'nowrap' }}>Shop</span>
          )}
        </div>
      ) : (
        !isOver && <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)', textAlign: 'center', pointerEvents: 'none' }}>{zone.label}</span>
      )}
    </div>
  )
}

export default function OutfitCanvas() {
  const [placed, setPlaced] = useState({})
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const { addOutfit } = useOutfitStore()

  function handleDrop(zoneId, dragItem) {
    setPlaced((p) => ({ ...p, [zoneId]: dragItem }))
  }
  function handleRemove(zoneId) {
    setPlaced((p) => { const n = { ...p }; delete n[zoneId]; return n })
  }

  const placedItems = Object.values(placed).filter(Boolean)
  const wardrobeIds = placedItems.filter((i) => i.source === 'wardrobe').map((i) => i.id)

  async function saveOutfit() {
    if (!name.trim()) { alert('Unesite naziv outfita.'); return }
    if (!wardrobeIds.length) { alert('Dodaj bar jednu stavku iz ormara.'); return }
    setSaving(true)
    try {
      const { data } = await api.post('/outfits', { name, item_ids: wardrobeIds })
      addOutfit(data)
      setPlaced({})
      setName('')
      alert(`Outfit "${data.name}" sačuvan!`)
    } catch {
      alert('Greška pri čuvanju outfita.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={s.layout}>
      <div style={s.mannequinWrap}>
        {/* Mannequin SVG */}
        <svg viewBox="0 0 240 500" style={s.svg} aria-hidden="true">
          <g fill="none" stroke="#2e2e2e" strokeWidth="1.5">
            {/* Head */}
            <ellipse cx="120" cy="46" rx="28" ry="34" />
            {/* Neck */}
            <rect x="109" y="78" width="22" height="20" rx="3" />
            {/* Upper body */}
            <path d="M62,98 C62,98 86,90 120,90 C154,90 178,98 178,98 L172,218 C172,218 148,228 120,228 C92,228 68,218 68,218 Z" />
            {/* Left arm */}
            <path d="M62,98 L36,192 L44,196 L70,106" />
            {/* Right arm */}
            <path d="M178,98 L204,192 L196,196 L170,106" />
            {/* Hips */}
            <path d="M68,218 C68,218 90,210 120,210 C150,210 172,218 172,218 L178,316 C178,316 150,328 120,328 C90,328 62,316 62,316 Z" />
            {/* Left leg */}
            <path d="M62,316 L56,448 L88,448 L96,316" />
            {/* Right leg */}
            <path d="M144,316 L152,448 L184,448 L178,316" />
            {/* Left foot */}
            <path d="M56,448 L46,468 L92,468 L88,448 Z" />
            {/* Right foot */}
            <path d="M152,448 L148,468 L190,468 L184,448 Z" />
          </g>
        </svg>

        {/* Drop zones overlay */}
        <div style={s.overlay}>
          {ZONES.map((zone) => (
            <DropZone
              key={zone.id}
              zone={zone}
              placed={placed[zone.id] || null}
              onDrop={handleDrop}
              onRemove={handleRemove}
            />
          ))}
        </div>
      </div>

      <div style={s.sidebar}>
        <h3 style={s.sideTitle}>Tvoj outfit</h3>
        {placedItems.length === 0 ? (
          <p style={s.hint}>Prevuci stavke iz galerije na figuru</p>
        ) : (
          <div style={s.placedList}>
            {placedItems.map((it, i) => (
              <div key={i} style={s.placedRow}>
                <img
                  src={it.image_path ? `/storage/wardrobe/${it.image_path.split('/').pop()}` : it.image_url}
                  style={s.placedThumb} alt="" />
                <span style={s.placedName}>{it.name || it.category}</span>
              </div>
            ))}
          </div>
        )}

        <div style={s.saveArea}>
          <input
            style={s.nameInput}
            type="text"
            placeholder="Naziv outfita..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="btn btn-primary" onClick={saveOutfit} disabled={saving || !placedItems.length} style={{ width: '100%' }}>
            {saving ? 'Čuvanje...' : 'Sačuvaj outfit'}
          </button>
        </div>
      </div>
    </div>
  )
}

const s = {
  layout: { display: 'flex', gap: '32px', alignItems: 'flex-start', flexWrap: 'wrap' },
  mannequinWrap: { position: 'relative', width: '240px', flexShrink: 0, margin: '0 auto' },
  svg: { width: '240px', height: '500px', display: 'block' },
  overlay: { position: 'absolute', inset: 0 },
  sidebar: { flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '16px' },
  sideTitle: { fontSize: '16px', fontWeight: '600' },
  hint: { color: 'var(--color-text-muted)', fontSize: '13px', lineHeight: 1.6 },
  placedList: { display: 'flex', flexDirection: 'column', gap: '8px' },
  placedRow: { display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--color-surface)', borderRadius: 'var(--radius)', padding: '8px' },
  placedThumb: { width: '40px', height: '40px', objectFit: 'contain', borderRadius: '4px', background: '#0a0a0a' },
  placedName: { fontSize: '13px', color: 'var(--color-text)', textTransform: 'capitalize' },
  saveArea: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--color-border)' },
  nameInput: { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', color: 'var(--color-text)', padding: '10px 14px', fontSize: '14px', outline: 'none', width: '100%' },
}
