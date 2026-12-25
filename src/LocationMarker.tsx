import { Mesh, MathUtils} from "three";
import { useMemo, useRef } from 'react'
import type { Coordinates } from "./types"

function LocationMarker({location}: {location: Coordinates}) {
  const markerRef = useRef<Mesh>(null);

  const radius = 1.003;
  const latitudeDegrees = MathUtils.degToRad(location.latitude);
  const longitudeDegrees = MathUtils.degToRad(location.longitude);

  const position = useMemo<[number, number, number]>(() => [
    -radius * Math.cos(latitudeDegrees) * Math.sin(longitudeDegrees),
    radius * Math.sin(latitudeDegrees),
    -radius * Math.cos(latitudeDegrees) * Math.cos(longitudeDegrees),
  ], [latitudeDegrees, longitudeDegrees]);

  return (
    <mesh ref={markerRef} position={position}>
      <sphereGeometry args={[0.025, 16, 16]} />
      <meshBasicMaterial color="red" depthTest={true} />
    </mesh>
  );  
}

export default LocationMarker;