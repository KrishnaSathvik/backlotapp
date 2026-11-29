import fs from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';

/**
 * Social preview image (1200×630). One full-bleed picture (public/brand/og-bg.jpg): the platform
 * marks and the blue light. The wordmark is drawn on that same picture so the type stays exact.
 */
export const dynamic = 'force-static';

const W = 1200;
const H = 630;

async function dataUrl(file: string, type: string) {
  const buf = await fs.readFile(path.join(process.cwd(), 'public', file));
  return `data:${type};base64,${buf.toString('base64')}`;
}

/* eslint-disable @next/next/no-img-element -- ImageResponse (Satori) renders plain <img>, not next/image. */
export async function GET() {
  const [mark, bg] = await Promise.all([
    dataUrl('brand/backlot-mark-512.png', 'image/png'),
    dataUrl('brand/og-bg.jpg', 'image/jpeg'),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', background: '#ffffff', position: 'relative', overflow: 'hidden' }}>
        <img src={bg} width={W} height={H} style={{ position: 'absolute', objectFit: 'cover' }} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 0 0 72px', width: 560 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <img src={mark} width={72} height={72} style={{ borderRadius: 18 }} alt="" />
            <div style={{ fontSize: 44, fontWeight: 700, color: '#07080c', letterSpacing: -1 }}>Backlot</div>
          </div>
          <div style={{ marginTop: 36, fontSize: 56, fontWeight: 800, lineHeight: 1.02, color: '#07080c', letterSpacing: -2 }}>
            Every post,
          </div>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.02, color: '#1a4dff', letterSpacing: -2 }}>one backlot.</div>
          <div style={{ marginTop: 28, fontSize: 24, lineHeight: 1.4, color: '#4a5060', width: 460 }}>
            The private workspace for creators: covers, videos, captions, hashtags and ideas, with Slate, your AI creative partner.
          </div>
        </div>
      </div>
    ),
    { width: W, height: H }
  );
}
