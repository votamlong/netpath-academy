import * as THREE from 'three';
import type { DesignStageKey, ScenarioId, TopologyChoices } from '../../../utils/networkTopology';

export interface PacketPathSpec {
  curve: THREE.CatmullRomCurve3;
  color: number;
  speed: number;
  dropsMidway: boolean;
  staggerOffset: number;
}

export interface LabelAnchor {
  id: string;
  stageKey: DesignStageKey | 'info';
  title: string;
  sub?: string;
  position: THREE.Vector3;
}

export interface BuiltSceneData {
  root: THREE.Group;
  packetPaths: PacketPathSpec[];
  anchors: LabelAnchor[];
  blinkingLights: THREE.Mesh[];
  wifiRings: THREE.Mesh[];
  cameraDefaultPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  color: number,
  x: number,
  y: number,
  z: number,
  opts: { emissive?: number; emissiveIntensity?: number; opacity?: number; metalness?: number; roughness?: number } = {},
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.45,
    metalness: opts.metalness ?? 0.2,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: (opts.opacity ?? 1) < 1,
    opacity: opts.opacity ?? 1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function createWorkstation(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  screenColor: number,
  isTeacher = false,
) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);

  // Desk top & legs
  const deskW = isTeacher ? 1.8 : 1.15;
  const deskD = isTeacher ? 0.9 : 0.68;
  addBox(grp, deskW, 0.08, deskD, isTeacher ? 0x92400e : 0xb45309, 0, 0.52, 0);
  addBox(grp, 0.06, 0.52, 0.06, 0x334155, -deskW / 2 + 0.08, 0.26, -deskD / 2 + 0.08);
  addBox(grp, 0.06, 0.52, 0.06, 0x334155, deskW / 2 - 0.08, 0.26, -deskD / 2 + 0.08);
  addBox(grp, 0.06, 0.52, 0.06, 0x334155, -deskW / 2 + 0.08, 0.26, deskD / 2 - 0.08);
  addBox(grp, 0.06, 0.52, 0.06, 0x334155, deskW / 2 - 0.08, 0.26, deskD / 2 - 0.08);

  // Monitor stand + LCD panel + glowing display
  addBox(grp, 0.14, 0.12, 0.14, 0x1e293b, 0, 0.62, -0.08);
  addBox(grp, isTeacher ? 0.85 : 0.62, isTeacher ? 0.5 : 0.4, 0.05, 0x0f172a, 0, 0.86, -0.1);
  addBox(grp, isTeacher ? 0.78 : 0.56, isTeacher ? 0.43 : 0.34, 0.02, screenColor, 0, 0.86, -0.07, {
    emissive: screenColor,
    emissiveIntensity: 0.75,
  });

  // Keyboard & Mouse
  addBox(grp, 0.42, 0.02, 0.14, 0x1e293b, -0.05, 0.57, 0.14);
  addBox(grp, 0.07, 0.025, 0.11, 0x475569, 0.28, 0.57, 0.14);

  // PC Tower next to monitor
  addBox(grp, 0.18, 0.42, 0.38, 0x1e293b, deskW / 2 - 0.16, 0.77, -0.04, { metalness: 0.5 });
  addBox(grp, 0.04, 0.04, 0.02, 0x22c55e, deskW / 2 - 0.16, 0.88, 0.16, {
    emissive: 0x22c55e,
    emissiveIntensity: 1,
  });

  // Chair block in front
  addBox(grp, 0.42, 0.06, 0.4, 0x0284c7, 0, 0.36, deskD / 2 + 0.22);
  addBox(grp, 0.42, 0.36, 0.06, 0x0369a1, 0, 0.55, deskD / 2 + 0.4);

  parent.add(grp);
}

