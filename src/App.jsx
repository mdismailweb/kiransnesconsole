import { useState } from 'react'
import './index.css'
import NesPlayer from './components/NesPlayer'

function App() {
  const [powerOn, setPowerOn] = useState(false)
  const [selectedRom, setSelectedRom] = useState(null)

  const handleRomChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setSelectedRom(url)
      setPowerOn(true)
    }
  }

  const ROMS = [
    { title: 'Metroid', file: 'Metroid (U).nes', icon: '🔫', thumbnail: '/metroid_thumbnail.png' },
    { title: 'Street Fighter 3', file: 'Street Fighter 3.nes', icon: '🥊' },
    { title: 'Super Mario Bros 3', file: 'Super Mario Bros 3 (U) (PRG 1) [h2].nes', icon: '🍄' },
    { title: 'Zelda II', file: 'Zelda 2 - The Adventure of Link (U).nes', icon: '⚔️' },
  ]

  const playRom = (fileName) => {
    setSelectedRom(`/roms/${fileName}`)
    setPowerOn(true)
  }

  return (
    <div className="main-container">
      <main className="glass-card">
        <h1 className="title">
          KIRAN'S <span className="accent-text">NINTENDO</span>
        </h1>
        <div className="line-accent"></div>
        
        {powerOn && selectedRom ? (
          <div className="screen-area">
            <NesPlayer romUrl={selectedRom} />
            <div className="controls-hint">
              <p>Arrows: Move | A: A-Key | S: B-Key | Enter: Start | Shift: Select</p>
            </div>
            <button 
              className="btn-primary" 
              style={{ marginTop: '20px' }}
              onClick={() => { setSelectedRom(null); setPowerOn(false); }}
            >
              Back to Menu
            </button>
          </div>
        ) : (
          <>
            <p className="subtitle">
              Experience the next generation of web-based console gaming.
              Select a title from your library to begin.
            </p>
            
            <div className="interaction-area mb-5">
              <label className="btn-primary" style={{ display: 'inline-block', cursor: 'pointer' }}>
                Quick Load (.nes)
                <input 
                  type="file" 
                  accept=".nes" 
                  style={{ display: 'none' }} 
                  onChange={handleRomChange} 
                />
              </label>
            </div>

            <h2 className="mb-4 text-white">Games Library</h2>
            <div className="row g-4 justify-content-center">
              {ROMS.map((rom, index) => (
                <div className="col-md-6 col-lg-3" key={index}>
                  <div className="card h-100 bg-dark border-secondary text-white shadow-lg overflow-hidden feat-card">
                    <div className="card-img-top d-flex align-items-center justify-content-center bg-gradient overflow-hidden" style={{ height: '160px', background: 'linear-gradient(45deg, #1a1c2e, #0f111a)' }}>
                      {rom.thumbnail ? (
                        <img src={rom.thumbnail} alt={rom.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: '4rem' }}>{rom.icon}</span>
                      )}
                    </div>
                    <div className="card-body d-flex flex-column">
                      <h5 className="card-title">{rom.title}</h5>
                      <p className="card-text small text-muted mb-4">Classic NES Title</p>
                      <button 
                        className="btn btn-outline-danger mt-auto fw-bold"
                        onClick={() => playRom(rom.file)}
                      >
                        PLAY NOW
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
      
      {powerOn && (
        <div className="power-indicator" style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          backgroundColor: '#e60012',
          boxShadow: '0 0 15px #e60012',
          zIndex: 100
        }}></div>
      )}
    </div>
  )
}

export default App
