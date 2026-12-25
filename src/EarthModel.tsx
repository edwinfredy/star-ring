import earthUrl from "./assets/3d/Earth.glb?url";
import placeholderUrl from "./assets/3d/Earth_mesh_only.glb?url";
import { useMemo, useEffect, useState, forwardRef } from "react";
import { Html, useGLTF } from "@react-three/drei";
import { Box3, Vector3, Group, Mesh, MeshStandardMaterial} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const EarthModel = forwardRef<Group>((_, ref) => {
  // Load lightweight geometry.
  const { scene: placeholderScene } = useGLTF(placeholderUrl);
  const placeholderMaterial = useMemo(() => new MeshStandardMaterial({
    color: "#030939",
    roughness: 1,
  }), []);

  // Store full model once it loads.
  const [fullScene, setFullScene] = useState<Group | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => () => placeholderMaterial.dispose(), [placeholderMaterial]);

  useEffect(() => {
    const loader = new GLTFLoader();
    let active = true;

    loader.load(
      earthUrl, 
      (gltf) => {
        if (active) {
          setFullScene(gltf.scene);
        }
      },
      undefined,
      (error) => {
        console.error("Failed to load Earth GLB:", error);
        if (active) {
          setLoadFailed(true);
        }
      }
    );

    return () => {active = false;};
  }, []);

  // Model placeholder mesh.
  const model = useMemo(() => {
    const isPlaceholder = !fullScene;
    const source = fullScene ?? placeholderScene;

    const clone = source.clone(true);

    // Placeholder material.
    if (isPlaceholder) {
      clone.traverse((object) => {
        if ((object as Mesh).isMesh) {
          (object as Mesh).material = placeholderMaterial;
        }
      });
    }

    // Normalize model dimensions.
    const bounds = new Box3().setFromObject(clone);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    const maxDimension = Math.max(size.x, size.y, size.z);
    if (maxDimension > 0) {
      const scale = 2 / maxDimension;

      clone.scale.setScalar(scale);
      clone.position.copy(center).multiplyScalar(-scale);
    }
    return clone;
  }, [fullScene, placeholderMaterial, placeholderScene]);

  return (
    <>
      <primitive object={model} ref={ref} />
      {!fullScene && (
        <Html position={[0, 1.5, 0]} center>
          <div className="earth-model-status" role={loadFailed ? "alert" : "status"}>
            {!loadFailed && <span className="earth-loading-spinner" aria-hidden="true" />}
            {loadFailed
              ? "Detailed Earth failed to load. Showing simplified Earth."
              : "Loading Earth..."}
          </div>
        </Html>
      )}
    </>
  );
});

EarthModel.displayName = "EarthModel";
export default EarthModel;