function createServerRack(
  parent: THREE.Object3D,
  blinkingLights: THREE.Mesh[],
  x: number,
  y: number,
  z: number,
  opts: { isEnterprise: boolean; hasFirewall: boolean; blinkColor: number },
) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);

  const rackH = opts.isEnterprise ? 2.6 : 1.5;
  const rackW = 1.1;
  const rackD = 0.95;

  // Main metallic cabinet frame
  addBox(grp, rackW, rackH, rackD, 0x0f172a, 0, rackH / 2, 0, { metalness: 0.75, roughness: 0.3 });
  // Cyan glass front trim
  addBox(grp, rackW - 0.12, rackH - 0.14, 0.03, 0x0284c7, 0, rackH / 2, rackD / 2 + 0.01, {
    opacity: 0.22,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.25,
  });

  // Rack blades (Modem / Router / Switch / Firewall)
  const bladeCount = opts.isEnterprise ? 5 : 2;
  for (let i = 0; i < bladeCount; i += 1) {
    const by = 0.35 + i * 0.42;
    const bladeColor = i === bladeCount - 1 && opts.hasFirewall ? 0xf59e0b : 0x334155;
    addBox(grp, rackW - 0.18, 0.24, rackD - 0.12, bladeColor, 0, by, 0.04, { metalness: 0.6 });
    // Port LEDs across front
    for (let l = 0; l < 5; l += 1) {
      const led = addBox(
        grp,
        0.06,
        0.04,
        0.03,
        opts.blinkColor,
        -0.3 + l * 0.15,
        by,
        rackD / 2 - 0.02,
        { emissive: opts.blinkColor, emissiveIntensity: 1.2 },
      );
      blinkingLights.push(led);
    }
  }

  // Dual antennas if router/modem inside
  addBox(grp, 0.04, 0.42, 0.04, 0x64748b, -0.35, rackH + 0.18, -0.2);
  addBox(grp, 0.04, 0.42, 0.04, 0x64748b, 0.35, rackH + 0.18, -0.2);

  parent.add(grp);
}

function createCeilingAP(
  parent: THREE.Object3D,
  wifiRings: THREE.Mesh[],
  x: number,
  y: number,
  z: number,
  activeColor: number,
) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);

  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.42, 0.12, 24),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }),
  );
  grp.add(disc);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.03, 12, 32),
    new THREE.MeshStandardMaterial({ color: activeColor, emissive: activeColor, emissiveIntensity: 1.1 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.06;
  grp.add(ring);

  // Pulsing radio wave ring
  const pulseGeo = new THREE.TorusGeometry(0.65, 0.025, 10, 36);
  const pulseMat = new THREE.MeshBasicMaterial({ color: activeColor, transparent: true, opacity: 0.55 });
  const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
  pulseMesh.rotation.x = Math.PI / 2;
  pulseMesh.position.y = -0.2;
  grp.add(pulseMesh);
  wifiRings.push(pulseMesh);

  parent.add(grp);
}

function createIspCloud(parent: THREE.Object3D, x: number, y: number, z: number, labelColor = 0x38bdf8) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);

  const parts: [number, number, number, number][] = [
    [0, 0, 0, 0.72],
    [-0.58, -0.1, 0.1, 0.5],
    [0.58, -0.1, -0.05, 0.52],
    [0.15, 0.42, 0, 0.48],
  ];
  for (const [px, py, pz, r] of parts) {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(r, 20, 16),
      new THREE.MeshStandardMaterial({
        color: labelColor,
        emissive: labelColor,
        emissiveIntensity: 0.35,
        roughness: 0.3,
      }),
    );
    sphere.position.set(px, py, pz);
    grp.add(sphere);
  }
  parent.add(grp);
}

function addCableTube(
  parent: THREE.Object3D,
  points: THREE.Vector3[],
  color: number,
  radius = 0.045,
  emissive = false,
): THREE.CatmullRomCurve3 {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 32, radius, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: emissive ? color : 0x000000,
    emissiveIntensity: emissive ? 0.45 : 0,
    roughness: 0.35,
    metalness: 0.25,
  });
  const mesh = new THREE.Mesh(geo, mat);
  parent.add(mesh);
  return curve;
}

