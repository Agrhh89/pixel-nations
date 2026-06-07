import { useEffect, useRef } from "react";
import { Application, Graphics } from "pixi.js";

export default function PixiMap() {
  const containerRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    let app: Application;

    const init = async () => {
      app = new Application();

      await app.init({
        width: 800,
        height: 600,
        background: "#111827",
      });

      if (!containerRef.current) {
        return;
      }

      containerRef.current.appendChild(
        app.canvas
      );

      const square = new Graphics();

      square.rect(50, 50, 20, 20);
      square.fill(0x00ff00);

      app.stage.addChild(square);
    };

    init();

    return () => {
      app?.destroy();
    };
  }, []);

  return (
    <div ref={containerRef}></div>
  );
}