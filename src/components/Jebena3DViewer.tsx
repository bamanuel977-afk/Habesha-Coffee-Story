import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, X } from 'lucide-react';

type ClayFinish = 'obsidian' | 'terracotta' | 'basalt';
type CameraPreset = 'table' | 'jebena' | 'finjal';

interface EquipmentInfo {
  id: string;
  name: string;
  amharic: string;
  description: string;
  craftNote: string;
}

const EQUIPMENT_DETAILS: Record<string, EquipmentInfo> = {
  jebena: {
    id: 'jebena',
    name: 'Traditional Black Clay Jebena',
    amharic: 'ጀበና',
    description:
      'Hand-coiled and burnished clay brewing vessel with a spherical base for gentle heat circulation and a long narrow neck that clarifies grounds during the pour.',
    craftNote: 'Never washed with detergent; seasoned exclusively with fresh highland coffee.',
  },
  finjal: {
    id: 'finjal',
    name: 'Porcelain Finjal Cups',
    amharic: 'ሲኒ / ፊንጃል',
    description:
      'Small handleless ceremonial cups held delicately between thumb and fingertips so guests feel the warmth of Abol, Tona, and Baraka pours.',
    craftNote: 'Filled continuously from height in one unbroken arc without spilling.',
  },
  rekebot: {
    id: 'rekebot',
    name: 'Carved Walnut Rekebot Tray',
    amharic: 'ረከቦት',
    description:
      'Low elevated wooden serving box that stages the porcelain finjal cups, sugar bowl, and roasted coffee platter at the center of the ceremony.',
    craftNote: 'Rested atop freshly scattered green ketema grass symbolizing renewal.',
  },
  incense: {
    id: 'incense',
    name: 'Etan Frankincense Burner',
    amharic: 'ማጨሻ',
    description:
      'Clay charcoal censer burning aromatic Ethiopian frankincense and myrrh resin, welcoming guests and framing the sensory atmosphere before the first roast.',
    craftNote: 'Smoke rises gently alongside the aroma of freshly pan-roasted beans.',
  },
};

