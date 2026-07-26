import type { Dispatch, SetStateAction } from "react";
import type { Cell, NationGold } from "@/game/types";

import { useEffect, useRef } from "react";
import { Application, Container } from "pixi.js";

import { drawMap } from "./drawMap";
import { drawHover } from "./hover";
import { handleWheel } from "./handlers/handleWheel";
import { onPointerDown, onPointerUp, handleDrag } from "./handlers/handleDrag";

import { getCellCoordsFromEvent } from "../utils/mapCoords";
import { useRefSync } from "../../hooks/useRefSync";
import { useMapActions } from "../../hooks/useMapActions";

type Props = {
  map: Cell[][];
  setMap: Dispatch<SetStateAction<Cell[][]>>;
  setHoveredCell: Dispatch<SetStateAction<{ x: number; y: number; owner: string | null; hp: number } | null>>;
  moves: number;
  setMoves: Dispatch<SetStateAction<number>>;
  nationGold: NationGold;
  setNationGold: Dispatch<SetStateAction<NationGold>>;
  onError: (msg: string) => void;
  onInfo?: (msg: string) => void;
};

export default function PixiMap({
  map,
  setMap,
  setHoveredCell,
  moves,
  setMoves,
  nationGold,
  setNationGold,
  onError,
  onInfo,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const mapLayerRef = useRef<Container | null>(null);
  const hoverLayerRef = useRef<Container | null>(null);

  const mapRef = useRefSync(map);
  const movesRef = useRefSync(moves);
  const nationGoldRef = useRefSync(nationGold);

  const hoveredPositionRef = useRef<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const lastMousePositionRef = useRef({ x: 0, y: 0 });

  // ✅ Рефы для отличия клика от драга — на уровне компонента!
  const hasDraggedRef = useRef(false);
  const lastButtonRef = useRef<number>(0);

  const { handleCapture, handleAttack } = useMapActions({
    movesRef,
    nationGoldRef,
    setMap,
    setMoves,
    setNationGold,
    setHoveredCell,
    onError,
    onInfo,
  });

  useEffect(() => {
    let isDestroyed = false;
    const preventContextMenu = (e: MouseEvent) => e.preventDefault();

    const init = async () => {
      const app = new Application();

      await app.init({
        width: 800,
        height: 600,
        background: "#111827",
      });

      if (isDestroyed) {
        app.destroy(true);
        return;
      }

      appRef.current = app;
      app.stage.eventMode = "static";

      const mapLayer = new Container();
      const hoverLayer = new Container();
      mapLayerRef.current = mapLayer;
      hoverLayerRef.current = hoverLayer;

      app.stage.addChild(mapLayer);
      app.stage.addChild(hoverLayer);

      // --- Нажатие мыши (любая кнопка) ---
      app.stage.on("pointerdown", (e: any) => {
        hasDraggedRef.current = false;
        lastButtonRef.current = e.button;
        onPointerDown(e, isDraggingRef, lastMousePositionRef);
      });

      // --- Отпускание мыши ---
      app.stage.on("pointerup", (e: any) => {
        onPointerUp(isDraggingRef);

        if (!hasDraggedRef.current && mapLayerRef.current) {
          const { cellX, cellY } = getCellCoordsFromEvent(
            e.global,
            mapLayerRef.current
          );

          if (
            cellY >= 0 &&
            cellY < mapRef.current.length &&
            cellX >= 0 &&
            cellX < mapRef.current[0].length
          ) {
            if (lastButtonRef.current === 0) {
              handleCapture(cellX, cellY);
            } else if (lastButtonRef.current === 2) {
              handleAttack(cellX, cellY);
            }
          }
        }
      });

      app.stage.on("pointerupoutside", () => {
        onPointerUp(isDraggingRef);
      });

      // --- Движение мыши ---
      app.stage.on("pointermove", (event: any) => {
        if (!mapLayerRef.current) return;

        if (isDraggingRef.current) {
          const dx = event.global.x - lastMousePositionRef.current.x;
          const dy = event.global.y - lastMousePositionRef.current.y;

          if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
            hasDraggedRef.current = true;
          }

          handleDrag(
            event,
            mapLayerRef.current,
            hoverLayerRef.current,
            isDraggingRef,
            lastMousePositionRef
          );
          return;
        }

        const { cellX, cellY } = getCellCoordsFromEvent(
          event.global,
          mapLayerRef.current
        );
        const prev = hoveredPositionRef.current;

        if (prev && prev.x === cellX && prev.y === cellY) return;

        hoveredPositionRef.current = { x: cellX, y: cellY };

        if (hoverLayerRef.current) {
          drawHover(
            hoverLayerRef.current,
            mapRef.current,
            cellX,
            cellY,
            setHoveredCell
          );
        }
      });

      // --- Колёсико ---
      app.canvas.addEventListener("wheel", (event: WheelEvent) => {
        if (mapLayerRef.current) {
          handleWheel(
            event,
            mapLayerRef.current,
            hoverLayerRef.current
          );
        }
      });

      // --- Первая отрисовка ---
      drawMap(mapLayer, mapRef.current);

      if (containerRef.current) {
        containerRef.current.innerHTML = "";
        containerRef.current.appendChild(app.canvas);
      }

      app.canvas.addEventListener("contextmenu", preventContextMenu);
    };

    init();

    return () => {
      isDestroyed = true;
      if (appRef.current) {
        appRef.current.canvas.removeEventListener(
          "contextmenu",
          preventContextMenu
        );
        appRef.current.destroy(true);
        appRef.current = null;
      }
      mapLayerRef.current = null;
      hoverLayerRef.current = null;
    };
  }, []);

  // Обновляем клетки при изменении map
  useEffect(() => {
    if (mapLayerRef.current) {
      drawMap(mapLayerRef.current, map);
    }
  }, [map]);

  return <div ref={containerRef} />;
}