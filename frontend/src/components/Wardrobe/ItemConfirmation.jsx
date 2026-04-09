import { useState } from 'react'
import api from '../../api/client'

const CATEGORIES = ['tops', 'bottoms', 'dresses', 'outerwear', 'footwear', 'accessories']
const SEASONS = ['proleće', 'leto', 'jesen', 'zima', 'sve sezone']
const CAT_LABELS = { tops: 'Gornji deo', bottoms: 'Donji deo', dresses: 'Haljine', outerwear: 'Jakne/Mantili', footwear: 'Obuća', accessories: 'Dodaci' }

export default function ItemConfirmation({ items, onDone, onCancel }) {
  const [edited, setEdited] = useState(
    items.map((it) => ({ ...it, season_tag: 'sve sezone', selected: true }))
  )
  const [saving, setSaving] = useState(false)

  function update(idx, field, val) {
    setEdited((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: val } : it)))
  }

  async function saveAll() {
    const toSave = edited.filter((it) => it.selected)
    if (!toSave.length) { onCancel(); return }
    setSaving(true)
    try {
      const saved = []
      for (const it of toSave) {
        const { data } = await api.post('/wardrobe/items', {
          scan_id: it.id,
          category: it.category,
          color_dominant: it.color_dominant,
          season_tag: it.season_tag,
          source: 'scan',
        })
        saved.push(data)
      }
      onDone(saved)
    } catch {
      alert('Greška pri čuvanju stavki.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={s.wrap}>
      <div style={s.header}>
        <h2 style={s.title}>Pronađene stavke — potvrdi i dodaj</h2>
        <button style={s.cancelBtn} onClick={onCancel}>Otkaži</button>
      </div>

      <div style={s.grid}>
        {edited.map((it, idx) => (
          <div key={it.id} style={{ ...s.card, opacity: it.selected ? 1 : 0.45 }}>
            <div style={s.imgWrap}>
              <img src={`data:image/png;base64,${it.image_base64}`} alt="stavka" style={s.img} />
              {it.needs_review && <span style={s.badge}>Proveri</span>}
              <input
                type="checkbox"
                checked={it.selected}
                onChange={(e) => update(idx, 'selected', e.target.checked)}
                style={s.checkbox}
              />
            </div>

            <div style={s.fields}>
              <select style={s.sel} value={it.category} onChange={(e) => update(idx, 'category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
              </select>
              <select style={s.sel} value={it.season_tag} onChange={(e) => update(idx, 'season_tag', e.target.value)}>
                {SEASONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {it.color_dominant && (
                <span style={s.colorTag}>{it.color_dominant}</span>
              )}
              <span style={{ ...s.conf, color: it.confidence >= 0.6 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                {Math.round(it.confidence * 100)}% sigurnost
              </span>
            </div>
          </div>
        ))}
      </div>

      <button className="btn btn-primary" style={s.saveBtn} onClick={saveAll} disabled={saving}>
        {saving ? 'Čuvanje...' : `Dodaj u ormar (${edited.filter((i) => i.selected).length})`}
      </button>
    </div>
  )
}

const s = {
  wrap: { display: 'flex', flexDirection: 'column', gap: '20px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: '18px', fontWeight: '600' },
  cancelBtn: { background: 'none', color: 'var(--color-text-muted)', fontSize: '14px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' },
  card: { background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', transition: 'opacity 0.2s' },
  imgWrap: { position: 'relative', aspectRatio: '3/4', background: '#111' },
  img: { width: '100%', height: '100%', objectFit: 'contain' },
  badge: { position: 'absolute', top: '8px', left: '8px', background: 'var(--color-danger)', color: '#fff', fontSize: '11px', padding: '2px 6px', borderRadius: '4px' },
  checkbox: { position: 'absolute', top: '8px', right: '8px', width: '18px', height: '18px', cursor: 'pointer' },
  fields: { padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px' },
  sel: { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', color: 'var(--color-text)', padding: '6px 8px', fontSize: '12px' },
  colorTag: { fontSize: '12px', color: 'var(--color-text-muted)' },
  conf: { fontSize: '11px', fontWeight: '500' },
  saveBtn: { alignSelf: 'flex-start', minWidth: '200px' },
}
