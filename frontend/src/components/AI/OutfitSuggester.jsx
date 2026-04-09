import { useState } from 'react'
import api from '../../api/client'
import useWardrobeStore from '../../store/wardrobeStore'

const OCCASIONS = ['Posao', 'Izlazak', 'Sport', 'Casual']

export default function OutfitSuggester() {
  const { items } = useWardrobeStore()
  const [occasion, setOccasion] = useState('Casual')
  const [weather, setWeather] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  function getItem(id) {
    return items.find((i) => i.id === id)
  }

  async function suggest() {
    if (!weather.trim()) { alert('Unesite vremensku prognozu.'); return }
    setLoading(true)
    setResult(null)
    try {
      const { data } = await api.post('/outfits/suggest', { occasion, weather })
      setResult(data)
    } catch {
      setResult({ fallback: true, message: 'Greška pri kontaktiranju AI asistenta.', outfits: [] })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.wrap}>
      <div style={s.controls}>
        <h2 style={s.title}>AI Stilist</h2>
        <p style={s.sub}>Predloži outfit na osnovu prilike i vremena</p>

        <div style={s.row}>
          <div style={s.field}>
            <label style={s.label}>Prilika</label>
            <div style={s.chips}>
              {OCCASIONS.map((o) => (
                <button
                  key={o}
                  style={{ ...s.chip, ...(occasion === o ? s.chipActive : {}) }}
                  onClick={() => setOccasion(o)}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <div style={s.field}>
            <label style={s.label}>Vreme / temperatura</label>
            <input
              style={s.input}
              type="text"
              placeholder="npr. sunčano, 22°C"
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
            />
          </div>
        </div>

        <button className="btn btn-primary" onClick={suggest} disabled={loading} style={s.btn}>
          {loading ? 'AI razmišlja...' : 'Predloži outfit'}
        </button>
      </div>

      {result?.fallback && (
        <div style={s.fallbackBox}>
          <p>{result.message || 'AI asistent trenutno nije dostupan. Pokušaj ponovo.'}</p>
        </div>
      )}

      {result && !result.fallback && result.outfits.length === 0 && (
        <p style={{ color: 'var(--color-text-muted)' }}>Nema predloga — dodaj više stavki u ormar.</p>
      )}

      {result?.outfits?.length > 0 && (
        <div style={s.suggestions}>
          {result.outfits.map((outfit, i) => (
            <div key={i} style={s.card}>
              <h3 style={s.cardTitle}>{outfit.name}</h3>
              <p style={s.reasoning}>{outfit.reasoning}</p>
              <div style={s.thumbs}>
                {(outfit.items || []).map((id) => {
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
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const s = {
  wrap: { display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px' },
  controls: { background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' },
  title: { fontSize: '20px', fontWeight: '700' },
  sub: { color: 'var(--color-text-muted)', fontSize: '13px' },
  row: { display: 'flex', gap: '24px', flexWrap: 'wrap' },
  field: { display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: '200px' },
  label: { fontSize: '13px', fontWeight: '500', color: 'var(--color-text-muted)' },
  chips: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  chip: { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer' },
  chipActive: { background: 'var(--color-accent)', borderColor: 'var(--color-accent)', color: '#0f0f0f' },
  input: { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', color: 'var(--color-text)', padding: '10px 14px', fontSize: '14px', outline: 'none' },
  btn: { alignSelf: 'flex-start', minWidth: '160px' },
  fallbackBox: { background: 'rgba(224,82,82,0.1)', border: '1px solid rgba(224,82,82,0.3)', borderRadius: 'var(--radius)', padding: '14px 16px', color: 'var(--color-danger)', fontSize: '14px' },
  suggestions: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' },
  card: { background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' },
  cardTitle: { fontSize: '15px', fontWeight: '600' },
  reasoning: { fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: 1.5 },
  thumbs: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  thumb: { width: '56px', height: '56px', objectFit: 'contain', borderRadius: '6px', background: '#0a0a0a', border: '1px solid var(--color-border)' },
}
