// Cópia do skeleton.js do kit Modelos Animados (projeto "Vídeos").
import * as THREE from 'three';

export const DIMS = {
  foot: 0.10, shin: 0.28, thigh: 0.30, hipHalf: 0.10, spine: 0.07, abdomen: 0.20, chest: 0.30,
  shoulderX: 0.25, shoulderDrop: 0.07, neck: 0.07,
  head: { rx: 0.235, ry: 0.225, rz: 0.215, cy: 0.225 },
  upperArm: 0.26, forearm: 0.24,
};

export function headSurface(x, y, lift = 0) {
  const { rx, ry, rz, cy } = DIMS.head;
  const k = Math.max(0.02, 1 - (x / rx) ** 2 - ((y - cy) / ry) ** 2);
  const z = rz * Math.sqrt(k);
  const gx = x / (rx * rx), gy = (y - cy) / (ry * ry), gz = z / (rz * rz);
  const len = Math.hypot(gx, gy, gz);
  const n = [gx / len, gy / len, gz / len];
  return { pos: [x + lift * n[0], y + lift * n[1], z + lift * n[2]], yaw: Math.atan2(n[0], n[2]), pitch: -Math.asin(n[1]) };
}

export const LEG_LENGTH = DIMS.thigh + DIMS.shin;
export const HIP_HEIGHT = LEG_LENGTH + DIMS.foot;

export function buildSkeleton() {
  const root = new THREE.Group();
  root.name = 'root';
  const joints = {};
  const make = (name, parent, x, y, z) => {
    const j = new THREE.Object3D(); j.name = name; j.position.set(x, y, z); parent.add(j); joints[name] = j; return j;
  };
  const hips = make('hips', root, 0, HIP_HEIGHT, 0);
  const spine = make('spine', hips, 0, DIMS.spine, 0);
  const chest = make('chest', spine, 0, DIMS.abdomen, 0);
  const neck = make('neck', chest, 0, DIMS.chest, 0);
  make('head', neck, 0, DIMS.neck, 0);
  for (const n of ['hips', 'spine', 'chest', 'neck', 'head']) joints[n].rotation.order = 'YXZ';
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const arm = make('arm' + side, chest, sx * DIMS.shoulderX, DIMS.chest - DIMS.shoulderDrop, 0);
    const fore = make('forearm' + side, arm, 0, -DIMS.upperArm, 0);
    make('hand' + side, fore, 0, -DIMS.forearm, 0);
    const leg = make('leg' + side, hips, sx * DIMS.hipHalf, 0, 0);
    const shin = make('shin' + side, leg, 0, -DIMS.thigh, 0);
    make('foot' + side, shin, 0, -DIMS.shin, 0);
  }
  return { root, joints };
}