const FINISH_COLORS: Record<ClayFinish, { hex: string; roughness: number; clearcoat: number; label: string }> = {
  obsidian: { hex: '#1d1612', roughness: 0.36, clearcoat: 0.45, label: 'Burnished Black Clay' },
  terracotta: { hex: '#6c3824', roughness: 0.62, clearcoat: 0.15, label: 'Highland Terracotta' },
  basalt: { hex: '#342c28', roughness: 0.55, clearcoat: 0.25, label: 'Matte Basalt Clay' },
};

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  table: { pos: [3.2, 2.35, 3.8], target: [0, 0.72, 0], label: 'Ceremony Table' },
  jebena: { pos: [1.9, 1.85, 2.2], target: [0.45, 1.05, 0], label: 'Inspect Jebena' },
  finjal: { pos: [-1.8, 1.25, 2.1], target: [-0.72, 0.38, 0.25], label: 'Finjal Rim' },
};

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const Jebena3DViewer: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [finish, setFinish] = useState<ClayFinish>('obsidian');
  const [preset, setPreset] = useState<CameraPreset>('table');
  const [pouring, setPouring] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [selectedPart, setSelectedPart] = useState<EquipmentInfo | null>(null);

  const stateRef = useRef({
    finish,
    preset,
    pouring,
    cameraTransition: null as {
      pos: THREE.Vector3;
      target: THREE.Vector3;
    } | null,
  });

  stateRef.current.finish = finish;
  stateRef.current.pouring = pouring;

  const triggerPreset = (next: CameraPreset) => {
    setPreset(next);
    const cfg = CAMERA_PRESETS[next];
    stateRef.current.cameraTransition = {
      pos: new THREE.Vector3(...cfg.pos),
      target: new THREE.Vector3(...cfg.target),
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 900;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1B120C');
    scene.fog = new THREE.FogExp2('#1B120C', 0.055);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.table.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.table.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.0;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.addEventListener('start', () => {
      stateRef.current.cameraTransition = null;
    });

    // 3-point warm/cool studio lighting
    scene.add(new THREE.HemisphereLight('#d6e2f0', '#3a2214', 0.8));
    const keyLight = new THREE.DirectionalLight('#ffdfb0', 2.4);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#D7B98A', 2.8, 12);
    rimLight.position.set(-3.2, 2.8, -2.5);
    scene.add(rimLight);

    // Subtle stone studio floor + soft grounded shadow plane
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(7, 7, 0.1, 48),
      new THREE.MeshStandardMaterial({ color: '#241810', roughness: 0.85, metalness: 0.04 })
    );
    floor.position.y = -0.05;
    floor.receiveShadow = true;
    scene.add(floor);

    // Clickable interactive parts container (raycast layer 1)
    const clickableMeshes: THREE.Object3D[] = [];
    const tagPart = (mesh: THREE.Object3D, partKey: string) => {
      mesh.userData.partKey = partKey;
      mesh.layers.enable(1);
      clickableMeshes.push(mesh);
    };

    // 1. Carved Walnut Rekebot Tray
    const rekebotGroup = new THREE.Group();
    const walnutMat = new THREE.MeshStandardMaterial({
      color: '#3a2315',
      roughness: 0.6,
      metalness: 0.06,
    });
    const trayTop = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 1.9), walnutMat);
    trayTop.position.set(-0.15, 0.08, 0.1);
    trayTop.receiveShadow = true;
    trayTop.castShadow = true;
    tagPart(trayTop, 'rekebot');
    rekebotGroup.add(trayTop);

    const brassTrim = new THREE.Mesh(
      new THREE.BoxGeometry(2.74, 0.03, 1.94),
      new THREE.MeshPhysicalMaterial({ color: '#D7B98A', roughness: 0.28, metalness: 0.88 })
    );
    brassTrim.position.set(-0.15, 0.145, 0.1);
    rekebotGroup.add(brassTrim);
    scene.add(rekebotGroup);

    // 2. Woven Matot Ring
    const matot = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.07, 14, 36),
      new THREE.MeshStandardMaterial({ color: '#9c7342', roughness: 0.9 })
    );
    matot.rotation.x = Math.PI / 2;
    matot.position.set(0.55, 0.2, 0.0);
    scene.add(matot);

    // 3. Composite Handcrafted Black Clay Jebena
    const clayMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(FINISH_COLORS.obsidian.hex),
      roughness: FINISH_COLORS.obsidian.roughness,
      metalness: 0.08,
      clearcoat: FINISH_COLORS.obsidian.clearcoat,
      clearcoatRoughness: 0.4,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: '#D7B98A',
      roughness: 0.22,
      metalness: 0.9,
    });

    const jebenaGroup = new THREE.Group();
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.28, 0.02),
      new THREE.Vector2(0.56, 0.2),
      new THREE.Vector2(0.68, 0.5),
      new THREE.Vector2(0.56, 0.84),
      new THREE.Vector2(0.26, 1.12),
      new THREE.Vector2(0.16, 1.52),
      new THREE.Vector2(0.24, 1.98),
      new THREE.Vector2(0.19, 2.02),
      new THREE.Vector2(0.13, 1.8),
    ];
    const jebenaBody = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), clayMat);
    jebenaBody.castShadow = true;
    tagPart(jebenaBody, 'jebena');
    jebenaGroup.add(jebenaBody);

    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.52, 0.6, 0),
      new THREE.Vector3(-0.84, 0.84, 0),
      new THREE.Vector3(-1.05, 1.18, 0),
    ]);
    const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 24, 0.072, 14, false), clayMat);
    spout.castShadow = true;
    tagPart(spout, 'jebena');
    jebenaGroup.add(spout);

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.54, 0.64, 0),
      new THREE.Vector3(0.92, 0.98, 0),
      new THREE.Vector3(0.84, 1.5, 0),
      new THREE.Vector3(0.2, 1.76, 0),
    ]);
    const handle = new THREE.Mesh(
      new THREE.TubeGeometry(handleCurve, 28, 0.058, 14, false),
      clayMat
    );
    handle.castShadow = true;
    tagPart(handle, 'jebena');
    jebenaGroup.add(handle);

    const neckGold = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.015, 12, 36), goldMat);
    neckGold.rotation.x = Math.PI / 2;
    neckGold.position.y = 1.55;
    jebenaGroup.add(neckGold);

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.14, 0.28, 24),
      new THREE.MeshStandardMaterial({ color: '#a58456', roughness: 0.92 })
    );
    lid.position.y = 2.05;
    jebenaGroup.add(lid);

    jebenaGroup.position.set(0.55, 0.22, 0);
    scene.add(jebenaGroup);

    // 4. Four Porcelain Gold-Rimmed Finjal Cups
    const porcelainMat = new THREE.MeshPhysicalMaterial({
      color: '#F7F3EA',
      roughness: 0.15,
      clearcoat: 0.9,
    });
    const coffeeMat = new THREE.MeshPhysicalMaterial({
      color: '#1b0d06',
      roughness: 0.08,
      clearcoat: 1.0,
    });
    const finjalCoords: Array<[number, number]> = [
      [-0.74, 0.12],
      [-0.74, 0.72],
      [-0.22, 0.68],
      [-1.18, 0.45],
    ];
    let primaryLiquid: THREE.Mesh | null = null;
    finjalCoords.forEach(([x, z], idx) => {
      const fGroup = new THREE.Group();
      const cupGeo = new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.14, 0),
          new THREE.Vector2(0.28, 0.22),
          new THREE.Vector2(0.32, 0.4),
          new THREE.Vector2(0.28, 0.4),
          new THREE.Vector2(0.12, 0.06),
          new THREE.Vector2(0, 0.05),
        ],
        32
      );
      const cup = new THREE.Mesh(cupGeo, porcelainMat);
      cup.castShadow = true;
      tagPart(cup, 'finjal');
      fGroup.add(cup);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.011, 10, 32), goldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.4;
      fGroup.add(rim);

      const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.03, 24), coffeeMat);
      liq.position.y = idx === 0 ? 0.14 : 0.31;
      if (idx === 0) primaryLiquid = liq;
      fGroup.add(liq);

      fGroup.position.set(x, 0.15, z);
      scene.add(fGroup);
    });

    // 5. Etan Frankincense Burner
    const censerGroup = new THREE.Group();
    const censerBody = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.19, 0),
          new THREE.Vector2(0.1, 0.22),
          new THREE.Vector2(0.26, 0.42),
          new THREE.Vector2(0.22, 0.44),
          new THREE.Vector2(0.08, 0.34),
          new THREE.Vector2(0, 0.33),
        ],
        28
      ),
      new THREE.MeshStandardMaterial({ color: '#3b2419', roughness: 0.75 })
    );
    censerBody.castShadow = true;
    tagPart(censerBody, 'incense');
    censerGroup.add(censerBody);

    const ember = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 12),
      new THREE.MeshStandardMaterial({
        color: '#4a1b0d',
        emissive: '#c44a14',
        emissiveIntensity: 1.4,
        roughness: 0.9,
      })
    );
    ember.position.y = 0.37;
    ember.scale.set(1, 0.45, 1);
    censerGroup.add(ember);
    censerGroup.position.set(-0.98, 0.15, -0.52);
    scene.add(censerGroup);

    // Coffee Pour Stream Mesh
    const streamMat = new THREE.MeshPhysicalMaterial({
      color: '#1c0c05',
      roughness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0,
    });
    const streamCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.34, 1.42, 0.04),
      new THREE.Vector3(-0.7, 1.05, 0.09),
      new THREE.Vector3(-0.74, 0.34, 0.12)
    );
    const streamMesh = new THREE.Mesh(new THREE.TubeGeometry(streamCurve, 20, 0.025, 10, false), streamMat);
    streamMesh.visible = false;
    scene.add(streamMesh);

    // Raycaster for interactive equipment inspection
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore orbit drags
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const key = hits[0].object.userData.partKey as string;
        if (key && EQUIPMENT_DETAILS[key]) {
          setSelectedPart(EQUIPMENT_DETAILS[key]);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const nw = container.clientWidth || 800;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let pourAnim = 0;
    const targetColor = new THREE.Color();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);

      // Update clay finish smoothly
      const fCfg = FINISH_COLORS[stateRef.current.finish];
      targetColor.set(fCfg.hex);
      clayMat.color.lerp(targetColor, Math.min(1, dt * 6));
      clayMat.roughness = THREE.MathUtils.damp(clayMat.roughness, fCfg.roughness, 6, dt);
      clayMat.clearcoat = THREE.MathUtils.damp(clayMat.clearcoat, fCfg.clearcoat, 6, dt);

      // Smooth pour animation toggle
      pourAnim = THREE.MathUtils.damp(pourAnim, stateRef.current.pouring ? 1 : 0, 4.2, dt);
      jebenaGroup.position.y = 0.22 + pourAnim * 0.72;
      jebenaGroup.position.x = 0.55 - pourAnim * 0.24;
      jebenaGroup.rotation.z = pourAnim * 0.62;
      streamMesh.visible = pourAnim > 0.62;
      streamMat.opacity = THREE.MathUtils.clamp((pourAnim - 0.62) * 2.6, 0, 0.92);
      if (primaryLiquid) {
        primaryLiquid.position.y = 0.14 + pourAnim * 0.18;
      }

      // Smooth camera preset damping
      if (stateRef.current.cameraTransition) {
        const t = stateRef.current.cameraTransition;
        camera.position.lerp(t.pos, Math.min(1, dt * 5));
        controls.target.lerp(t.target, Math.min(1, dt * 5));
        if (camera.position.distanceTo(t.pos) < 0.03) {
          stateRef.current.cameraTransition = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative h-[540px] w-full overflow-hidden border border-[#D7B98A]/25 bg-[#1B120C] sm:h-[600px]">
      {/* Dedicated empty WebGL mount container */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Minimal Top-Left Hint (unobtrusive, no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-5 left-5 bg-[#21170F]/90 px-4 py-2.5 border border-[#D7B98A]/25">
        <p className="text-xs tracking-[0.16em] uppercase text-[#D7B98A]">Interactive 3D Studio</p>
        <p className="mt-0.5 text-xs text-[#E3D8C7]">
          Drag to orbit · Scroll to zoom · Click any vessel to inspect
        </p>
      </div>

      {/* Equipment Information Modal Popup when user clicks a 3D vessel */}
      {selectedPart && (
        <div className="absolute top-5 right-5 z-20 w-80 max-w-[calc(100%-2.5rem)] border border-[#D7B98A]/40 bg-[#21170F]/95 p-5 text-[#F4EFE5] shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#D7B98A]">{selectedPart.amharic}</p>
              <h4 className="font-serif text-xl font-semibold text-[#F4EFE5]">
                {selectedPart.name}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPart(null)}
              aria-label="Close vessel details"
              className="p-1 text-[#E3D8C7] hover:text-[#D7B98A] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#E3D8C7]">
            {selectedPart.description}
          </p>
          <p className="mt-3 border-t border-[#D7B98A]/20 pt-3 text-xs text-[#D7B98A]">
            {selectedPart.craftNote}
          </p>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-4 left-1/2 z-10 w-[min(860px,94%)] -translate-x-1/2">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="inline-flex items-center gap-1.5 border border-b-0 border-[#D7B98A]/30 bg-[#21170F]/95 px-3.5 py-1 text-xs font-medium text-[#D7B98A] hover:text-[#F4EFE5] cursor-pointer whitespace-nowrap shrink-0"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Show 3D Controls
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                Hide Controls
              </>
            )}
          </button>
        </div>

        {!dockCollapsed && (
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#D7B98A]/30 bg-[#21170F]/95 px-4 py-3 text-xs text-[#F4EFE5]">
            {/* Pour Animation Action */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPouring((p) => !p)}
                className={`px-3.5 py-2 font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  pouring
                    ? 'bg-[#D7B98A] text-[#21170F]'
                    : 'border border-[#D7B98A]/50 text-[#F4EFE5] hover:bg-[#3D281B]'
                }`}
              >
                {pouring ? 'Rest Jebena' : 'Pour Buna'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPouring(false);
                  triggerPreset('table');
                }}
                title="Reset View"
                className="border border-[#D7B98A]/30 p-2 text-[#E3D8C7] hover:border-[#D7B98A] hover:text-[#D7B98A] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Clay Finish Swatches */}
            <div className="flex items-center gap-2">
              <span className="text-[#E3D8C7]/70 whitespace-nowrap">Clay Finish:</span>
              {(Object.keys(FINISH_COLORS) as ClayFinish[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFinish(key)}
                  className={`px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    finish === key
                      ? 'bg-[#3D281B] text-[#D7B98A] border border-[#D7B98A]'
                      : 'border border-transparent text-[#E3D8C7]/80 hover:text-[#F4EFE5]'
                  }`}
                >
                  {FINISH_COLORS[key].label.split(' ')[0]}
                </button>
              ))}
            </div>

            {/* Camera View Presets */}
            <div className="flex items-center gap-1.5">
              {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => triggerPreset(key)}
                  className={`px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    preset === key
                      ? 'bg-[#D7B98A]/20 text-[#D7B98A]'
                      : 'text-[#E3D8C7]/75 hover:text-[#F4EFE5]'
                  }`}
                >
                  {CAMERA_PRESETS[key].label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
