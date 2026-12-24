import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Stackmap: Seu stack, ligado num único perfil';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#070b14', color: '#e6edf7' }}>
        <div style={{ display: 'flex', fontSize: 40, color: '#4cc9ff' }}>Stackmap</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div style={{ display: 'flex', fontSize: 68, lineHeight: 1.15 }}>Seu stack, ligado num único perfil</div>
          <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.4 }}>Um chip por tecnologia: a categoria na cor, o nível no sinal.</div>
        </div>
        <div style={{ display: 'flex', fontSize: 30 }}>Projeto de Vinicius Virtuoso · viniciusvirtuoso.com</div>
      </div>
    ),
    size,
  );
}
