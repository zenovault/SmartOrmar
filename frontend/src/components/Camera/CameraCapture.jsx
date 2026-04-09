import { useRef, useState, useEffect } from 'react'
import api from '../../api/client'

export default function CameraCapture({ onScanResult, onCancel }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const fileRef = useRef(null)
  const [streamObj, setStreamObj] = useState(null)
  const [cameraOk, setCameraOk] = useState(true)
  const [scanning, setScanning] = useState(false)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    let s
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } })
      .then((stream) => {
        s = stream
        setStreamObj(stream)
        if (videoRef.current) videoRef.current.srcObject = stream
      })
      .catch(() => setCameraOk(false))
    return () => s?.getTracks().forEach((t) => t.stop())
  }, [])

  function captureFrame() {
    const v = videoRef.current
    const c = canvasRef.current
    c.width = v.videoWidth
    c.height = v.videoHeight
    c.getContext('2d').drawImage(v, 0, 0)
    c.toBlob((blob) => sendBlob(blob), 'image/jpeg', 0.9)
  }

  function onFileChange(e) {
    const file = e.target.files[0]
    if (file) sendBlob(file)
  }

  async function sendBlob(blob) {
    const url = URL.createObjectURL(blob)
    setPreview(url)
    setScanning(true)
    try {
      const fd = new FormData()
      fd.append('file', blob, 'scan.jpg')
      const { data } = await api.post('/wardrobe/scan', fd)
      streamObj?.getTracks().forEach((t) => t.stop())
      onScanResult(data.items, url)
    } catch {
      alert('Greška pri skeniranju. Pokušaj ponovo.')
      setPreview(null)
    } finally {
      setScanning(false)
    }
  }

  return (
    <div style={s.wrap}>
      <div style={s.header}>
        <h2 style={s.title}>Skeniraj garderobu</h2>
        <button style={s.cancelBtn} onClick={onCancel}>Otkaži</button>
      </div>

      {cameraOk ? (
        <div style={s.videoWrap}>
          {preview ? (
            <img src={preview} alt="preview" style={s.video} />
          ) : (
            <video ref={videoRef} autoPlay playsInline muted style={s.video} />
          )}
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>
      ) : (
        <div style={s.fallback}>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '16px' }}>
            Kamera nije dostupna — učitaj sliku
          </p>
        </div>
      )}

      {scanning ? (
        <p style={s.status}>AI analizira garderobu...</p>
      ) : (
        <div style={s.actions}>
          {cameraOk && !preview && (
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={captureFrame}>
              Fotografiši
            </button>
          )}
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => fileRef.current.click()}>
            Učitaj sliku
          </button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={onFileChange} />
        </div>
      )}
    </div>
  )
}

const s = {
  wrap: { display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '600px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: '18px', fontWeight: '600' },
  cancelBtn: { background: 'none', color: 'var(--color-text-muted)', fontSize: '14px', padding: '4px 8px' },
  videoWrap: { borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: '#000', aspectRatio: '4/3' },
  video: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  fallback: { padding: '48px', textAlign: 'center', background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)' },
  status: { textAlign: 'center', color: 'var(--color-accent)', fontSize: '14px' },
  actions: { display: 'flex', gap: '12px' },
}
