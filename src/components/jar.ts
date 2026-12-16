import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function renderJar(
  canvas: HTMLCanvasElement,
  id: string,
  angle: { current: number },
  open: { current: boolean },
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  const room = new RoomEnvironment(),
    pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.52;
  pmrem.dispose();
  room.dispose();
  const jar = new THREE.Group(),
    cap = new THREE.Group();
  scene.add(jar);
  jar.add(cap);
  const [shade, title, sub] =
    id === "nila-bleu"
      ? ["#203d90", "NILA BLEU", "MINERAL POWDER"]
      : id === "ghassoul"
        ? ["#a18468", "GHASSOUL", "NATURAL MINERAL CLAY"]
        : ["#812f20", "AKER FASSI & NILA", "NATURAL BODY SCRUB"];
  const brass = new THREE.MeshStandardMaterial({
    color: 0xe3b668,
    metalness: 0.89,
    roughness: 0.22,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xfffff8,
    transparent: true,
    opacity: 0.12,
    roughness: 0.08,
    clearcoat: 1,
    depthWrite: false,
  });
  // Vary the surface relief without downloading remote textures.
  const grains = new Uint8Array(256 * 256);
  for (let i = 0; i < grains.length; i++)
    grains[i] = (Math.imul(i + 37, 2654435761) >>> 16) & 255;
  const bump = new THREE.DataTexture(grains, 256, 256, THREE.RedFormat);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4, 2);
  bump.needsUpdate = true;
  const powder = new THREE.MeshStandardMaterial({
    color: shade,
    roughness: id === "aker-fassi-nila" ? 0.35 : 0.86,
    bumpMap: bump,
    bumpScale: 0.012,
  });
  function shape(
    parent: THREE.Group,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    y: number,
  ) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    parent.add(mesh);
    return mesh;
  }
  function tube(
    parent: THREE.Group,
    r: number,
    h: number,
    y: number,
    m: THREE.Material,
  ) {
    return shape(parent, new THREE.CylinderGeometry(r, r, h, 96), m, y);
  }
  function ring(
    parent: THREE.Group,
    r: number,
    h: number,
    y: number,
    m: THREE.Material,
  ) {
    shape(parent, new THREE.TorusGeometry(r, h, 12, 96), m, y).rotation.x =
      Math.PI / 2;
  }
  tube(jar, 0.92, 1.6, -0.16, powder);
  shape(
    jar,
    new THREE.CylinderGeometry(0.98, 0.98, 1.8, 96, 1, true),
    glass,
    -0.17,
  );
  const edge = glass.clone();
  edge.opacity = 0.36;
  ring(jar, 0.935, 0.046, -0.986, edge);
  ring(jar, 0.922, 0.058, 0.69, edge);
  ring(jar, 0.91, 0.074, -1.03, glass);
  ring(jar, 0.912, 0.052, 0.73, glass);
  for (let i = 0; i < 3; i++) ring(jar, 0.94, 0.024, 0.77 + i * 0.05, glass);
  const granules = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1),
    powder,
    1700,
  );
  const point = new THREE.Object3D(),
    color = new THREE.Color();
  let seed = 17;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < granules.count; i++) {
    const a = random() * Math.PI * 2,
      r = i < 800 ? Math.sqrt(random()) * 0.87 : 0.895;
    point.position.set(
      r * Math.cos(a),
      i < 800 ? 0.63 + 0.087 * (1 - r) : random() * 1.52 - 0.93,
      r * Math.sin(a),
    );
    point.rotation.set(a, random(), random());
    const radius = 0.031 + random() * 0.037;
    point.scale.set(
      radius,
      id === "ghassoul" ? radius * 0.47 : radius,
      id === "nila-bleu" ? radius * 1.38 : radius,
    );
    point.updateMatrix();
    granules.setMatrixAt(i, point.matrix);
    granules.setColorAt(i, color.setScalar(0.46 + random() * 0.82));
  }
  jar.add(granules);
  const paper = document.createElement("canvas");
  paper.width = 2048;
  paper.height = 336;
  const ctx = paper.getContext("2d")!;
  ctx.fillStyle = "#f7edd9";
  ctx.fillRect(0, 0, 2048, 336);
  ctx.fillStyle = "#10535b";
  for (let x = 0; x < 2048; x += 48)
    for (let y = 0; y < 360; y += 48) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-15, -15, 30, 30);
      ctx.fillStyle = "#bc9155";
      ctx.fillRect(-8, -8, 16, 16);
      ctx.restore();
    }
  for (const x of [512, 1536]) {
    ctx.fillStyle = "#fff7e5";
    ctx.fillRect(x - 298, 6, 596, 324);
    ctx.strokeStyle = "#b78648";
    ctx.lineWidth = 4;
    ctx.strokeRect(x - 294, 10, 588, 316);
    ctx.textAlign = "center";
    ctx.fillStyle = "#342719";
    ctx.strokeStyle = "#453627";
    ctx.lineWidth = 2;
    ctx.save();
    ctx.translate(x, 34);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-8, -15, 16, 30);
    }
    ctx.restore();
    ctx.font = "36px Georgia,serif";
    ctx.fillText("M A R R A K I S S É", x, 91);
    ctx.font = "52px Georgia,serif";
    ctx.fillStyle = "#164d51";
    ctx.fillText(title, x, 200, 530);
    ctx.font = "20px sans-serif";
    ctx.fillText(sub, x, 266);
  }
  const label = new THREE.CanvasTexture(paper);
  label.colorSpace = THREE.SRGBColorSpace;
  label.anisotropy = 4;
  const sleeve = shape(
    jar,
    new THREE.CylinderGeometry(0.986, 0.986, 0.97, 128, 1, true),
    new THREE.MeshStandardMaterial({
      map: label,
      roughness: 0.93,
      envMapIntensity: 0.72,
    }),
    -0.14,
  );
  sleeve.rotation.y = Math.PI / 2;
  tube(cap, 0.99, 0.36, 0.965, brass);
  ring(cap, 0.976, 0.024, 0.791, brass);
  ring(cap, 0.971, 0.025, 1.14, brass);
  ring(cap, 0.886, 0.009, 1.148, brass);
  ring(cap, 0.86, 0.006, 1.148, brass);
  const liner = new THREE.MeshStandardMaterial({
    color: 0x926332,
    metalness: 0.7,
    roughness: 0.44,
  });
  tube(cap, 0.955, 0.019, 0.78, liner);
  ring(cap, 0.907, 0.014, 0.77, brass);
  const grooves = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.013, 0.103, 0.012),
    brass,
    192,
  );
  for (let i = 0; i < 192; i++) {
    const a = (i * Math.PI) / 96;
    point.position.set(0.991 * Math.sin(a), 1.064, 0.991 * Math.cos(a));
    point.rotation.set(0, a, 0);
    point.scale.setScalar(1);
    point.updateMatrix();
    grooves.setMatrixAt(i, point.matrix);
  }
  cap.add(grooves);
  const key = new THREE.DirectionalLight(0xffe5c0, 1.25);
  key.position.set(4, 6, 4);
  scene.add(key);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    frame = 0,
    raise = 0,
    drag: number | null = null;
  function draw() {
    frame = 0;
    if (!visible) return;
    const factor = motion.matches ? 1 : 0.13;
    raise += ((open.current ? 1 : 0) - raise) * factor;
    jar.rotation.y += (angle.current - jar.rotation.y) * factor;
    const lift = Math.max(0, (raise - 0.24) / 0.76);
    cap.position.y = 0.055 * raise + lift;
    cap.rotation.z = lift * 0.085;
    cap.position.x = lift * 0.105;
    cap.rotation.y = Math.min(1, raise / 0.47) * Math.PI * 1.6;
    jar.position.y = -raise * 0.39;
    camera.position.set(0, 1.3 + raise * 2.8, 6 + raise * 0.6);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if (
      Math.abs(raise - Number(open.current)) > 0.001 ||
      Math.abs(jar.rotation.y - angle.current) > 0.001
    )
      wake();
  }
  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!h || !w) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  });
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  observer.observe(canvas);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = e.clientX;
  };
  canvas.onpointermove = (e) => {
    if (drag !== null) {
      angle.current += (e.clientX - drag) * 0.015;
      drag = e.clientX;
      wake();
    } else if (e.pointerType === "mouse" && !motion.matches) {
      jar.rotation.x = (e.offsetY / canvas.clientHeight - 0.5) * 0.22;
      wake();
    }
  };
  canvas.onlostpointercapture = () => {
    drag = null;
  };
  const controls = canvas.closest(".atelier")!;
  controls.addEventListener("click", wake);
  controls.addEventListener("keydown", wake);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    controls.removeEventListener("click", wake);
    controls.removeEventListener("keydown", wake);
    canvas.onpointerdown =
      canvas.onpointermove =
      canvas.onlostpointercapture =
        null;
    jar.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        obj.material.dispose();
        if (obj instanceof THREE.InstancedMesh) obj.dispose();
      }
    });
    bump.dispose();
    label.dispose();
    env.dispose();
    renderer.dispose();
  };
}
