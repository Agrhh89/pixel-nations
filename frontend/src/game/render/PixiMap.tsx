import { useEffect, useRef } from "react";
import { Application, Graphics, Container } from "pixi.js";
import type { Cell } from "../types";
import type { Dispatch, SetStateAction } from "react";

const CELL_SIZE = 10;

type Props = {
    map: Cell[][];
    setMap: Dispatch<SetStateAction<Cell[][]>>;
};

export default function PixiMap({
    map,
    setMap,
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const appRef = useRef<Application | null>(null);
    const mapLayerRef = useRef<Container | null>(null);

    const drawMap = (mapData: Cell[][]) => {
        const mapLayer = mapLayerRef.current;

        if (!mapLayer) {
            return;
        }

        mapLayer.removeChildren();

        for (let y = 0; y < mapData.length; y++) {
            for (let x = 0; x < mapData[y].length; x++) {
                const cell = mapData[y][x];

                const pixel = new Graphics();

                let color = 0x333333;

                if (cell.owner === "KZ") {
                    color = 0x00bfff;
                }

                if (cell.owner === "RU") {
                    color = 0xff4444;
                }

                pixel
                    .rect(
                        x * CELL_SIZE,
                        y * CELL_SIZE,
                        CELL_SIZE - 1,
                        CELL_SIZE - 1
                    )
                    .fill(color);

                mapLayer.addChild(pixel);
            }
        }
    };

    useEffect(() => {
        let app: Application;

        const init = async () => {
            app = new Application();

            appRef.current = app;

            await app.init({
                width: 800,
                height: 600,
                background: "#111827",
            });

            app.stage.eventMode = "static";

            const mapLayer = new Container();

            mapLayerRef.current = mapLayer;

            app.stage.addChild(mapLayer);

            drawMap(map);

            if (!containerRef.current) {
                return;
            }

            containerRef.current.innerHTML = "";

            containerRef.current.appendChild(
                app.canvas
            );

            app.stage.on(
                "pointerdown",
                (event) => {
                    const pos = event.global;

                    const cellX = Math.floor(
                        pos.x / CELL_SIZE
                    );

                    const cellY = Math.floor(
                        pos.y / CELL_SIZE
                    );

                    setMap((prevMap) => {
                        const newMap =
                            prevMap.map((row) =>
                                row.map((cell) => ({
                                    ...cell,
                                }))
                            );

                        const cell =
                            newMap[cellY]?.[cellX];

                        if (!cell) {
                            return prevMap;
                        }

                        cell.owner = "KZ";
                        cell.hp = 5;

                        return newMap;
                    });
                }
            );
        };

        init();

        return () => {
            app?.destroy();
        };
    }, []);

    useEffect(() => {
        drawMap(map);
    }, [map]);

    return (
        <div ref={containerRef}></div>
    );
}