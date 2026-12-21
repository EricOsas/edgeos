import { useEffect, useRef } from "react";
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d")!;
    let raf = 0;
    function draw() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        d = Math.min(devicePixelRatio, 2);
      canvas.width = w * d;
      canvas.height = h * d;
      c.setTransform((d * w) / 1440, 0, 0, (d * h) / 660, 0, 0);
      let seed = 179;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      c.globalCompositeOperation = "lighter";
      function light(x: number, y: number, r: number, color: string) {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, "transparent");
        c.fillStyle = g;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < 760; i++) {
        const x = rand() * 1440,
          y = rand() * 650,
          s = rand() ** 4 * 2 + 0.45;
        c.fillStyle = `rgba(100,166,255,${rand() * 0.6})`;
        c.fillRect(x, y, s, s);
        if (s > 2.3) light(x, y, 6, "#217bff75");
      }
      for (let side = 0; side < 2; side++) {
        c.save();
        if (side) {
          c.translate(1440, 0);
          c.scale(-1, 1);
        }
        light(62, 355, 325, "#00389b60");
        light(300, 499, 275, "#003bc548");
        for (let layer = 0; layer < 3; layer++) {
          const y = (x: number, t: number) => {
            const a = x / 740,
              shift = side ? 35 * Math.sin(7 * a) - 24 : 0;
            return (
              320 +
              228 * a +
              shift +
              (1 - a) *
                (layer === 1
                  ? 85 * Math.cos(8 * a + 0.8)
                  : layer === 2
                    ? 125 * Math.sin(8 * a + 3.7)
                    : 94 * Math.sin(8 * a - 1.4)) +
              t *
                (1 - a) *
                (layer === 0
                  ? 153 * Math.cos(7 * a + 0.5)
                  : 105 * Math.sin(8 * a + 2)) +
              55 * t * t * (1 - a)
            );
          };
          for (let i = 0; i < 103; i++) {
            const t = i / 51 - 1;
            c.beginPath();
            for (let x = 0; x <= 740; x += 3) c.lineTo(x, y(x, t));
            c.strokeStyle = `rgba(${layer === 0 ? "45,140,255" : "18,94,255"},${(0.045 + rand() ** 4 * 0.22) * (layer === 0 ? 1 : 0.54)})`;
            c.lineWidth = 0.85;
            c.stroke();
            for (let x = rand() * 7; x < 700; x += 3 + rand() * 6) {
              const b = y(x, t) + rand() * 3,
                r = 0.25 + rand() ** 3 * 1.25;
              c.fillStyle = `rgba(65,155,255,${rand() * 0.74 * (1 - x / 720)})`;
              c.fillRect(x, b, r, r);
            }
          }
          for (const t of [-0.94, -0.12, 0.87]) {
            c.beginPath();
            for (let x = 0; x <= 740; x += 2) c.lineTo(x, y(x, t));
            c.strokeStyle = layer === 0 ? "#5ba6ffa6" : "#167cff65";
            c.lineWidth = 1.15;
            c.shadowBlur = 9 * d;
            c.shadowColor = "#0077ff";
            c.stroke();
            c.shadowBlur = 0;
          }
          for (let i = 0; i < 700; i++) {
            const x = rand() * 550,
              b = y(x, rand() * 2 - 1) + (rand() - 0.5) * rand() * 165;
            c.fillStyle = "#449eff95";
            c.fillRect(x, b, rand() * 2, rand() * 2);
          }
          const x = [side ? 162 : 98, side ? 292 : 329, side ? 71 : 205][layer],
            b = y(x, -0.12);
          light(x, b, 29, "#007fffed");
          light(x, b, 10, "#6acfff");
          light(x, b, 4, "white");
        }
        c.restore();
      }
    }
    function resize() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas className="sky" ref={ref} aria-hidden />;
}
