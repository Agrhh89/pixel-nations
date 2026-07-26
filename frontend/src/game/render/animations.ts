import { Graphics } from "pixi.js";

/** Белая вспышка при захвате клетки */
export function flashCell(g: Graphics, duration: number = 250) {
    const start = performance.now();
    const animate = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const intensity = Math.sin(p * Math.PI); // 0 → 1 → 0
        g.alpha = 1 - intensity * 0.7; // 1 → 0.3 → 1
        if (p < 1) requestAnimationFrame(animate);
        else g.alpha = 1;
    };
    requestAnimationFrame(animate);
}

/** Пульсация цветом при атаке/лечении */
export function pulseCell(g: Graphics, duration: number = 300) {
    const start = performance.now();
    const animate = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const intensity = Math.sin(p * Math.PI);
        g.alpha = 0.4 + intensity * 0.6; // 0.4 → 1 → 0.4
        if (p < 1) requestAnimationFrame(animate);
        else g.alpha = 1;
    };
    requestAnimationFrame(animate);
}

/** Плавное появление клетки (fade in) */
export function fadeInCell(g: Graphics, duration: number = 400) {
    const start = performance.now();
    g.alpha = 0;
    const animate = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        g.alpha = p; // 0 → 1
        if (p < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
}