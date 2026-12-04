import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Store } from '../../../core/store';
import { fmtAr } from '../../../core/utils';

/** Accueil : la section hero 3D, sans composant imbriqué. */
@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class Home {
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);
  fmt = fmtAr;

  vehicles = computed(() => this.store.publicVehicles().filter(v => v.status !== 'Désactivé'));
  hero = computed(() => this.store.publicVehicle('porsche-718-cayman') ?? this.vehicles()[0]);

  private stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private word = viewChild.required<ElementRef<HTMLElement>>('word');
  private wsp = viewChild.required<ElementRef<HTMLElement>>('wsp');
  private cap = viewChild.required<ElementRef<HTMLElement>>('cap');
  private load = viewChild.required<ElementRef<HTMLElement>>('load');

  private cleanups: (() => void)[] = [];
  private destroyed = false;

  constructor() {
    afterNextRender(() => this.initHero());
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.cleanups.forEach(fn => fn());
    });
  }

  /** Recrée le hero Porsche 3D de la landing page (three.js + porsche.glb). */
  private initHero(): void {
    const stageEl = this.stage().nativeElement;
    const canvas = this.canvas().nativeElement;
    const loadEl = this.load().nativeElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      loadEl.textContent = "La 3D n'est pas disponible.";
      return;
    }

    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-3, 4, -4);
    scene.add(key);

    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    const CAR_W = 0.703, CAR_W_MOBILE = 0.874, WORD_W = 0.684, WORD_W_MOBILE = 0.7695, GROUND = 0.77, OVERLAP = 0.30;

    const layout = () => {
      const w = stageEl.clientWidth, h = stageEl.clientHeight, ratio = w / h, mobile = ratio < 0.75;
      renderer.setSize(w, h, false);
      cam.aspect = ratio;
      const d = (4.4 / (mobile ? CAR_W_MOBILE : CAR_W)) / (0.536 * ratio);
      const H = 0.536 * d, yc = (GROUND - 0.5) * H;
      cam.position.set(d, yc, 0);
      cam.lookAt(0, yc, 0);
      cam.updateProjectionMatrix();

      const wordEl = this.word().nativeElement, spEl = this.wsp().nativeElement;
      wordEl.style.fontSize = '100px';
      const spWidth = spEl.getBoundingClientRect().width;
      if (!spWidth) return;
      const fs = 100 * ((mobile ? WORD_W_MOBILE : WORD_W) * w) / spWidth;
      wordEl.style.fontSize = `${fs}px`;
      const roof = (0.5 - (1.25 - yc) / H) * h, bottom = roof + OVERLAP * 0.72 * fs;
      wordEl.style.top = `${bottom - 0.83 * fs}px`;
      this.cap().nativeElement.style.top = `${bottom + 0.04 * h}px`;
    };

    layout();
    window.addEventListener('resize', layout);
    document.fonts?.ready.then(() => { if (!this.destroyed) layout(); }).catch(() => undefined);

    const shTex = (() => {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 128;
      const x = c.getContext('2d')!;
      x.translate(128, 64); x.scale(1, 0.5);
      const g = x.createRadialGradient(0, 0, 10, 0, 0, 126);
      g.addColorStop(0, 'rgba(0,0,0,.6)');
      g.addColorStop(0.6, 'rgba(0,0,0,.28)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(-128, -128, 256, 256);
      return new THREE.CanvasTexture(c);
    })();

    const prep = (root: THREE.Object3D): THREE.Group => {
      const wrap = new THREE.Group(), hold = new THREE.Group();
      wrap.add(hold);
      hold.add(root);
      let own = false;

      root.traverse(o => {
        const mesh = o as THREE.Mesh;
        const material = mesh.material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[] | undefined;
        if (!material) return;
        const mats = Array.isArray(material) ? material : [material];
        for (const m of mats) {
          if (m.name === 'x_studio_shadow_floor') own = true;
          if (m.name === 'x_blocker') m.colorWrite = false;
          if (m.name === 'e_paint') {
            m.metalness = 0.5; m.roughness = 0.3; m.color.set('#0d0d0f');
          }
        }
      });

      if (!own) {
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3()), sc = 4.4 / size.z;
        root.scale.setScalar(sc);
        const box2 = new THREE.Box3().setFromObject(root);
        const center = box2.getCenter(new THREE.Vector3());
        root.position.set(-center.x, -box2.min.y, -center.z);
        wrap.updateMatrixWorld(true);

        const front = root.getObjectByName('Wheel_FL'), rear = root.getObjectByName('Wheel_RL');
        if (front && rear) {
          const zf = new THREE.Box3().setFromObject(front).getCenter(new THREE.Vector3()).z;
          const zr = new THREE.Box3().setFromObject(rear).getCenter(new THREE.Vector3()).z;
          if (zf < zr) hold.rotation.y = Math.PI;
        }

        const geo = new THREE.PlaneGeometry(5.4, 2.6);
        geo.rotateX(-Math.PI / 2);
        geo.rotateY(Math.PI / 2);
        const shadow = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
        shadow.position.y = 0.01;
        wrap.add(shadow);
      }
      return wrap;
    };

    let car: THREE.Group | null = null;
    let pointerX = 0;
    const onPointer = (e: PointerEvent) => { pointerX = e.clientX / innerWidth - 0.5; };
    window.addEventListener('pointermove', onPointer);

    const loader = new GLTFLoader().setDRACOLoader(
      new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/'),
    );
    loader.load(
      '/accueil/assets/porsche.glb',
      gltf => {
        if (this.destroyed) return;
        car = prep(gltf.scene);
        scene.add(car);
        loadEl.style.display = 'none';
      },
      undefined,
      () => { if (!this.destroyed) loadEl.textContent = "L'aperçu 3D n'est pas disponible."; },
    );

    renderer.setAnimationLoop(() => {
      if (car) car.rotation.y += ((reduce ? 0 : pointerX * 0.12) - car.rotation.y) * 0.05;
      renderer.render(scene, cam);
    });

    this.cleanups.push(() => {
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', onPointer);
      renderer.setAnimationLoop(null);
      pmrem.dispose();
      scene.environment?.dispose();
      shTex.dispose();
      renderer.dispose();
    });
  }
}
