import React, { useEffect, useRef, useState } from 'react';
import * as jsnes from 'jsnes';

const SCREEN_WIDTH = 256;
const SCREEN_HEIGHT = 240;

const NesPlayer = ({ romUrl }) => {
  const canvasRef = useRef(null);
  const nesRef = useRef(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!romUrl) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.createImageData(SCREEN_WIDTH, SCREEN_HEIGHT);
    const buf = new ArrayBuffer(imageData.data.length);
    const buf8 = new Uint8ClampedArray(buf);
    const buf32 = new Uint32Array(buf);

    const nes = new jsnes.NES({
      onFrame: (frameBuffer) => {
        for (let i = 0; i < frameBuffer.length; ++i) {
          buf32[i] = 0xff000000 | frameBuffer[i];
        }
        imageData.data.set(buf8);
        ctx.putImageData(imageData, 0, 0);
      },
      onAudioSample: (left, right) => {
        // Audio implementation would go here (too complex for a simple component)
      },
    });

    nesRef.current = nes;

    const loadRom = async () => {
      setLoading(true);
      try {
        const response = await fetch(romUrl);
        if (!response.ok) throw new Error('Failed to load ROM');
        const arrayBuffer = await response.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);
        let romData = '';
        const CHUNK_SIZE = 8192;
        for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
          romData += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK_SIZE));
        }
        nes.loadROM(romData);
        startEmulation();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    let frameId;
    const startEmulation = () => {
      const step = () => {
        nes.frame();
        frameId = requestAnimationFrame(step);
      };
      frameId = requestAnimationFrame(step);
    };

    loadRom();

    const handleKeyDown = (e) => {
      const player = 1;
      const keyMap = {
        ArrowUp: jsnes.Controller.BUTTON_UP,
        ArrowDown: jsnes.Controller.BUTTON_DOWN,
        ArrowLeft: jsnes.Controller.BUTTON_LEFT,
        ArrowRight: jsnes.Controller.BUTTON_RIGHT,
        KeyA: jsnes.Controller.BUTTON_A,
        KeyS: jsnes.Controller.BUTTON_B,
        Enter: jsnes.Controller.BUTTON_START,
        ShiftLeft: jsnes.Controller.BUTTON_SELECT,
      };
      if (keyMap[e.code] !== undefined) {
        nes.buttonDown(player, keyMap[e.code]);
      }
    };

    const handleKeyUp = (e) => {
      const player = 1;
      const keyMap = {
        ArrowUp: jsnes.Controller.BUTTON_UP,
        ArrowDown: jsnes.Controller.BUTTON_DOWN,
        ArrowLeft: jsnes.Controller.BUTTON_LEFT,
        ArrowRight: jsnes.Controller.BUTTON_RIGHT,
        KeyA: jsnes.Controller.BUTTON_A,
        KeyS: jsnes.Controller.BUTTON_B,
        Enter: jsnes.Controller.BUTTON_START,
        ShiftLeft: jsnes.Controller.BUTTON_SELECT,
      };
      if (keyMap[e.code] !== undefined) {
        nes.buttonUp(player, keyMap[e.code]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [romUrl]);

  return (
    <div className="nes-container" style={{
      position: 'relative',
      width: 'fit-content',
      margin: '0 auto',
      borderRadius: '8px',
      overflow: 'hidden',
      border: '4px solid #333'
    }}>
      {loading && <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>Loading...</div>}
      {error && <div style={{ color: 'red' }}>Error: {error}</div>}
      <canvas
        ref={canvasRef}
        width={SCREEN_WIDTH}
        height={SCREEN_HEIGHT}
        style={{
          width: '512px', // Twice the size for visibility
          height: '480px',
          display: 'block',
          backgroundColor: '#000',
          imageRendering: 'pixelated'
        }}
      />
    </div>
  );
};

export default NesPlayer;
