import { useEffect } from 'react'
import useOutfitStore from '../../store/outfitStore'
import useWardrobeStore from '../../store/wardrobeStore'
import api from '../../api/client'

export default function OutfitHistory() {
  const { outfits, fetchOutfits } = useOutfitStore()
  const { items: wardrobeItems, fetchItems } = useWardrobeStore()

  useEffect(() => {
    fetchOutfits()
    fetchItems()
  }, [])

  function getItem(id) {
    return wardrobeItems.find((i) => i.id === id)
  }

  async function handleDelete(id) {
    if (!confirm('Obrisati outfit?')) return
    await api.delete(`/outfits/${id}`)
    await fetchOutfits()
  }

  if (!outfits.length) {
    return <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '40px' }}>Još nema sačuvanih outfita.</p>
  }

  return (
    <div style={s.grid}>
      {outfits.map((outfit) => (
        <div key={outfit.id} style={s.card}>
          <div style={s.header}>
            <span style={s.name}>{outfit.name}</span>
            <button style={s.del} onClick={() => handleDelete(outfit.id)}>×</button>
          </div>
          <div style={s.thumbs}>
            {outfit.item_ids.slice(0, 4).map((id) => {
              const item = getItem(id)
              if (!item) return null
              return (
                <img
                  key={id}
                  src={`/storage/wardrobe/${item.image_path.split('/').pop()}`}
                  alt={item.category}
                  style={s.thumb}
                />
              )
            })}
          </div>
          <span style={s.date}>{new Date(outfit.created_at).toLocaleDateString('sr-RS')}</span>
        </div>
      ))}
    </div>
  )
}

const s = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' },
  card: { background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontWeight: '600', fontSize: '14px' },
  del: { background: 'none', color: 'var(--color-text-muted)', fontSize: '18px', lineHeight: 1, cursor: 'pointer' },
  thumbs: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  thumb: { width: '52px', height: '52px', objectFit: 'contain', borderRadius: '6px', background: '#0a0a0a', border: '1px solid var(--color-border)' },
  date: { fontSize: '11px', color: 'var(--color-text-muted)' },
}
