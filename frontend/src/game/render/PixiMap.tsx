import type { Cell } from "../types";
import type { Dispatch, SetStateAction } from "react";

import { useEffect, useRef } from "react";
import { Application, Container } from "pixi.js";

import { drawMap } from "./drawMap";
import { drawHover } from "./hover";

import { handleWheel } from "./handlers/handleWheel";
import { onPointerDown, onPointerUp, handleDrag } from "./handlers/handleDrag";

import { attackCell } from "../actions/attackCell";
import { captureCell } from "../actions/captureCell";

import { CAPTURE_COST, ATTACK_COST } from "../config/economy";

import type { NationGold } from "../types/NationGold";

import {
    PLAYER_COUNTRY,
    CELL_SIZE,
    MIN_ZOOM,
    MAX_ZOOM,
    ZOOM_STEP,
} from "../config/gameConfig";

type Props = {
    map: Cell[][];
    setMap: Dispatch<SetStateAction<Cell[][]>>;

    setHoveredCell: Dispatch<
        SetStateAction<{
            x: number;
            y: number;
            owner: string | null;
            hp: number;
        } | null>
    >;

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
    const mapRef = useRef(map);
    const movesRef = useRef(moves);
    const nationGoldRef = useRef(nationGold);

    const hoveredPositionRef =
        useRef<{
            x: number;
            y: number;
        } | null>(null);

    const isDraggingRef = useRef(false);

    const lastMousePositionRef =
        useRef({
            x: 0,
            y: 0,
        });

    useEffect(() => {
        let app: Application;

        const preventContextMenu = (e: MouseEvent) => e.preventDefault();

        const init = async () => {
            app = new Application();

            appRef.current = app;

            await app.init({
                width: 800,
                height: 600,
                background: "#111827",
            });

            app.stage.eventMode = "static";

            app.stage.on("pointerdown", (event) =>
                onPointerDown(
                    event,
                    isDraggingRef,
                    lastMousePositionRef
                )
            );

            app.stage.on(
                "pointermove",
                (event) => {
                    const mapLayer =
                        mapLayerRef.current;

                    if (!mapLayer) {
                        return;
                    }

                    // ------------------
                    // Drag карты
                    // ------------------

                    handleDrag(
                        event,
                        mapLayer,
                        hoverLayerRef.current,
                        isDraggingRef,
                        lastMousePositionRef
                    );

                    // ------------------
                    // Hover клетки
                    // ------------------

                    const worldX =
                        (event.global.x - mapLayer.x) /
                        mapLayer.scale.x;

                    const worldY =
                        (event.global.y - mapLayer.y) /
                        mapLayer.scale.y;

                    const cellX = Math.floor(
                        worldX / CELL_SIZE
                    );

                    const cellY = Math.floor(
                        worldY / CELL_SIZE
                    );

                    const prev = hoveredPositionRef.current;

                    if (
                        prev &&
                        prev.x === cellX &&
                        prev.y === cellY
                    ) {
                        return;
                    }

                    hoveredPositionRef.current = {
                        x: cellX,
                        y: cellY,
                    };

                    if (hoverLayerRef.current) {
                        drawHover(
                            hoverLayerRef.current,
                            mapRef.current,
                            cellX,
                            cellY,
                            setHoveredCell
                        );
                    }
                }
            );

            app.stage.on(
                "pointerup",
                () => onPointerUp(isDraggingRef)
            );

            app.stage.on(
                "pointerupoutside",
                () => onPointerUp(isDraggingRef)
            );

            app.canvas.addEventListener("wheel", (event) => {
                const mapLayer = mapLayerRef.current;

                if (!mapLayer) {
                    return;
                }

                handleWheel(
                    event,
                    mapLayer,
                    hoverLayerRef.current
                );
            });

            app.stage.on(
                "pointertap",
                (event) => {
                    const mouseEvent =
                        event.nativeEvent as PointerEvent;

                    if (mouseEvent.button !== 0) {
                        return;
                    }

                    const mapLayer =
                        mapLayerRef.current;

                    if (!mapLayer) {
                        return;
                    }

                    if (movesRef.current <= 0) {
                        alert(
                            "У вас закончились ходы"
                        );
                        return;
                    }

                    if (nationGoldRef.current[PLAYER_COUNTRY] < CAPTURE_COST) {
                        alert("Недостаточно золота");
                        return;
                    }

                    const worldX =
                        (event.global.x - mapLayer.x) /
                        mapLayer.scale.x;

                    const worldY =
                        (event.global.y - mapLayer.y) /
                        mapLayer.scale.y;

                    const cellX = Math.floor(
                        worldX / CELL_SIZE
                    );

                    const cellY = Math.floor(
                        worldY / CELL_SIZE
                    );

                    setMap((prevMap) => {

                        const result = captureCell(
                            prevMap,
                            cellX,
                            cellY
                        );

                        if (!result) {
                            alert("Можно захватывать только соседние клетки");
                            return prevMap;
                        }

                        setMoves(current =>
                            Math.max(0, current - 1)
                        );

                        setNationGold(result.nationGold);

                        setHoveredCell(result.hoveredCell);

                        return result.map;
                    });
                }
            );

            app.stage.on(
                "rightclick",
                (event) => {
                    const mapLayer =
                        mapLayerRef.current;

                    if (!mapLayer) {
                        return;
                    }

                    if (movesRef.current <= 0) {
                        alert(
                            "У вас закончились ходы"
                        );
                        return;
                    }

                    if (nationGoldRef.current[PLAYER_COUNTRY] < ATTACK_COST) {
                        alert("Недостаточно золота");
                        return;
                    }

                    const worldX =
                        (event.global.x - mapLayer.x) /
                        mapLayer.scale.x;

                    const worldY =
                        (event.global.y - mapLayer.y) /
                        mapLayer.scale.y;

                    const cellX = Math.floor(
                        worldX / CELL_SIZE
                    );

                    const cellY = Math.floor(
                        worldY / CELL_SIZE
                    );

                    setMap(prevMap => {

                        const result = attackCell(
                            prevMap,
                            cellX,
                            cellY,
                            nationGoldRef.current
                        );

                        if (!result) {
                            return prevMap;
                        }

                        setMoves(m => Math.max(0, m - 1));

                        setNationGold(result.nationGold);

                        setHoveredCell(result.hoveredCell);

                        if (result.destroyedNation) {
                            alert(result.destroyedNation + " потеряла столицу!");
                        }

                        return result.map;
                    });
                }
            );

            const mapLayer = new Container();

            mapLayerRef.current = mapLayer;

            app.stage.addChild(mapLayer);

            const hoverLayer = new Container();

            hoverLayerRef.current = hoverLayer;

            app.stage.addChild(hoverLayer);

            if (mapLayerRef.current) {
                drawMap(mapLayer, map);
            }

            if (!containerRef.current) {
                return;
            }

            containerRef.current.innerHTML = "";

            containerRef.current.appendChild(
                app.canvas
            );

            app.canvas.addEventListener("contextmenu", preventContextMenu);

        }; // <-- закрывается init()

        init();

        return () => {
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

    useEffect(() => {
        mapRef.current = map;
    }, [map]);

    useEffect(() => {
        movesRef.current = moves;
    }, [moves]);

    useEffect(() => {
        if (mapLayerRef.current) {
            drawMap(mapLayerRef.current, map);
        }
    }, [map]);

    useEffect(() => {
        nationGoldRef.current = nationGold;
    }, [nationGold]);

    return (
        <div ref={containerRef}></div>
    );
}