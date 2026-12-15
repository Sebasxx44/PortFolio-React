import * as THREE from "three";
import {
  createAvatar,
  type AvatarModel,
} from "@/components/portfolio/avatar/createAvatar";
import { avatarBlink } from "./avatar/avatarMotion";
import type { Finish } from "@/components/portfolio/types";

export interface SculptureScene {
  ready?: Promise<void>;
  render: (time: number, finish: Finish) => void;
  resize: () => void;
  dispose: () => void;
}

export const createSculptureScene = (
  canvas: HTMLCanvasElement,
): SculptureScene => {
  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.3, 2.3, 2.3, -2.3, 0.1, 30);
  camera.position.set(0, 0.07, 7.25);
  camera.lookAt(0, 0.07, 0);

  // The portrait uses an unlit material with the original colors baked in.
  let avatar: AvatarModel | null = null;
  let disposed = false;
  const ready = createAvatar().then((model) => {
    if (disposed) {
      model.dispose();
      return;
    }
    avatar = model;
    scene.add(model.group);
  });

  // The pose is static between blinks. Leave those frames on the GPU.
  let lastBlink = -1;
  let lastFinish: Finish | undefined;
  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const halfWidth = (2.3 * width) / height;
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    lastBlink = -1;
  };
  resize();
  return {
    ready,
    resize,
    render: (time, finish) => {
      if (!avatar) return;
      const blink = avatarBlink(time);
      if (lastBlink === blink && lastFinish === finish) return;
      lastBlink = blink;
      lastFinish = finish;
      avatar.animate(time, finish);
      renderer.render(scene, camera);
    },
    dispose: () => {
      disposed = true;
      avatar?.dispose();
      renderer.dispose();
    },
  };
};
