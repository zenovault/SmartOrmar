import { useDrag } from 'react-dnd'

export const DRAG_TYPE = 'WARDROBE_ITEM'

const CAT_LABELS = {
  tops: 'Gornji deo', bottoms: 'Donji deo', dresses: 'Haljine',
  outerwear: 'Jakne', footwear: 'Obuća', accessories: 'Dodaci',
}

export default function WardrobeItem({ item, onDelete }) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: DRAG_TYPE,
    item: { id: item.id, category: item.category, image_path: item.image_path, source: 'wardrobe' },
    collect: (m) => ({ isDragging: m.isDragging() }),
  }))

  return (
    <div ref={drag} style={{ ...s.card, opacity: isDragging ? 0.4 : 1 }}>
      <div style={s.imgWrap}>
        <img src={`/storage/wardrobe/${item.image_path.split('/').pop()}`} alt={item.category} style={s.img} />
        {onDelete && (
          <button style={s.del} onClick={() => onDelete(item.id)} title="Ukloni">×</button>
        )}
      </div>
      <div style={s.info}>
        <span style={s.cat}>{CAT_LABELS[item.category] || item.category}</span>
        {item.color_dominant && <span style={s.color}>{item.color_dominant}</span>}
        {item.season_tag && <span style={s.season}>{item.season_tag}</span>}
      </div>
    </div>
  )
}

const s = {
  card: { background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', cursor: 'grab', userSelect: 'none' },
  imgWrap: { position: 'relative', aspectRatio: '3/4', background: '#0a0a0a' },
  img: { width: '100%', height: '100%', objectFit: 'contain' },
  del: { position: 'absolute', top: '6px', right: '6px', width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(224,82,82,0.85)', color: '#fff', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', lineHeight: 1 },
  info: { padding: '8px 10px', display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' },
  cat: { fontSize: '12px', fontWeight: '600', color: 'var(--color-text)' },
  color: { fontSize: '11px', color: 'var(--color-text-muted)', marginLeft: 'auto' },
  season: { fontSize: '10px', color: 'var(--color-accent)', background: 'rgba(200,169,110,0.12)', padding: '2px 6px', borderRadius: '4px' },
}
