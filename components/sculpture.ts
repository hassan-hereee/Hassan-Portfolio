import * as THREE from "three";

export function buildSculpture(el: HTMLElement) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "low-power" });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-11, 11, 9, -9, 0.1, 100);
  camera.position.set(0, 0, 35);
  const geometry = new THREE.BoxGeometry(0.89, 0.89, 0.89);
  const material = new THREE.MeshStandardMaterial({ metalness: 0.38, roughness: 0.44 });
  const blocks: THREE.Vector3[] = [];
  for (let y = -5; y <= 5; y++)
    for (let x = -8; x <= 8; x++) {
      if (x < -5 || (x >= -1 && x <= 1) || x > 4 || (Math.abs(y) <= 1 && x <= 0))
        blocks.push(new THREE.Vector3(x + 0.16 * y, y, 0));
    }
  const mesh = new THREE.InstancedMesh(geometry, material, blocks.length);
  mesh.frustumCulled = false;
  const dummy = new THREE.Object3D();
  blocks.forEach((v, i) => mesh.setColorAt(i, new THREE.Color(v.x > 3 ? "#c8ff00" : "#eceee8")));
  const key = new THREE.DirectionalLight(0xf8fff5, 3.7);
  key.position.set(4, 6, 7);
  const edge = new THREE.DirectionalLight(0xc8ff00, 4);
  edge.position.set(-5, 1, -3);
  scene.add(mesh, key, edge, new THREE.AmbientLight(0xd1d6ef, 1.18));
  el.appendChild(renderer.domElement);
  let progress = 0,
    rotation = 0,
    tilt = 0;
  const lattice = new THREE.Vector3(),
    market = new THREE.Vector3();
  function draw(t: number) {
    progress = t;
    const step = THREE.MathUtils.smoothstep(t, 0.32, 0.59);
    const finish = THREE.MathUtils.smoothstep(t, 0.68, 1);
    blocks.forEach((p, i) => {
      const col = i % 13,
        row = Math.floor(i / 13);
      lattice.set(
        ((i % 5) - 2) * 2.35,
        ((Math.floor(i / 5) % 5) - 2) * 2.35,
        (Math.floor(i / 25) - 2) * 2.35,
      );
      market.set((col - 6) * 1.34, row * 0.56 + Math.sin(col * 0.86) * 1.6 + col * 0.56 - 6, 0);
      dummy.position.copy(p).lerp(lattice, step).lerp(market, finish);
      dummy.scale.set(1, 1 - 0.4 * finish, 2.25 - 1.25 * step);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.rotation.set(0.12 + tilt + 0.54 * Math.sin(t * Math.PI), -0.5 + t * 1.36 + Math.sin(t*Math.PI)*.84 + rotation, -.15*Math.sin(t*Math.PI));
    renderer.render(scene, camera);
  }
  const resize = new ResizeObserver(() => {
    renderer.setSize(el.clientWidth, el.clientHeight);
    draw(progress);
  });
  const move = (e: PointerEvent) => {
    rotation = e.offsetX / el.clientWidth - 0.5;
    tilt = e.offsetY / el.clientHeight - 0.5;
    draw(progress);
  };
  const leave = () => {
    rotation = tilt = 0;
    draw(progress);
  };
  renderer.setSize(el.clientWidth, el.clientHeight);
  resize.observe(el);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  return {
    draw,
    dispose() {
      resize.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      geometry.dispose();
      material.dispose();
      mesh.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