export function buildScenario3D(scenarioId: ScenarioId, choices: TopologyChoices): BuiltSceneData {
  const root = new THREE.Group();
  const packetPaths: PacketPathSpec[] = [];
  const anchors: LabelAnchor[] = [];
  const blinkingLights: THREE.Mesh[] = [];
  const wifiRings: THREE.Mesh[] = [];

  if (scenarioId === 'lab-room') {
    const goodEdge = choices.edge === 'modem-router';
    const goodDist = choices.distribution === 'switch-48p-gigabit';
    const goodCable = choices.backboneCable === 'cat6-utp';
    const goodAddr = choices.addressing === 'dhcp-plus-static-teacher';

    // Room floor slab & subtle perimeter walls
    addBox(root, 15.5, 0.35, 11.5, 0x1e293b, 0, -0.18, 0);
    addBox(root, 15.2, 0.04, 11.2, 0x0f172a, 0, 0.01, 0);
    addBox(root, 15.5, 2.6, 0.2, 0x334155, 0, 1.3, -5.65, { opacity: 0.45 });
    addBox(root, 0.2, 2.6, 11.5, 0x334155, -7.65, 1.3, 0, { opacity: 0.35 });

    // Server rack (Back-Left corner) + ISP Cloud outside wall
    const rackPos = new THREE.Vector3(-5.8, 0, -4.4);
    createServerRack(root, blinkingLights, rackPos.x, rackPos.y, rackPos.z, {
      isEnterprise: goodDist,
      hasFirewall: goodEdge,
      blinkColor: goodEdge && goodDist ? 0x22c55e : 0xf59e0b,
    });

    // If daisy-chain mini switches picked, place messy tiny boxes around room
    if (choices.distribution === 'daisy-chain-mini') {
      addBox(root, 0.45, 0.14, 0.3, 0xef4444, -2.5, 0.08, -2.2, { emissive: 0xef4444, emissiveIntensity: 0.3 });
      addBox(root, 0.45, 0.14, 0.3, 0xef4444, 1.5, 0.08, -2.2, { emissive: 0xef4444, emissiveIntensity: 0.3 });
    }

    const ispPos = new THREE.Vector3(-6.2, 4.1, -6.5);
    createIspCloud(root, ispPos.x, ispPos.y, ispPos.z, goodEdge ? 0x38bdf8 : 0xf97316);

    // Teacher podium & Printer (Front-Left)
    createWorkstation(root, -4.2, 0, 3.6, goodAddr ? 0x10b981 : 0xf59e0b, true);
    addBox(root, 0.55, 0.38, 0.45, 0xe2e8f0, -5.9, 0.72, 3.6); // Printer

    // 4 Rows x 4 Detailed Student PCs (= 16 visible stations representing 40-PC classroom)
    const rowXs = [-1.6, 0.6, 3.0, 5.2];
    const rowZs = [-3.0, -0.9, 1.2, 3.3];

    const cableColor = goodCable ? 0x06b6d4 : choices.backboneCable === 'fiber-to-pc' ? 0xf59e0b : 0xf97316;
    const cableRadius = goodCable ? 0.045 : 0.028;

    // Cable ISP -> Rack
    const ispCurve = addCableTube(
      root,
      [ispPos, new THREE.Vector3(rackPos.x, 3.0, rackPos.z - 0.5), new THREE.Vector3(rackPos.x, 1.8, rackPos.z)],
      0x38bdf8,
      0.06,
      true,
    );
    packetPaths.push({
      curve: ispCurve,
      color: goodEdge ? 0x38bdf8 : 0xef4444,
      speed: goodEdge ? 0.42 : 0.16,
      dropsMidway: !goodEdge,
      staggerOffset: 0,
    });

    // Ceiling Wi-Fi AP above classroom center
    createCeilingAP(root, wifiRings, 1.2, 4.0, -0.5, 0x38bdf8);

    // Connect Rack -> Teacher PC
    const teacherCurve = addCableTube(
      root,
      [new THREE.Vector3(rackPos.x + 0.4, 0.5, rackPos.z), new THREE.Vector3(-4.2, 0.06, 0), new THREE.Vector3(-4.2, 0.52, 3.5)],
      cableColor,
      cableRadius,
      goodCable,
    );
    packetPaths.push({
      curve: teacherCurve,
      color: goodAddr ? 0x22c55e : 0xf59e0b,
      speed: goodDist ? 0.5 : 0.22,
      dropsMidway: !goodAddr,
      staggerOffset: 0.2,
    });

    // Populate 16 detailed PCs & wire each row's cable trunk cleanly to Switch Rack!
    rowXs.forEach((rx, rIdx) => {
      const trunkCurve = addCableTube(
        root,
        [
          new THREE.Vector3(rackPos.x + 0.5, 0.45, rackPos.z + 0.2),
          new THREE.Vector3(rx, 0.05, -4.1),
          new THREE.Vector3(rx, 0.05, rowZs[rowZs.length - 1]),
        ],
        cableColor,
        cableRadius,
        goodCable,
      );

      rowZs.forEach((rz, cIdx) => {
        const pcHealthy = goodDist && goodCable && goodEdge;
        createWorkstation(root, rx, 0, rz, pcHealthy ? 0x0ea5e9 : 0xf97316, false);

        // Short drop wire from PC to row floor trunk
        addCableTube(
          root,
          [new THREE.Vector3(rx, 0.5, rz - 0.1), new THREE.Vector3(rx, 0.05, rz - 0.1)],
          cableColor,
          0.022,
          false,
        );

        // Add visible animated packet per row (4 concurrent row streams)
        if (cIdx === 2) {
          packetPaths.push({
            curve: trunkCurve,
            color: pcHealthy ? 0x38bdf8 : 0xef4444,
            speed: pcHealthy ? 0.45 + rIdx * 0.04 : 0.18,
            dropsMidway: !goodDist || !goodCable || !goodEdge,
            staggerOffset: rIdx * 0.24,
          });
        }
      });
    });

    anchors.push(
      { id: 'edge', stageKey: 'edge', title: '1. Modem / Router ISP', sub: goodEdge ? 'NAT & DHCP ổn' : 'Quá tải NAT', position: new THREE.Vector3(ispPos.x + 0.4, 3.6, ispPos.z + 0.5) },
      { id: 'dist', stageKey: 'distribution', title: '2. Tủ Switch Trung tâm', sub: goodDist ? '48P Gigabit' : 'Cảnh báo nghẽn', position: new THREE.Vector3(rackPos.x, 2.7, rackPos.z) },
      { id: 'cable', stageKey: 'backboneCable', title: '3. Máng Cáp tới 40 PC', sub: goodCable ? 'Cat6 1Gbps' : 'Cáp chậm/sai', position: new THREE.Vector3(1.8, 0.4, -3.9) },
      { id: 'addr', stageKey: 'addressing', title: '4. Máy GV (.10) & 40 PC', sub: goodAddr ? 'DHCP + Static' : 'Dễ trùng IP', position: new THREE.Vector3(-4.2, 1.5, 3.6) },
    );

    return {
      root,
      packetPaths,
      anchors,
      blinkingLights,
      wifiRings,
      cameraDefaultPos: new THREE.Vector3(10.5, 9.8, 12.2),
      cameraTarget: new THREE.Vector3(-0.3, 0.8, -0.3),
    };
  }

  if (scenarioId === 'school-campus') {
    const goodEdge = choices.edge === 'router-firewall-dual';
    const goodDist = choices.distribution === 'core-l3-plus-access';
    const goodCable = choices.backboneCable === 'fiber-outdoor';
    const goodAddr = choices.addressing === 'vlan-segmentation';

    // Campus courtyard & grass field
    addBox(root, 18, 0.35, 13, 0x14532d, 0, -0.18, 0, { roughness: 0.9 });
    addBox(root, 13.5, 0.05, 8.2, 0x334155, 0, 0.02, 0.5); // Paved courtyard

    // 3 School Buildings: Tòa A (Hiệu bộ - Center Back), Tòa B (Lớp học - Left Front), Tòa C (Tin học - Right Front)
    const buildSchoolBlock = (bx: number, bz: number, bw: number, bh: number, bd: number, wallCol: number, roofCol: number, winCol: number) => {
      addBox(root, bw, bh, bd, wallCol, bx, bh / 2, bz);
      addBox(root, bw + 0.35, 0.28, bd + 0.35, roofCol, bx, bh + 0.14, bz);
      for (let floor = 0; floor < 2; floor += 1) {
        for (let w = -1; w <= 1; w += 1) {
          addBox(root, 0.72, 0.45, 0.08, winCol, bx + w * (bw / 3.4), 0.85 + floor * 1.15, bz + bd / 2 + 0.02, {
            emissive: winCol,
            emissiveIntensity: 0.55,
          });
        }
      }
    };

    const posA = new THREE.Vector3(0, 0, -3.7);
    const posB = new THREE.Vector3(-4.8, 0, 2.5);
    const posC = new THREE.Vector3(4.8, 0, 2.5);

    buildSchoolBlock(posA.x, posA.z, 4.6, 2.8, 2.4, 0xfef3c7, 0xb91c1c, 0x38bdf8);
    buildSchoolBlock(posB.x, posB.z, 4.0, 2.5, 2.4, 0xe0f2fe, 0x0369a1, 0x22c55e);
    buildSchoolBlock(posC.x, posC.z, 4.2, 2.5, 2.4, 0xede9fe, 0x6d28d9, goodAddr ? 0x38bdf8 : 0xf59e0b);

    // Server rack at Tòa A + ISP Cloud
    createServerRack(root, blinkingLights, posA.x + 1.4, 0, posA.z + 1.6, {
      isEnterprise: goodDist,
      hasFirewall: goodEdge,
      blinkColor: goodEdge ? 0x22c55e : 0xf59e0b,
    });
    const ispPos = new THREE.Vector3(0, 4.6, -5.6);
    createIspCloud(root, ispPos.x, ispPos.y, ispPos.z, goodEdge ? 0x38bdf8 : 0xef4444);

    // Rooftop Wi-Fi AP & Camera domes
    createCeilingAP(root, wifiRings, posB.x, 3.1, posB.z, goodAddr ? 0x22c55e : 0xf97316);
    addBox(root, 0.3, 0.3, 0.3, 0xfacc15, posC.x + 1.9, 2.2, posC.z + 1.2, { emissive: 0xfacc15, emissiveIntensity: 0.7 });

    // Cables between ISP -> Tòa A -> Tòa B & Tòa C
    const spanColor = goodCable ? 0xf59e0b : 0xef4444;
    const spanRadius = goodCable ? 0.065 : 0.035;

    const ispSpan = addCableTube(
      root,
      [ispPos, new THREE.Vector3(posA.x + 1.4, 2.6, posA.z + 1.6)],
      0x38bdf8,
      0.06,
      true,
    );
    packetPaths.push({
      curve: ispSpan,
      color: goodEdge ? 0x38bdf8 : 0xef4444,
      speed: goodEdge ? 0.45 : 0.16,
      dropsMidway: !goodEdge,
      staggerOffset: 0,
    });

    const aToB = addCableTube(
      root,
      goodDist
        ? [new THREE.Vector3(posA.x + 1.1, 0.7, posA.z + 1.6), new THREE.Vector3(-2.0, 0.3, -0.4), new THREE.Vector3(posB.x, 1.0, posB.z)]
        : [new THREE.Vector3(posA.x, 0.7, posA.z + 1.2), new THREE.Vector3(posB.x, 1.0, posB.z)],
      spanColor,
      spanRadius,
      goodCable,
    );
    const aToC = addCableTube(
      root,
      goodDist
        ? [new THREE.Vector3(posA.x + 1.4, 0.7, posA.z + 1.6), new THREE.Vector3(2.8, 0.3, -0.4), new THREE.Vector3(posC.x, 1.0, posC.z)]
        : [new THREE.Vector3(posB.x, 1.0, posB.z), new THREE.Vector3(0, 0.4, 2.5), new THREE.Vector3(posC.x, 1.0, posC.z)],
      spanColor,
      spanRadius,
      goodCable,
    );

    packetPaths.push(
      {
        curve: aToB,
        color: goodCable && goodDist ? 0x22c55e : 0xef4444,
        speed: goodCable && goodDist ? 0.48 : 0.18,
        dropsMidway: !goodCable || !goodDist,
        staggerOffset: 0.25,
      },
      {
        curve: aToC,
        color: goodCable && goodAddr ? 0xf59e0b : 0xef4444,
        speed: goodCable && goodDist ? 0.52 : 0.16,
        dropsMidway: !goodCable || !goodAddr,
        staggerOffset: 0.55,
      },
    );

    anchors.push(
      { id: 'edge', stageKey: 'edge', title: '1. Dual-WAN + Firewall', sub: 'Tòa A Hiệu bộ', position: new THREE.Vector3(0, 5.1, -5.6) },
      { id: 'cable', stageKey: 'backboneCable', title: '2. Cáp Quang Sân trường', sub: goodCable ? 'Chống sét >150m' : 'Suy hao >100m!', position: new THREE.Vector3(-2.1, 1.1, -0.3) },
      { id: 'dist', stageKey: 'distribution', title: '3. Core Switch → 3 Tòa', sub: goodDist ? 'Hình sao từ Core' : 'Dây chuyền lỗi', position: new THREE.Vector3(posA.x + 1.5, 2.9, posA.z + 1.6) },
      { id: 'addr', stageKey: 'addressing', title: '4. VLAN 10/20/30', sub: 'Tách GV / HS / Cam', position: new THREE.Vector3(posC.x, 3.2, posC.z) },
    );

    return {
      root,
      packetPaths,
      anchors,
      blinkingLights,
      wifiRings,
      cameraDefaultPos: new THREE.Vector3(11.8, 10.5, 13.0),
      cameraTarget: new THREE.Vector3(0, 1.2, -0.3),
    };
  }

  if (scenarioId === 'office-building') {
    const goodEdge = choices.edge === 'ngfw-ha-dual-isp';
    const goodDist = choices.distribution === 'switch-poe-layer';
    const goodCable = choices.backboneCable === 'fiber-vertical-riser';
    const goodAddr = choices.addressing === 'wifi-controller-roaming';

    // Ground slab
    addBox(root, 12, 0.35, 10, 0x0f172a, 0, -0.18, 0);

    // 5 Glass Stacked Floors (Basement 0 + Floors 1..4 stacked vertically!)
    const floorYs = [0.05, 1.85, 3.65, 5.45, 7.25];
    const riserX = -2.6;
    const riserZ = -1.6;

    // Elevator + Vertical Cable Riser Shaft running all 5 floors
    addBox(root, 1.2, 8.6, 1.2, 0x334155, riserX, 4.3, riserZ, { opacity: 0.45 });

    // Basement DMZ Server Rack & ISP
    createServerRack(root, blinkingLights, -4.4, 0, 0.6, {
      isEnterprise: true,
      hasFirewall: goodEdge,
      blinkColor: goodEdge ? 0x22c55e : 0xef4444,
    });
    const ispPos = new THREE.Vector3(-5.2, 2.8, -3.5);
    createIspCloud(root, ispPos.x, ispPos.y, ispPos.z, goodEdge ? 0x38bdf8 : 0xf97316);

    const ispCurve = addCableTube(root, [ispPos, new THREE.Vector3(-4.4, 1.9, 0.6)], 0x38bdf8, 0.06, true);
    packetPaths.push({
      curve: ispCurve,
      color: goodEdge ? 0x38bdf8 : 0xef4444,
      speed: goodEdge ? 0.5 : 0.18,
      dropsMidway: !goodEdge,
      staggerOffset: 0,
    });

    floorYs.forEach((fy, idx) => {
      // Floor glass plate
      addBox(root, 7.6, 0.14, 5.6, 0x1e293b, 0.4, fy, 0, { opacity: 0.78 });
      // Corner glass pillars
      if (idx < 4) {
        addBox(root, 0.14, 1.8, 0.14, 0x38bdf8, -3.3, fy + 0.9, -2.7, { opacity: 0.55 });
        addBox(root, 0.14, 1.8, 0.14, 0x38bdf8, 4.1, fy + 0.9, -2.7, { opacity: 0.55 });
        addBox(root, 0.14, 1.8, 0.14, 0x38bdf8, -3.3, fy + 0.9, 2.7, { opacity: 0.55 });
        addBox(root, 0.14, 1.8, 0.14, 0x38bdf8, 4.1, fy + 0.9, 2.7, { opacity: 0.55 });
      }
      // Mini office desks with glowing PC screens on each floor
      createWorkstation(root, 0.8, fy + 0.07, 1.0, goodAddr ? 0x38bdf8 : 0xf59e0b, false);
      createWorkstation(root, 2.8, fy + 0.07, 1.0, goodAddr ? 0x22c55e : 0xf59e0b, false);

      // Floor PoE Switch + Ceiling AP on each floor
      addBox(root, 0.65, 0.22, 0.45, goodDist ? 0x06b6d4 : 0xef4444, riserX + 1.0, fy + 0.2, riserZ);
      if (idx > 0) {
        createCeilingAP(root, wifiRings, 1.6, fy + 1.45, 0, goodAddr ? 0x22c55e : 0xf97316);
      }

      // Horizontal floor cable from Floor Switch to desks
      const floorCurve = addCableTube(
        root,
        [new THREE.Vector3(riserX + 1.0, fy + 0.2, riserZ), new THREE.Vector3(0.8, fy + 0.18, 1.0), new THREE.Vector3(2.8, fy + 0.18, 1.0)],
        goodDist ? 0x06b6d4 : 0xf97316,
        0.035,
        goodDist,
      );
      packetPaths.push({
        curve: floorCurve,
        color: goodAddr && goodDist ? 0x22c55e : 0xef4444,
        speed: goodDist ? 0.5 : 0.2,
        dropsMidway: !goodDist || !goodAddr,
        staggerOffset: idx * 0.18,
      });
    });

    // Vertical Fiber Optic Riser from Basement Core up through all 5 floors!
    const riserColor = goodCable ? 0xf59e0b : 0xef4444;
    const riserCurve = addCableTube(
      root,
      [
        new THREE.Vector3(-4.4, 1.2, 0.6),
        new THREE.Vector3(riserX + 0.7, 0.3, riserZ),
        new THREE.Vector3(riserX + 0.7, 7.45, riserZ),
      ],
      riserColor,
      goodCable ? 0.08 : 0.04,
      goodCable,
    );
    packetPaths.push({
      curve: riserCurve,
      color: goodCable ? 0xf59e0b : 0xef4444,
      speed: goodCable ? 0.55 : 0.16,
      dropsMidway: !goodCable,
      staggerOffset: 0.35,
    });

    anchors.push(
      { id: 'edge', stageKey: 'edge', title: '1. NGFW + DMZ Tầng Hầm', sub: 'Dual-ISP Failover', position: new THREE.Vector3(-4.5, 2.7, 0.6) },
      { id: 'cable', stageKey: 'backboneCable', title: '2. Cáp Quang Trục Đứng', sub: goodCable ? 'OM3 10Gbps' : 'Nhiễu EMI thang máy!', position: new THREE.Vector3(riserX, 5.2, riserZ) },
      { id: 'dist', stageKey: 'distribution', title: '3. Switch PoE 5 Tầng', sub: 'Data + Điện AP/Cam', position: new THREE.Vector3(riserX + 1.2, 3.9, riserZ) },
      { id: 'addr', stageKey: 'addressing', title: '4. Wi-Fi Roaming Toàn Tháp', sub: goodAddr ? '802.11r Không rớt' : 'Rớt khi đi thang máy', position: new THREE.Vector3(2.2, 8.6, 0.5) },
    );

    return {
      root,
      packetPaths,
      anchors,
      blinkingLights,
      wifiRings,
      cameraDefaultPos: new THREE.Vector3(11.0, 9.2, 12.0),
      cameraTarget: new THREE.Vector3(0.4, 3.8, 0),
    };
  }

  // Scenario 4: cafe-library (Quầy Thu ngân POS + Khu Khách đọc sách)
  const goodEdge = choices.edge === 'router-qos-sqm';
  const goodDist = choices.distribution === 'ceiling-ap-dual';
  const goodCable = choices.backboneCable === 'cat6-poe-ap';
  const goodAddr = choices.addressing === 'guest-isolation';

  addBox(root, 14, 0.35, 10, 0x1e293b, 0, -0.18, 0);
  addBox(root, 13.6, 0.04, 9.6, 0x292524, 0, 0.01, 0); // Warm floor

  // Left: Quầy Thu ngân / Thủ thư (POS + Camera + Router QoS + Switch)
  addBox(root, 3.8, 1.0, 1.4, 0x78350f, -4.2, 0.5, 2.2); // Counter desk
  createWorkstation(root, -4.2, 0.45, 2.2, 0x22c55e, true); // POS Terminal
  const rackPos = new THREE.Vector3(-5.2, 0, -3.2);
  createServerRack(root, blinkingLights, rackPos.x, rackPos.y, rackPos.z, {
    isEnterprise: true,
    hasFirewall: goodEdge,
    blinkColor: goodEdge ? 0x22c55e : 0xf59e0b,
  });
  const ispPos = new THREE.Vector3(-5.5, 3.8, -5.2);
  createIspCloud(root, ispPos.x, ispPos.y, ispPos.z, goodEdge ? 0x38bdf8 : 0xf97316);

  // Guest Isolation Security Shield wall between Counter and Guest Tables
  if (goodAddr) {
    addBox(root, 0.12, 2.4, 8.6, 0x10b981, -1.6, 1.2, 0, {
      opacity: 0.22,
      emissive: 0x10b981,
      emissiveIntensity: 0.4,
    });
  }

  // Right: 4 Reading/Café Tables with Laptops + 2 Ceiling APs
  const tableCoords: [number, number][] = [
    [1.4, -2.2],
    [4.4, -2.2],
    [1.4, 1.8],
    [4.4, 1.8],
  ];
  for (const [tx, tz] of tableCoords) {
    createWorkstation(root, tx, 0, tz, goodAddr ? 0x38bdf8 : 0xf43f5e, false);
  }

  createCeilingAP(root, wifiRings, 2.8, 3.8, -1.8, goodDist ? 0x38bdf8 : 0xf97316);
  if (goodDist) {
    createCeilingAP(root, wifiRings, 2.8, 3.8, 1.9, 0x38bdf8);
  }

  const wireColor = goodCable ? 0x06b6d4 : 0xf97316;
  const ispCurve = addCableTube(root, [ispPos, new THREE.Vector3(rackPos.x, 1.7, rackPos.z)], 0x38bdf8, 0.055, true);
  const posCurve = addCableTube(root, [new THREE.Vector3(rackPos.x, 0.5, rackPos.z), new THREE.Vector3(-4.2, 0.8, 2.0)], 0x22c55e, 0.045, true);
  const apCurve = addCableTube(
    root,
    [new THREE.Vector3(rackPos.x, 1.6, rackPos.z), new THREE.Vector3(2.8, 3.8, -1.8), new THREE.Vector3(2.8, 3.8, 1.9)],
    wireColor,
    0.04,
    goodCable,
  );

  packetPaths.push(
    { curve: ispCurve, color: goodEdge ? 0x38bdf8 : 0xef4444, speed: goodEdge ? 0.5 : 0.16, dropsMidway: !goodEdge, staggerOffset: 0 },
    { curve: posCurve, color: goodAddr ? 0x22c55e : 0xef4444, speed: 0.48, dropsMidway: !goodAddr, staggerOffset: 0.3 },
    { curve: apCurve, color: goodCable && goodDist ? 0x38bdf8 : 0xef4444, speed: goodCable ? 0.5 : 0.2, dropsMidway: !goodCable || !goodDist, staggerOffset: 0.55 },
  );

  anchors.push(
    { id: 'edge', stageKey: 'edge', title: '1. Router QoS Chống Nghẽn', sub: goodEdge ? 'Chia đều băng thông' : 'Dễ lag khi tải nặng', position: new THREE.Vector3(rackPos.x, 2.7, rackPos.z) },
    { id: 'cable', stageKey: 'backboneCable', title: '2. Dây Cat6 PoE Lên Trần', sub: 'Cấp nguồn AP + Camera', position: new THREE.Vector3(-0.8, 3.5, -2.2) },
    { id: 'dist', stageKey: 'distribution', title: '3. 2 AP Ốp trần + Dây POS', sub: 'Chịu tải 80 bạn đọc', position: new THREE.Vector3(2.8, 4.3, 1.6) },
    { id: 'addr', stageKey: 'addressing', title: '4. Cô lập Guest VLAN', sub: goodAddr ? 'Chặn quét POS' : 'Lộ máy thu ngân!', position: new THREE.Vector3(-1.6, 2.6, 1.2) },
  );

  return {
    root,
    packetPaths,
    anchors,
    blinkingLights,
    wifiRings,
    cameraDefaultPos: new THREE.Vector3(9.8, 8.8, 11.4),
    cameraTarget: new THREE.Vector3(-0.2, 1.0, 0),
  };
}
