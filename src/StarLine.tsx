import {MathUtils, LineBasicMaterial, Vector3, BufferGeometry, Line, Raycaster, Group, Color, LineDashedMaterial} from "three";
import {useEffect, useMemo, useRef} from "react";
import {useFrame} from "@react-three/fiber";
import type {Coordinates, bsc5Type} from "./types"
import { Select } from "@react-three/postprocessing";

function StarLine({earthPoint, starData, starDistance, globeRef, LST}: {
    earthPoint: Coordinates, 
    starData: bsc5Type["data"][number], 
    starDistance: number, globeRef: React.RefObject<Group | null>, 
    LST: number
}) {

  const hourAngle = ((LST - starData[2]) % 360 + 360 + 90) % 360;

  const latitudeDegrees = MathUtils.degToRad(earthPoint.latitude);
  const longitudeDegrees = MathUtils.degToRad(earthPoint.longitude);
  const earthPointRadius = 1.02;

  const earthPointCoords = useMemo<[number, number, number]>(() => [
    -earthPointRadius * Math.cos(latitudeDegrees) * Math.sin(longitudeDegrees),
    earthPointRadius * Math.sin(latitudeDegrees),
    -earthPointRadius * Math.cos(latitudeDegrees) * Math.cos(longitudeDegrees),
  ], [latitudeDegrees, longitudeDegrees]);

  const starPointRadius = starDistance
  const phi = MathUtils.degToRad(starData[3]);
  const lambda = MathUtils.degToRad(hourAngle);

  const starPointCoords = useMemo<[number, number, number]>(() => [
    -starPointRadius * Math.cos(phi) * Math.sin(lambda),
    starPointRadius * Math.sin(phi),
    -starPointRadius * Math.cos(phi) * Math.cos(lambda),
  ], [starPointRadius, phi, lambda]);

  const points = useMemo(() => [
    new Vector3().fromArray(earthPointCoords),
    new Vector3().fromArray(starPointCoords)
  ], [earthPointCoords, starPointCoords]);
  const geometry = useMemo(() => new BufferGeometry().setFromPoints(points), [points])
  const solidMaterial = useMemo(() => new LineBasicMaterial({
    color: new Color(3, 3, 3),
    toneMapped: false,
  }), []);
  const dashedMaterial = useMemo(() => new LineDashedMaterial({
    color: new Color("#a50202"),
    toneMapped: false,
    dashSize: 0.08,
    gapSize: 0.08,
  }), []);
  const solidLine = useMemo(() => {
    const line = new Line(geometry, solidMaterial);
    line.visible = true;
    return line;
  }, [geometry, solidMaterial]);
  const dashedLine = useMemo(() => {
    const line = new Line(geometry, dashedMaterial);
    line.visible = false;
    line.computeLineDistances();
    const distances = line.geometry.attributes.lineDistance;

    for (let i = 0; i < distances.count; i++) {
      distances.setX(i, distances.getX(i) + dashedMaterial.gapSize);
    }

    distances.needsUpdate = true;
    return line;
  }, [geometry, dashedMaterial]);
  const rayCaster = useMemo(() => new Raycaster(), []);
  const rayDirection = useMemo(
    () => points[1].clone().sub(points[0]).normalize(),
    [points]
  );
  const solidLineRef = useRef<Line>(null);
  const dashedLineRef = useRef<Line>(null);

  useEffect(() => () => {
    geometry.dispose();
    solidMaterial.dispose();
    dashedMaterial.dispose();
  }, [geometry, solidMaterial, dashedMaterial]);

  useFrame(() => {
    const globe = globeRef.current;
    if (!globe) return;

    rayCaster.set(points[0], rayDirection);
    const isOccluded = rayCaster.intersectObject(globe, true).length > 0;
    if (solidLineRef.current) solidLineRef.current.visible = !isOccluded;
    if (dashedLineRef.current) dashedLineRef.current.visible = isOccluded;
  });

  return (
    <Select enabled>
      <primitive object={solidLine} ref={solidLineRef} />
      <primitive object={dashedLine} ref={dashedLineRef} />
    </Select>
  )
}

export default StarLine