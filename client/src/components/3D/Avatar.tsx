import React, { useEffect, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const keys: Record<string, boolean> = {};

export default function Avatar() {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const yawRef = useRef(0);
  const pitchRef = useRef(0.28);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const { camera, gl } = useThree();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      keys[event.key.toLowerCase()] = true;
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      keys[event.key.toLowerCase()] = false;
    };
    const handlePointerDown = (event: PointerEvent) => {
      draggingRef.current = true;
      lastPointerRef.current = { x: event.clientX, y: event.clientY };
    };
    const handlePointerUp = () => {
      draggingRef.current = false;
    };
    const handlePointerMove = (event: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = event.clientX - lastPointerRef.current.x;
      const dy = event.clientY - lastPointerRef.current.y;
      yawRef.current -= dx * 0.006;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current + dy * 0.003, -0.1, 0.78);
      lastPointerRef.current = { x: event.clientX, y: event.clientY };
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    gl.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointermove', handlePointerMove);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      gl.domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [gl.domElement]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;

    const avatar = groupRef.current;
    const forward = new THREE.Vector3(Math.sin(yawRef.current), 0, Math.cos(yawRef.current) * -1).normalize();
    const right = new THREE.Vector3(Math.cos(yawRef.current), 0, Math.sin(yawRef.current)).normalize();
    const move = new THREE.Vector3();

    if (keys.w || keys.arrowup) move.add(forward);
    if (keys.s || keys.arrowdown) move.sub(forward);
    if (keys.a || keys.arrowleft) move.sub(right);
    if (keys.d || keys.arrowright) move.add(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(delta * 3.2);
      avatar.position.add(move);
      avatar.rotation.y = Math.atan2(move.x, move.z);
    }

    avatar.position.x = THREE.MathUtils.clamp(avatar.position.x, -5.8, 5.8);
    avatar.position.z = THREE.MathUtils.clamp(avatar.position.z, -5.8, 5.2);

    if (bodyRef.current) {
      bodyRef.current.position.y = 0.95 + Math.sin(clock.elapsedTime * 4.5) * (move.lengthSq() > 0 ? 0.045 : 0.018);
      bodyRef.current.rotation.z = Math.sin(clock.elapsedTime * 5) * (move.lengthSq() > 0 ? 0.07 : 0.02);
    }

    const target = avatar.position.clone().add(new THREE.Vector3(0, 1.12, 0));
    const radius = 5.7;
    const cameraOffset = new THREE.Vector3(
      Math.sin(yawRef.current) * Math.cos(pitchRef.current) * radius,
      2.1 + Math.sin(pitchRef.current) * radius,
      Math.cos(yawRef.current) * Math.cos(pitchRef.current) * radius
    );

    const desiredPosition = target.clone().add(cameraOffset);
    camera.position.lerp(desiredPosition, 0.12);
    camera.lookAt(target);
  });

  return (
    <group ref={groupRef} position={[0, 0, 3.35]}>
      <Html position={[0, 2.55, 0]} center distanceFactor={8} className="pointer-events-none select-none">
        <div className="rounded-full border border-cyan-200/40 bg-black/35 px-3 py-1 text-[11px] font-semibold text-cyan-100 shadow-[0_0_22px_rgba(0,231,255,0.35)] backdrop-blur-md">
          나의 아바타
        </div>
      </Html>

      <mesh ref={bodyRef} position={[0, 0.95, 0]} castShadow>
        <capsuleGeometry args={[0.24, 1.05, 6, 14]} />
        <meshStandardMaterial color="#ff7ccd" emissive="#ff4db8" emissiveIntensity={0.28} roughness={0.38} metalness={0.2} />
      </mesh>

      <mesh position={[0, 1.72, 0]} castShadow>
        <sphereGeometry args={[0.29, 22, 18]} />
        <meshStandardMaterial color="#ffd5f2" emissive="#ff9fe5" emissiveIntensity={0.18} roughness={0.42} metalness={0.16} />
      </mesh>

      <mesh position={[0, 1.76, -0.27]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.018, 8, 36]} />
        <meshStandardMaterial color="#00e7ff" emissive="#00e7ff" emissiveIntensity={1.15} />
      </mesh>

      <mesh position={[-0.33, 1.08, 0.02]} rotation={[0, 0, -0.28]} castShadow>
        <capsuleGeometry args={[0.07, 0.72, 5, 10]} />
        <meshStandardMaterial color="#f7a6dd" emissive="#ff6bc8" emissiveIntensity={0.12} roughness={0.48} />
      </mesh>
      <mesh position={[0.33, 1.08, 0.02]} rotation={[0, 0, 0.28]} castShadow>
        <capsuleGeometry args={[0.07, 0.72, 5, 10]} />
        <meshStandardMaterial color="#f7a6dd" emissive="#ff6bc8" emissiveIntensity={0.12} roughness={0.48} />
      </mesh>
      <mesh position={[-0.12, 0.33, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.52, 5, 10]} />
        <meshStandardMaterial color="#b76cff" emissive="#7b38ff" emissiveIntensity={0.14} roughness={0.46} />
      </mesh>
      <mesh position={[0.12, 0.33, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.52, 5, 10]} />
        <meshStandardMaterial color="#b76cff" emissive="#7b38ff" emissiveIntensity={0.14} roughness={0.46} />
      </mesh>

      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.58, 48]} />
        <meshBasicMaterial color="#00e7ff" transparent opacity={0.34} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 1.2, 0]} intensity={1.2} color="#ff5ec4" distance={4} />
    </group>
  );
}
