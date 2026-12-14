"use client";

import { useEffect, useRef } from "react";

const vertices = (() => {
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  const points = [
    [-1, goldenRatio, 0], [1, goldenRatio, 0], [-1, -goldenRatio, 0], [1, -goldenRatio, 0],
    [0, -1, goldenRatio], [0, 1, goldenRatio], [0, -1, -goldenRatio], [0, 1, -goldenRatio],
    [goldenRatio, 0, -1], [goldenRatio, 0, 1], [-goldenRatio, 0, -1], [-goldenRatio, 0, 1],
  ];

  return points.map(([x, y, z]) => {
    const length = Math.hypot(x, y, z);
    return [x / length, y / length, z / length] as const;
  });
})();

const faces = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];

type Point3 = readonly [number, number, number];
type ProjectedPoint = { x: number; y: number; z: number };

function rotatePoint(
  [x, y, z]: Point3,
  rotationX: number,
  rotationY: number,
  rotationZ: number,
): Point3 {
  const sinX = Math.sin(rotationX);
  const cosX = Math.cos(rotationX);
  const sinY = Math.sin(rotationY);
  const cosY = Math.cos(rotationY);
  const sinZ = Math.sin(rotationZ);
  const cosZ = Math.cos(rotationZ);
  const y1 = y * cosX - z * sinX;
  const z1 = y * sinX + z * cosX;
  const x2 = x * cosY + z1 * sinY;
  const z2 = -x * sinY + z1 * cosY;

  return [x2 * cosZ - y1 * sinZ, x2 * sinZ + y1 * cosZ, z2];
}

