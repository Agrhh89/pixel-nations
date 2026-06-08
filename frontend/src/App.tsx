import { useState } from "react";
import PixiMap from "./game/render/PixiMap";
import { createMap } from "./game/map/createMap";
import type { Cell } from "./game/types";

function App() {
  const [map, setMap] = useState<Cell[][]>(
    createMap(50, 50)
  );

  return (
    <PixiMap
      map={map}
      setMap={setMap}
    />
  );
}

export default App;