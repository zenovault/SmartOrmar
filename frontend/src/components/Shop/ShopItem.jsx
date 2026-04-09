import { useDrag } from 'react-dnd'

export const SHOP_DRAG_TYPE = 'SHOP_ITEM'

export default function ShopItem({ item }) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: SHOP_DRAG_TYPE,
    item: {
      id: item.id, category: item.category,
      image_url: item.image_url, name: item.name,
      source: 'shop',
    },
    collect: (m) => ({ isDragging: m.isDragging() }),
  }))

  return (
    <div ref={drag} style={{ ...s.card, opacity: isDragging ? 0.4 : 1 }}>
      <div style={s.imgWrap}>
        <img src={item.image_url} alt={item.name} style={s.img} onError={(e) => { e.target.src = 'https://placehold.co/300x400/1a1a1a/888?text=?' }} />
        <span style={s.cartIcon}>🛒</span>
      </div>
      <div style={s.info}>
        <span style={s.brand}>{item.brand}</span>
        <span style={s.name}>{item.name}</span>
        <div style={s.bottom}>
          <span style={s.price}>{item.price_rsd.toLocaleString('sr-RS')} RSD</span>
          <a href={item.product_url} target="_blank" rel="noreferrer">
            <button className="btn btn-secondary" style={s.buyBtn}>Kupi</button>
          </a>
        </div>
      </div>
    </div>
  )
}

const s = {
  card: { background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', cursor: 'grab', userSelect: 'none' },
  imgWrap: { position: 'relative', aspectRatio: '3/4', background: '#0a0a0a' },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  cartIcon: { position: 'absolute', bottom: '6px', right: '6px', fontSize: '14px', background: 'var(--color-surface)', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  info: { padding: '10px', display: 'flex', flexDirection: 'column', gap: '4px' },
  brand: { fontSize: '10px', color: 'var(--color-accent)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' },
  name: { fontSize: '13px', fontWeight: '500', lineHeight: 1.3 },
  bottom: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' },
  price: { fontSize: '13px', fontWeight: '600', color: 'var(--color-text)' },
  buyBtn: { fontSize: '12px', padding: '5px 10px' },
}