export function InteractiveSculpture({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let radius = 0;
    let frameId = 0;
    let lastFrameTime = 0;
    let visible = false;
    const lowPower = window.matchMedia("(pointer: coarse)").matches;
    const shouldAnimate = !reducedMotion && !lowPower;
    let dark = document.documentElement.dataset.theme === "dark";
    const baseRotation = { x: -0.24, y: 0.38 };
    const rotation = { ...baseRotation, z: 0 };
    const target = { ...baseRotation };
    const lightDirection = (() => {
      const length = Math.hypot(-0.42, 0.72, 0.55);
      return [-0.42 / length, 0.72 / length, 0.55 / length] as const;
    })();

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);
      width = bounds.width;
      height = bounds.height;
      radius = Math.min(width, height) * 0.36;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      requestDraw();
    };

    const project = (point: Point3, alreadyRotated = false): ProjectedPoint => {
      const [x, y, z] = alreadyRotated
        ? point
        : rotatePoint(point, rotation.x, rotation.y, rotation.z);
      const perspective = 3.8 / (3.8 - z * 0.8);
      return {
        x: width / 2 + x * radius * perspective,
        y: height / 2 + y * radius * perspective,
        z,
      };
    };

    const drawOrbit = (tilt: number, scale: number, opacity: number) => {
      const samples = 72;
      context.beginPath();
      for (let index = 0; index <= samples; index += 1) {
        const angle = (index / samples) * Math.PI * 2;
        const point = project([
          Math.cos(angle) * scale,
          Math.sin(angle) * Math.cos(tilt) * scale * 0.43,
          Math.sin(angle) * Math.sin(tilt) * scale * 0.43,
        ]);
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      }
      context.strokeStyle = dark
        ? `rgba(185, 190, 239, ${opacity})`
        : `rgba(108, 116, 196, ${opacity})`;
      context.lineWidth = 1;
      context.stroke();
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      if (!width || !height) return;

      const glow = context.createRadialGradient(width * 0.48, height * 0.42, 0, width * 0.5, height * 0.5, radius * 2.25);
      glow.addColorStop(0, dark ? "rgba(111, 130, 255, 0.3)" : "rgba(111, 104, 232, 0.22)");
      glow.addColorStop(0.48, dark ? "rgba(84, 111, 230, 0.1)" : "rgba(155, 144, 255, 0.08)");
      glow.addColorStop(1, "rgba(142, 151, 221, 0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      drawOrbit(-0.74, 1.52, 0.2);

      const rotatedVertices = vertices.map((vertex) =>
        rotatePoint(vertex, rotation.x, rotation.y, rotation.z),
      );
      const points = rotatedVertices.map((vertex) => project(vertex, true));
      const orderedFaces = faces
        .map((face) => ({
          points: face.map((index) => points[index]),
          vertices: face.map((index) => rotatedVertices[index]),
          depth: face.reduce((sum, index) => sum + points[index].z, 0) / 3,
        }))
        .sort((a, b) => a.depth - b.depth);

      for (const face of orderedFaces) {
        const [first, second, third] = face.points;
        const [vertexA, vertexB, vertexC] = face.vertices;
        if (!first || !second || !third || !vertexA || !vertexB || !vertexC) continue;

        const edgeA = [
          vertexB[0] - vertexA[0],
          vertexB[1] - vertexA[1],
          vertexB[2] - vertexA[2],
        ];
        const edgeB = [
          vertexC[0] - vertexA[0],
          vertexC[1] - vertexA[1],
          vertexC[2] - vertexA[2],
        ];
        let normal = [
          edgeA[1] * edgeB[2] - edgeA[2] * edgeB[1],
          edgeA[2] * edgeB[0] - edgeA[0] * edgeB[2],
          edgeA[0] * edgeB[1] - edgeA[1] * edgeB[0],
        ];
        const center = [
          (vertexA[0] + vertexB[0] + vertexC[0]) / 3,
          (vertexA[1] + vertexB[1] + vertexC[1]) / 3,
          (vertexA[2] + vertexB[2] + vertexC[2]) / 3,
        ];
        if (normal[0] * center[0] + normal[1] * center[1] + normal[2] * center[2] < 0) {
          normal = normal.map((component) => -component);
        }
        const normalLength = Math.hypot(normal[0], normal[1], normal[2]) || 1;
        const diffuse = Math.max(
          0,
          (normal[0] * lightDirection[0] +
            normal[1] * lightDirection[1] +
            normal[2] * lightDirection[2]) /
            normalLength,
        );
        const faceLight = 0.12 + diffuse * 0.88;
        const alpha = Math.min(0.46, 0.07 + faceLight * 0.28 + Math.max(0, face.depth) * 0.08);

        context.beginPath();
        context.moveTo(first.x, first.y);
        context.lineTo(second.x, second.y);
        context.lineTo(third.x, third.y);
        context.closePath();
        const faceGradient = context.createLinearGradient(first.x, first.y, third.x, third.y);
        faceGradient.addColorStop(
          0,
          dark
            ? `rgba(157, 181, 255, ${alpha})`
            : `rgba(103, 99, 230, ${alpha})`,
        );
        faceGradient.addColorStop(
          1,
          dark
            ? `rgba(100, 119, 223, ${alpha * 0.55})`
            : `rgba(132, 123, 226, ${alpha * 0.55})`,
        );
        context.fillStyle = faceGradient;
        context.fill();
        context.strokeStyle = dark ? "rgba(224, 232, 255, 0.58)" : "rgba(74, 75, 169, 0.5)";
        context.lineWidth = 0.9;
        context.stroke();
      }

      points.forEach((point) => {
        const visibility = Math.max(0.22, Math.min(1, 0.5 + point.z * 0.45));
        context.beginPath();
        context.arc(point.x, point.y, 1.15 + visibility * 1.2, 0, Math.PI * 2);
        context.fillStyle = dark
          ? `rgba(238, 243, 255, ${visibility * 0.82})`
          : `rgba(67, 75, 167, ${visibility * 0.68})`;
        context.fill();
      });

      const center = project([0, 0, 1.02]);
      const specular = context.createRadialGradient(center.x, center.y, 0, center.x, center.y, radius * 0.25);
      specular.addColorStop(0, dark ? "rgba(255, 255, 255, 0.32)" : "rgba(255, 255, 255, 0.72)");
      specular.addColorStop(1, "rgba(255, 255, 255, 0)");
      context.fillStyle = specular;
      context.beginPath();
      context.arc(center.x, center.y, radius * 0.25, 0, Math.PI * 2);
      context.fill();

      drawOrbit(0.94, 1.7, 0.36);
      context.beginPath();
      context.arc(center.x, center.y, 2.4, 0, Math.PI * 2);
      context.fillStyle = dark ? "rgba(255, 255, 255, 0.98)" : "rgba(66, 75, 177, 0.92)";
      context.fill();
    };

    function render(time: number) {
      frameId = 0;
      if (!visible) return;
      const delta = Math.min(time - (lastFrameTime || time), 32);
      lastFrameTime = time;
      const movement = shouldAnimate ? delta * 0.00016 : 0;
      if (shouldAnimate) {
        const easing = 1 - Math.exp(-delta / 140);
        rotation.x += (target.x - rotation.x) * easing;
        rotation.y += (target.y - rotation.y) * easing + movement;
        rotation.z += movement * 0.24;
      } else {
        rotation.x = target.x;
        rotation.y = target.y;
      }
      draw();

      if (shouldAnimate) frameId = window.requestAnimationFrame(render);
    }

    function requestDraw() {
      if (visible && !frameId) frameId = window.requestAnimationFrame(render);
    }

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      target.y = baseRotation.y + ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.9;
      target.x = baseRotation.x + ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.7;
      requestDraw();
    };
    const onPointerLeave = () => {
      target.x = baseRotation.x;
      target.y = baseRotation.y;
      requestDraw();
    };
    const onThemeChange = () => {
      dark = document.documentElement.dataset.theme === "dark";
      requestDraw();
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
      } else {
        requestDraw();
      }
    };

    const intersectionObserver = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) requestDraw();
        else if (frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
      }, { rootMargin: "100px" })
      : null;
    const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    const themeObserver = new MutationObserver(onThemeChange);

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (intersectionObserver) intersectionObserver.observe(canvas);
    else visible = true;
    if (resizeObserver) resizeObserver.observe(canvas);
    else window.addEventListener("resize", resize);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    resize();
    requestDraw();

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      themeObserver.disconnect();
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="sculpture-canvas" aria-hidden="true" />;
}
