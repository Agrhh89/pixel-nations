import { useEffect, useState, useRef } from "react";
import { createMap } from "../game/map/createMap";
import { PIXEL_HP } from "../game/constants";
import { COUNTRIES, getCountryColor } from "../game/countries";
import { hasFriendlyNeighbor } from "../game/mechanics/neighbors";
import { getTerritoryCount, hasAnyTerritory, getCountryRanking } from "../game/mechanics/territory";


const MAP_SIZE = 50;
const MAX_ACTIONS = 10;

const appRef = useRef<Application | null>(null);
const mapLayerRef = useRef<Container | null>(null);

function MapView() {
  const [map, setMap] = useState(
    createMap(MAP_SIZE, MAP_SIZE)
  );

  const PLAYER_COUNTRY = "KZ";
  const [actions, setActions] = useState(10);

  // Время следующего восстановления действия
  const [nextRecoveryAt, setNextRecoveryAt] = useState<Date | null>(null);
  const recoveryRef = useRef<Date | null>(null);
  const [countdown, setCountdown] = useState("нет");
  const [capturedCells, setCapturedCells] = useState(0);
  const [damageDone, setDamageDone] = useState(0);
  const [healingDone, setHealingDone] = useState(0);

  const handleClick = (x: number, y: number) => {
    if (actions <= 0) {
      alert("Нет доступных действий");
      return;
    }

    const newMap = [...map];
    const cell = { ...newMap[y][x] };

    // Клетка уже занята
    if (cell.owner !== null) {
      return;
    }

    const territoryExists = hasAnyTerritory(map, PLAYER_COUNTRY);

    // Если первая клетка игрока
    if (!territoryExists) {
      cell.owner = PLAYER_COUNTRY;
      cell.hp = PIXEL_HP;

      newMap[y][x] = cell;

      setMap([...newMap]);
      setActions((prev) => Math.max(prev - 1, 0));
      startRecoveryTimer();

      return;
    }

    // Если территория уже существует,
    // проверяем соседство
    if (
      !hasFriendlyNeighbor(
        map,
        x,
        y,
        PLAYER_COUNTRY,
        MAP_SIZE
      )
    ) {
      alert(
        "Можно расширяться только рядом со своей территорией"
      );
      return;
    }

    cell.owner = PLAYER_COUNTRY;
    cell.hp = PIXEL_HP;

    newMap[y][x] = cell;

    setMap([...newMap]);
    setActions((prev) => Math.max(prev - 1, 0));
    startRecoveryTimer();
  };

  const getNationStatus = (
    percent: number
  ) => {
    if (percent <= 1) {
      return {
        status: "Партизаны",
        recoveryHours: 2,
      };
    }

    if (percent <= 5) {
      return {
        status: "Развивающаяся нация",
        recoveryHours: 4,
      };
    }

    if (percent <= 15) {
      return {
        status: "Стабильная держава",
        recoveryHours: 6,
      };
    }

    if (percent <= 30) {
      return {
        status: "Империя",
        recoveryHours: 8,
      };
    }

    return {
      status: "Гегемон",
      recoveryHours: 12,
    };
  };

  const getRecoveryMilliseconds = (
    territoryPercent: number
  ) => {
    const nationInfo =
      getNationStatus(territoryPercent);

    /*return (
      nationInfo.recoveryHours *
      60 *
      60 *
      1000
    );*/
    return 10000;
  };

  const startRecoveryTimer = () => {
    if (recoveryRef.current) {
      return;
    }

    const recoveryTime =
      getRecoveryMilliseconds(
        Number(playerPercent)
      );

    const nextDate = new Date(
      Date.now() + recoveryTime
    );

    recoveryRef.current = nextDate;
    setNextRecoveryAt(nextDate);
  };

  const handleAttack = (
    e: React.MouseEvent,
    x: number,
    y: number
  ) => {
    e.preventDefault();

    const newMap = [...map];
    const cell = { ...newMap[y][x] };

    // Если это не наша клетка,
    // проверяем есть ли рядом союзная территория
    if (
      cell.owner !== PLAYER_COUNTRY &&
      !hasFriendlyNeighbor(
        map,
        x,
        y,
        PLAYER_COUNTRY,
        MAP_SIZE
      )
    ) {
      console.log(
        "Атаковать можно только с границы территории"
      );
      return;
    }

    if (actions <= 0) {
      alert("Нет доступных действий");
      return;
    }

    // --------------------
    // ЛЕЧЕНИЕ СВОЕЙ КЛЕТКИ
    // --------------------

    if (cell.owner === PLAYER_COUNTRY) {
      if (cell.hp < PIXEL_HP) {
        cell.hp += 1;

        setHealingDone((prev) => prev + 1);
        setActions((prev) => Math.max(prev - 1, 0));
        startRecoveryTimer();
      }

      newMap[y][x] = cell;
      setMap([...newMap]);

      return;
    }

    // --------------------
    // АТАКА ВРАГА
    // --------------------

    if (
      cell.owner !== null &&
      cell.owner !== PLAYER_COUNTRY
    ) {
      cell.hp -= 1;

      setDamageDone((prev) => prev + 1);

      cell.lastAttacker = PLAYER_COUNTRY;

      setActions((prev) => Math.max(prev - 1, 0));
      startRecoveryTimer();

      if (cell.hp <= 0) {
        cell.owner = PLAYER_COUNTRY;
        cell.hp = PIXEL_HP;

        setCapturedCells((prev) => prev + 1);
      }
    }

    newMap[y][x] = cell;
    setMap([...newMap]);
  };

  const playerTerritory = getTerritoryCount(map, PLAYER_COUNTRY);
  const ruTerritory = getTerritoryCount(map, "RU");

  const totalCells = MAP_SIZE * MAP_SIZE;

  const playerPercent =
    (
      (playerTerritory / totalCells) * 100
    ).toFixed(2);

  const nationInfo = getNationStatus(Number(playerPercent));

  const ruPercent =
    (
      (ruTerritory / totalCells) * 100
    ).toFixed(2);

  const ranking = getCountryRanking(map, COUNTRIES);

  const playerRank =
    ranking.findIndex(
      (r) => r.country === PLAYER_COUNTRY
    ) + 1;

  useEffect(() => {
    const interval = setInterval(() => {
      if (!nextRecoveryAt) {
        return;
      }

      const now = new Date();
      const diff =
        nextRecoveryAt.getTime() -
        now.getTime();

      // Время вышло
      if (diff <= 0) {
        setActions((prev) => {
          const newActions =
            Math.min(prev + 1, MAX_ACTIONS);

          // Если ещё не максимум —
          // запускаем следующий таймер
          if (newActions < MAX_ACTIONS) {
            const recoveryTime =
              getRecoveryMilliseconds(
                Number(playerPercent)
              );

            const nextDate = new Date(
              Date.now() + recoveryTime
            );

            recoveryRef.current = nextDate;
            setNextRecoveryAt(nextDate);
          } else {
            recoveryRef.current = null;
            setNextRecoveryAt(null);
            setCountdown("Полностью восстановлено");
          }

          return newActions;
        });

        return;
      }

      const hours = Math.floor(
        diff / (1000 * 60 * 60)
      );

      const minutes = Math.floor(
        (diff % (1000 * 60 * 60)) /
        (1000 * 60)
      );

      const seconds = Math.floor(
        (diff % (1000 * 60)) / 1000
      );

      setCountdown(
        `${String(hours).padStart(
          2,
          "0"
        )}:${String(minutes).padStart(
          2,
          "0"
        )}:${String(seconds).padStart(
          2,
          "0"
        )}`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [nextRecoveryAt, playerPercent]);

  return (
    <>
      <div
        style={{
          backgroundColor: "#222",
          color: "white",
          padding: "10px",
          marginBottom: "10px",
        }}
      >
        <div>Страна: {PLAYER_COUNTRY}</div>
        <div>Доступно действий: {actions}</div>

        <hr />

        <div>Захвачено клеток: {capturedCells}</div>
        <div>Нанесено урона: {damageDone}</div>
        <div>Лечение: {healingDone}</div>

        <hr />

        <div>Территория KZ: {playerTerritory}</div>
        <div>Процент карты KZ: {playerPercent}%</div>

        <hr />

        <div>Территория RU: {ruTerritory}</div>
        <div>Процент карты RU: {ruPercent}%</div>

        <hr />

        <div>
          Статус нации:
          {" "}
          {nationInfo.status}
        </div>

        <div>
          Восстановление хода:
          {" "}
          {nationInfo.recoveryHours} ч.
        </div>

        <hr />

        <div>Следующий ход через:</div>
        <div>{countdown}</div>

        <hr />

        <div>Место в рейтинге: {playerRank}</div>

        <hr />

        <div>
          <strong>ТОП стран</strong>
        </div>

        {ranking.slice(0, 10).map((entry) => (
          <div key={entry.country}>
            {entry.country} — {entry.territory}
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${MAP_SIZE}, 12px)`,
          gap: "1px",
          padding: "20px",
        }}
      >

        {map.flatMap((row, y) =>
          row.map((cell, x) => (
            <div
              key={`${x}-${y}`}
              onClick={() => handleClick(x, y)}
              onContextMenu={(e) => handleAttack(e, x, y)}
              title={`Owner: ${cell.owner} | HP: ${cell.hp}`}
              style={{
                width: 12,
                height: 12,
                backgroundColor:
                  cell.owner
                    ? getCountryColor(cell.owner)
                    : "#333",
                cursor: "pointer",

                fontSize: "8px",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                userSelect: "none",
              }}
            >
              {cell.owner ? cell.hp : ""}
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default MapView;