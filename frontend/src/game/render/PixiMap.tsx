import type { Cell } from "../types";
import type { Dispatch, SetStateAction } from "react";
import type { NationGold } from "../types/NationGold";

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
    setHoveredCell: Dispatch<SetStateAction<any>>;
    moves: number;
    setMoves: Dispatch<SetStateAction<number>>;
    nationGold: NationGold;
    setNationGold: Dispatch<SetStateAction<NationGold>>;
};

export default function PixiMap({
    map,
    setMap,
    setHoveredCell,
    moves,
    setMoves,
    nationGold,
    setNationGold,
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const appRef = useRef<Application | null>(null);
    const mapLayerRef = useRef<Container | null>(null);
    const hoverLayerRef = useRef<Container | null>(null);

    // Синхронизация стейтов с рефами
    const mapRef = useRefSync(map);
    const movesRef = useRefSync(moves);
    const nationGoldRef = useRefSync(nationGold);

    const hoveredPositionRef = useRef<{ x: number; y: number } | null>(null);
    const isDraggingRef = useRef(false);
    const lastMousePositionRef = useRef({ x: 0, y: 0 });

    // Подключаем наш кастомный хук действий
    const { handleCapture, handleAttack } = useMapActions({
        movesRef,
        nationGoldRef,
        setMap,
        setMoves,
        setNationGold,
        setHoveredCell,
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

            // Если компонент успел размонтироваться, пока инициализировался Pixi
            if (isDestroyed) {
                app.destroy(true);
                return;
            }

            appRef.current = app;
            app.stage.eventMode = "static";

            // --- Слои ---
            const mapLayer = new Container();
            const hoverLayer = new Container();
            mapLayerRef.current = mapLayer;
            hoverLayerRef.current = hoverLayer;

            app.stage.addChild(mapLayer);
            app.stage.addChild(hoverLayer);

            // --- События мыши / драга ---
            app.stage.on("pointerdown", (e) =>
                onPointerDown(e, isDraggingRef, lastMousePositionRef)
            );
            app.stage.on("pointerup", () => onPointerUp(isDraggingRef));
            app.stage.on("pointerupoutside", () => onPointerUp(isDraggingRef));

            app.stage.on("pointermove", (event) => {
                if (!mapLayerRef.current) return;

                handleDrag(
                    event,
                    mapLayerRef.current,
                    hoverLayerRef.current,
                    isDraggingRef,
                    lastMousePositionRef
                );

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

            app.canvas.addEventListener("wheel", (event) => {
                if (mapLayerRef.current) {
                    handleWheel(
                        event,
                        mapLayerRef.current,
                        hoverLayerRef.current
                    );
                }
            });

            // --- Игровые клики ---
            app.stage.on("pointertap", (event) => {
                const mouseEvent = event.nativeEvent as PointerEvent;
                if (mouseEvent.button !== 0 || !mapLayerRef.current) return;

                const { cellX, cellY } = getCellCoordsFromEvent(
                    event.global,
                    mapLayerRef.current
                );
                handleCapture(cellX, cellY);
            });

            app.stage.on("rightclick", (event) => {
                if (!mapLayerRef.current) return;

                const { cellX, cellY } = getCellCoordsFromEvent(
                    event.global,
                    mapLayerRef.current
                );
                handleAttack(cellX, cellY);
            });

            // Первичный рендер карты и монтирование канваса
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

    // Ре-рендер карты при изменении массива map
    useEffect(() => {
        if (mapLayerRef.current) {
            drawMap(mapLayerRef.current, map);
        }
    }, [map]);

    return <div ref={containerRef} />;
}