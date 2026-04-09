import { useEffect, useState } from 'react'
import useWardrobeStore from '../../store/wardrobeStore'
import WardrobeItem from './WardrobeItem'
import api from '../../api/client'

const CATEGORIES = ['sve', 'tops', 'bottoms', 'dresses', 'outerwear', 'footwear', 'accessories']
const CAT_LABELS = {
  sve: 'Sve', tops: 'Gornji deo', bottoms: 'Donji deo', dresses: 'Haljine',
  outerwear: 'Jakne', footwear: 'Obuća', accessories: 'Dodaci',
}

export default function WardrobeGallery({ onAddNew }) {
  const { items, loading, fetchItems, removeItem } = useWardrobeStore()
  const [filter, setFilter] = useState('sve')

  useEffect(() => { fetchItems() }, [])

  async function handleDelete(id) {
    if (!confirm('Ukloniti stavku iz ormara?')) return
    await api.delete(`/wardrobe/items/${id}`)
    removeItem(id)
  }

  const visible = filter === 'sve' ? items : items.filter((i) => i.category === filter)

  return (
    <div style={s.wrap}>
      <div style={s.toolbar}>
        <div style={s.filters}>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              style={{ ...s.chip, ...(filter === c ? s.chipActive : {}) }}
              onClick={() => setFilter(c)}
            >
              {CAT_LABELS[c]}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={onAddNew}>+ Dodaj</button>
      </div>

      {loading && <p style={s.empty}>Učitavanje...</p>}
      {!loading && visible.length === 0 && (
        <div style={s.emptyState}>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '16px' }}>
            Ormar je prazan. Skeniraj prvu stavku garderobu!
          </p>
          <button className="btn btn-primary" onClick={onAddNew}>Skeniraj garderobu</button>
        </div>
      )}

      <div style={s.grid}>
        {visible.map((item) => (
          <WardrobeItem key={item.id} item={item} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  )
}

const s = {
  wrap: { display: 'flex', flexDirection: 'column', gap: '20px' },
  toolbar: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  filters: { display: 'flex', gap: '6px', flex: 1, flexWrap: 'wrap' },
  chip: { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', padding: '5px 12px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer' },
  chipActive: { background: 'var(--color-accent)', borderColor: 'var(--color-accent)', color: '#0f0f0f' },
  empty: { color: 'var(--color-text-muted)', textAlign: 'center', padding: '40px' },
  emptyState: { textAlign: 'center', padding: '60px 20px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '16px' },
}
