import { useEffect, useState } from 'react'
import api from '../../api/client'
import ShopItem from './ShopItem'

const CATEGORIES = ['sve', 'tops', 'bottoms', 'dresses', 'outerwear', 'footwear', 'accessories']
const CAT_LABELS = {
  sve: 'Sve', tops: 'Gornji deo', bottoms: 'Donji deo', dresses: 'Haljine',
  outerwear: 'Jakne', footwear: 'Obuća', accessories: 'Dodaci',
}

export default function ShopTab() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('sve')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/shop/items').then(({ data }) => setItems(data)).finally(() => setLoading(false))
  }, [])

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
      </div>

      <p style={s.hint}>Prevuci stavku na Outfit Builder da je dobaciš u kombinaciju</p>

      {loading && <p style={s.empty}>Učitavanje...</p>}
      {!loading && visible.length === 0 && (
        <p style={s.empty}>Nema stavki. Pokreni <code>python seed_shop.py</code> u backend folderu.</p>
      )}

      <div style={s.grid}>
        {visible.map((item) => <ShopItem key={item.id} item={item} />)}
      </div>
    </div>
  )
}

const s = {
  wrap: { display: 'flex', flexDirection: 'column', gap: '16px' },
  toolbar: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  filters: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  chip: { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', padding: '5px 12px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer' },
  chipActive: { background: 'var(--color-accent)', borderColor: 'var(--color-accent)', color: '#0f0f0f' },
  hint: { color: 'var(--color-text-muted)', fontSize: '12px' },
  empty: { color: 'var(--color-text-muted)', textAlign: 'center', padding: '40px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '16px' },
}
