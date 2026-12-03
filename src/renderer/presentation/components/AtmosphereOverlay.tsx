import { useEffect, useRef } from 'react';
import type { BackgroundId } from '../../domain/types/SceneTypes';

interface AtmosphereOverlayProps {
    background: BackgroundId;
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    alpha: number;
    color: string;
}

export function AtmosphereOverlay({ background }: AtmosphereOverlayProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || background === 'interrogation') {
            return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        let width = 0;
        let height = 0;
        const syncSize = () => {
            width = canvas.clientWidth || window.innerWidth;
            height = canvas.clientHeight || window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        };
        syncSize();
        window.addEventListener('resize', syncSize);

        const isVoid = background === 'corrupted_void' || background === 'mira_space';
        const count = isVoid ? 34 : 26;

        const particles: Particle[] = [];
        for (let i = 0; i < count; i += 1) {
            if (isVoid) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.6,
                    vy: -0.6 - Math.random() * 1.1,
                    size: 2 + Math.random() * 2.5,
                    alpha: 0.28 + Math.random() * 0.45,
                    color: i % 3 === 0 ? '#00f5d4' : '#ff0054'
                });
            } else {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: 0.15 + Math.random() * 0.28,
                    vy: -0.15 + Math.random() * 0.3,
                    size: 1.5 + Math.random() * 2.2,
                    alpha: 0.18 + Math.random() * 0.32,
                    color: '#ffe5b4'
                });
            }
        }

        let rafId = 0;
        const render = () => {
            ctx.clearRect(0, 0, width, height);
            for (const p of particles) {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                if (isVoid) {
                    ctx.fillRect(p.x, p.y, p.size, p.size);
                } else {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                }
                p.x += p.vx;
                p.y += p.vy;
                if (p.y < -10) {
                    p.y = height + 10;
                    p.x = Math.random() * width;
                } else if (p.y > height + 10) {
                    p.y = -10;
                    p.x = Math.random() * width;
                }
                if (p.x > width + 10) {
                    p.x = -10;
                } else if (p.x < -10) {
                    p.x = width + 10;
                }
            }
            ctx.globalAlpha = 1;
            rafId = window.requestAnimationFrame(render);
        };

        rafId = window.requestAnimationFrame(render);
        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', syncSize);
        };
    }, [background]);

    if (background === 'interrogation') {
        return null;
    }

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 4
            }}
        />
    );
}