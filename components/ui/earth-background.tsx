"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";

function Earth() {
  const earthRef = useRef<THREE.Mesh>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);

  const earthMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1,0)), f.x),
          mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x),
          f.y
        );
      }

      void main() {
        vec2 uv = vUv;

        // Ocean base
        vec3 deepOcean = vec3(0.02, 0.08, 0.25);
        vec3 shallowOcean = vec3(0.05, 0.25, 0.55);

        // Land noise
        float n1 = noise(uv * 6.0 + vec2(uTime * 0.002, 0.0));
        float n2 = noise(uv * 12.0 + vec2(0.0, uTime * 0.001));
        float n3 = noise(uv * 24.0);
        float landMask = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;
        landMask = smoothstep(0.45, 0.55, landMask);

        vec3 landGreen = vec3(0.08, 0.28, 0.1);
        vec3 landBrown = vec3(0.28, 0.22, 0.1);
        vec3 landColor = mix(landGreen, landBrown, noise(uv * 8.0));

        // Ice caps
        float iceCap = smoothstep(0.75, 0.9, abs(uv.y - 0.5) * 2.0);
        vec3 iceColor = vec3(0.85, 0.92, 1.0);

        vec3 ocean = mix(deepOcean, shallowOcean, noise(uv * 4.0));
        vec3 surface = mix(ocean, landColor, landMask);
        surface = mix(surface, iceColor, iceCap);

        // City lights on dark side
        float cityNoise = noise(uv * 30.0) * noise(uv * 15.0);
        float cityMask = step(0.6, cityNoise) * landMask;
        float darkSide = smoothstep(0.1, -0.3, vNormal.z);
        vec3 cityLight = vec3(1.0, 0.85, 0.4) * cityMask * darkSide * 2.0;

        // Lighting
        vec3 lightDir = normalize(vec3(2.0, 1.0, 2.0));
        float diffuse = max(dot(vNormal, lightDir), 0.0);
        float ambient = 0.05;
        float fresnel = pow(1.0 - max(dot(vNormal, vec3(0,0,1)), 0.0), 3.0);

        vec3 finalColor = surface * (diffuse + ambient);
        finalColor += cityLight;
        finalColor += vec3(0.1, 0.3, 0.8) * fresnel * 0.4;

        // Specular on ocean
        vec3 halfVec = normalize(lightDir + vec3(0,0,1));
        float spec = pow(max(dot(vNormal, halfVec), 0.0), 64.0);
        finalColor += vec3(0.3, 0.5, 1.0) * spec * (1.0 - landMask) * 0.6;

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
  }), []);

  const atmosphereMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      void main() {
        float fresnel = pow(1.0 - max(dot(vNormal, vec3(0,0,1)), 0.0), 2.5);
        vec3 atmoColor = vec3(0.2, 0.5, 1.0);
        gl_FragColor = vec4(atmoColor, fresnel * 0.7);
      }
    `,
    transparent: true,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }), []);

  const cloudMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }

      void main() {
        float n = noise(vUv * 5.0 + vec2(uTime * 0.01, 0.0));
        n += noise(vUv * 10.0 + vec2(0.0, uTime * 0.008)) * 0.5;
        float cloud = smoothstep(0.45, 0.65, n);
        vec3 lightDir = normalize(vec3(2.0, 1.0, 2.0));
        float diffuse = max(dot(vNormal, lightDir), 0.0) * 0.5 + 0.5;
        gl_FragColor = vec4(vec3(1.0) * diffuse, cloud * 0.6);
      }
    `,
    transparent: true,
    depthWrite: false,
  }), []);

  const orbitRingMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.3, 0.6, 1.0),
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
  }), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (earthRef.current) earthRef.current.rotation.y = t * 0.05;
    if (cloudRef.current) cloudRef.current.rotation.y = t * 0.055;
    if (atmosphereRef.current) atmosphereRef.current.rotation.y = t * 0.04;
    if (orbitRingRef.current) orbitRingRef.current.rotation.z = t * 0.02;
    earthMaterial.uniforms.uTime.value = t;
    cloudMaterial.uniforms.uTime.value = t;
  });

  return (
    <group rotation={[0.3, 0, 0.1]}>
      {/* Earth */}
      <mesh ref={earthRef} material={earthMaterial}>
        <sphereGeometry args={[1.5, 128, 128]} />
      </mesh>

      {/* Clouds */}
      <mesh ref={cloudRef} material={cloudMaterial}>
        <sphereGeometry args={[1.515, 64, 64]} />
      </mesh>

      {/* Atmosphere glow */}
      <mesh ref={atmosphereRef} material={atmosphereMaterial}>
        <sphereGeometry args={[1.65, 64, 64]} />
      </mesh>

      {/* Outer atmosphere haze */}
      <mesh material={atmosphereMaterial}>
        <sphereGeometry args={[1.8, 32, 32]} />
      </mesh>

      {/* Orbit ring */}
      <mesh ref={orbitRingRef} rotation={[Math.PI / 2.5, 0.3, 0]} material={orbitRingMaterial}>
        <ringGeometry args={[2.2, 2.25, 128]} />
      </mesh>

      {/* Second orbit ring */}
      <mesh rotation={[Math.PI / 2.2, 0.8, 0.3]} material={orbitRingMaterial}>
        <ringGeometry args={[2.6, 2.63, 128]} />
      </mesh>
    </group>
  );
}

function GlowLight() {
  return (
    <>
      <ambientLight intensity={0.05} />
      <pointLight position={[5, 3, 5]} intensity={2.5} color="#a0c4ff" />
      <pointLight position={[-8, -2, -4]} intensity={0.3} color="#2244aa" />
    </>
  );
}

export default function EarthBackground() {
  return (
    <div className="absolute inset-0 bg-[#00020f]" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
        style={{ width: "100%", height: "100%" }}
      >
        <GlowLight />
        <Stars radius={300} depth={60} count={8000} factor={4} fade speed={0.5} />
        <Earth />
      </Canvas>

      {/* Vignette overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,2,15,0.75) 100%)",
        }}
      />
    </div>
  );
}
