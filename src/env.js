import * as THREE from 'three';

/** A dim, neon-tinted environment map so metal and glass pick up city colors. */
export function makeCityEnvironment(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05060a);
  const panel = (color, intensity, pos, w, h) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel(0xffa050, 1.6, [10, 0.5, 0], 8, 2); // sodium street glow
  panel(0xff3b8a, 1.4, [-7, 1, 6], 4, 1.5); // neon
  panel(0x39d0ff, 1.2, [-5, 0.8, -8], 5, 1.2);
  panel(0xfff1d8, 1.0, [3, 1.5, 9], 6, 2.5); // shop windows
  panel(0x1c2440, 0.8, [0, 12, 0], 30, 30); // sky
  panel(0x2a1d24, 0.6, [0, -6, 0], 30, 30); // wet ground bounce
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(scene, 0.03).texture;
  pmrem.dispose();
  return tex;
}

/**
 * The realistic look's reflections: the actual sky dome (its colors, sun and clouds for this minute), a dark
 * street below, and the city's lights (sodium, neon, shop windows) fading in as night falls. Rebuilt when the
 * light changes, so car paint, glass and wet asphalt reflect the sky you see.
 */
export function makeSkyEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const scene = new THREE.Scene();
  const mats = [];
  const panel = (color, intensity, pos, w, h) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide, fog: false });
    mat.userData.base = new THREE.Color(color).multiplyScalar(intensity);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
    mats.push(mat);
  };
  panel(0xffa050, 1.6, [10, 0.5, 0], 8, 2); // sodium street glow
  panel(0xff3b8a, 1.4, [-7, 1, 6], 4, 1.5); // neon
  panel(0x39d0ff, 1.2, [-5, 0.8, -8], 5, 1.2);
  panel(0xfff1d8, 1.0, [3, 1.5, 9], 6, 2.5); // shop windows
  const ground = new THREE.Mesh(new THREE.CircleGeometry(45, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
  ground.position.y = -3;
  scene.add(ground);
  let sky = null;
  let rt = null;
  return {
    /** skyMaterial: the dome's material; day 0..1 (1 in full daylight). Returns the new environment texture. */
    update(skyMaterial, day) {
      if (!sky) {
        sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMaterial);
        scene.add(sky);
      }
      sky.material = skyMaterial;
      const night = 1 - day;
      for (const m of mats) m.color.copy(m.userData.base).multiplyScalar(0.1 + night * 0.9);
      ground.material.color.setScalar(0.02 + day * 0.12);
      const next = pmrem.fromScene(scene, 0.02, 0.1, 200);
      rt?.dispose();
      rt = next;
      return next.texture;
    },
  };
}
