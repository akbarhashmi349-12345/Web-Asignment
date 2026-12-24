"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sparkles, Stars } from "@react-three/drei";
import * as THREE from "three";
import { AuraConfig, resolveAuraConfig } from "@/lib/aura";
import { resolveSignatureMove, SignatureMoveConfig } from "@/lib/signature-moves";

export interface DBZStageProps {
  characterName: string;
  formName: string;
  race?: string;
  imageUrl?: string;
  powerActive: boolean;
  beamActive: boolean;
  beamKey: number;
  variant?: "hero" | "chat";
  onBeamComplete?: () => void;
}

function useSafeProxyTexture(imageUrl?: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!imageUrl) {
      setTexture(null);
      return;
    }

    let cancelled = false;
    const loader = new THREE.TextureLoader();
    const proxied = imageUrl.startsWith("http")
      ? `/api/image-proxy?url=${encodeURIComponent(imageUrl)}`
      : imageUrl;

    loader.load(
      proxied,
      (loaded) => {
        if (cancelled) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.needsUpdate = true;
        setTexture(loaded);
      },
      undefined,
      () => {
        // Keep previous texture if a single form URL fails
      }
    );

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return texture;
}

// Bright Dragon Ball Volumetric Ki Aura Shader
const AURA_VERTEX = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  uniform float uTime;
  uniform float uIntensity;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec3 pos = position;
    float wave = sin(pos.y * 6.0 - uTime * 8.5) * 0.1 * uIntensity;
    float swirl = cos(pos.x * 7.0 + uTime * 6.0) * 0.06 * uIntensity;
    pos += normal * (wave + swirl + 0.05);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const AURA_FRAGMENT = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uOpacity;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 1.65);
    float flame = sin(vUv.y * 22.0 - uTime * 11.0) * 0.5 + 0.5;
    float flicker = cos(vUv.x * 14.0 + uTime * 12.0) * 0.35 + 0.65;
    vec3 col = mix(uSecondary, uPrimary, clamp(fresnel * 1.15 + flame * 0.4, 0.0, 1.0));
    float alpha = (0.18 + fresnel * 0.85) * (0.55 + 0.45 * flame * flicker) * uOpacity;
    gl_FragColor = vec4(col * 2.1, clamp(alpha, 0.0, 0.95));
  }
`;

function LightningArcs({
  color,
  visible,
}: {
  color: string;
  visible: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const bolts = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const pts = [
          new THREE.Vector3(0, -1.1, 0),
          new THREE.Vector3((i % 2 === 0 ? 1 : -1) * 0.4, -0.3, 0.15),
          new THREE.Vector3((i % 2 === 0 ? -1 : 1) * 0.35, 0.5, -0.15),
          new THREE.Vector3(0.12, 1.35, 0.1),
        ];
        const curve = new THREE.CatmullRomCurve3(pts);
        return new THREE.TubeGeometry(curve, 12, 0.022, 5, false);
      }),
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.visible = visible;
    if (!visible) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = t * 4.5;
    groupRef.current.children.forEach((child, idx) => {
      child.visible = Math.sin(t * 28 + idx * 1.9) > 0.05;
    });
  });

  return (
    <group ref={groupRef} visible={visible}>
      {bolts.map((geo, idx) => (
        <mesh
          key={idx}
          geometry={geo}
          rotation={[0, (idx / bolts.length) * Math.PI * 2, 0]}
          position={[Math.cos(idx) * 1.05, 0.1, Math.sin(idx) * 0.85]}
        >
          <meshBasicMaterial color={color} transparent opacity={0.95} />
        </mesh>
      ))}
    </group>
  );
}

function EnergyBlastSequence({
  move,
  beamActive,
  beamKey,
  onBeamComplete,
}: {
  move: SignatureMoveConfig;
  beamActive: boolean;
  beamKey: number;
  onBeamComplete?: () => void;
}) {
  const palmAnchorRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Group>(null);
  const beamSpinRef = useRef<THREE.Group>(null);
  const leftHandOrbRef = useRef<THREE.Mesh>(null);
  const rightHandOrbRef = useRef<THREE.Mesh>(null);
  const chargeOrbRef = useRef<THREE.Mesh>(null);
  const discRef = useRef<THREE.Mesh>(null);
  const shockRingRef = useRef<THREE.Mesh>(null);

  const beamElapsedRef = useRef(0);
  const completedRef = useRef(false);

  const tmpLeft = useRef(new THREE.Vector3());
  const tmpRight = useRef(new THREE.Vector3());
  const tmpPalm = useRef(new THREE.Vector3());
  const tmpDisc = useRef(new THREE.Vector3());

  useEffect(() => {
    beamElapsedRef.current = 0;
    completedRef.current = false;
  }, [beamKey, beamActive]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (!beamActive) {
      if (leftHandOrbRef.current) leftHandOrbRef.current.visible = false;
      if (rightHandOrbRef.current) rightHandOrbRef.current.visible = false;
      if (chargeOrbRef.current) chargeOrbRef.current.visible = false;
      if (discRef.current) discRef.current.visible = false;
      if (beamRef.current) beamRef.current.visible = false;
      if (shockRingRef.current) shockRingRef.current.visible = false;
      return;
    }

    beamElapsedRef.current += dt;
    const elapsed = beamElapsedRef.current;

    // 0.0s - 1.3s: Hands pull back / signature pose & charge Ki
    // 1.3s - 1.7s: Hands thrust forward to firing position
    // 1.7s - 5.0s: Beam fires directly from palm!
    // 5.0s - 5.5s: Hands lower -> Beam shuts off cleanly
    const chargeEnd = 1.3;
    const thrustEnd = 1.7;
    const fireEnd = 5.0;
    const lowerEnd = 5.5;

    if (elapsed > lowerEnd && !completedRef.current) {
      completedRef.current = true;
      onBeamComplete?.();
      return;
    }

    const isChargingBack = elapsed < chargeEnd;
    const isThrustingForward = elapsed >= chargeEnd && elapsed < thrustEnd;
    const isFiring = elapsed >= thrustEnd && elapsed <= fireEnd;
    const isLowering = elapsed > fireEnd && elapsed <= lowerEnd;
    const handsVisible = isChargingBack || isThrustingForward || isFiring || isLowering;

    const chargeProgress = THREE.MathUtils.clamp(elapsed / chargeEnd, 0, 1);
    const thrustProgress = THREE.MathUtils.clamp(
      (elapsed - chargeEnd) / (thrustEnd - chargeEnd),
      0,
      1
    );
    const lowerProgress = THREE.MathUtils.clamp(
      (elapsed - fireEnd) / (lowerEnd - fireEnd),
      0,
      1
    );

    const isSingleHand =
      move.poseStyle === "death_beam" ||
      move.poseStyle === "special_beam_cannon" ||
      move.poseStyle === "destructo_disc";

    const fireY =
      move.poseStyle === "special_beam_cannon"
        ? 0.92
        : move.poseStyle === "death_beam"
          ? 0.42
          : 0.22;
    const fireX = move.poseStyle === "death_beam" ? 0.22 : 0;
    const fireZ = 0.55;

    let lx = -0.14;
    let ly = fireY;
    let lz = fireZ;
    let rx = isSingleHand ? fireX : 0.14;
    let ry = fireY;
    let rz = fireZ;

    if (isChargingBack || isThrustingForward) {
      let backLx = -0.82;
      let backLy = -0.18;
      let backLz = -0.12;
      let backRx = -0.52;
      let backRy = -0.18;
      let backRz = -0.08;

      switch (move.poseStyle) {
        case "kamehameha":
          backLx = -0.82;
          backLy = -0.18;
          backLz = -0.12;
          backRx = -0.52;
          backRy = -0.18;
          backRz = -0.08;
          break;
        case "galick_gun":
          backLx = -0.95;
          backLy = 0.42;
          backLz = -0.08;
          backRx = -0.68;
          backRy = 0.25;
          backRz = -0.04;
          break;
        case "final_flash":
          backLx = -1.35;
          backLy = 0.25;
          backLz = 0.05;
          backRx = 1.35;
          backRy = 0.25;
          backRz = 0.05;
          break;
        case "masenko":
        case "full_power_up":
          backLx = -0.24;
          backLy = 1.48;
          backLz = 0.18;
          backRx = 0.24;
          backRy = 1.48;
          backRz = 0.18;
          break;
        case "special_beam_cannon":
          backRx = 0.14;
          backRy = 1.05;
          backRz = 0.45;
          break;
        case "death_beam":
          backRx = 0.36;
          backRy = 0.36;
          backRz = 0.18;
          break;
        case "burning_attack":
          backLx = Math.sin(t * 22) * 0.62;
          backLy = 0.24 + Math.cos(t * 18) * 0.32;
          backLz = 0.44;
          backRx = -Math.sin(t * 22) * 0.62;
          backRy = 0.24 - Math.cos(t * 18) * 0.32;
          backRz = 0.44;
          break;
        case "destructo_disc":
          backRx = 0.45;
          backRy = 1.42;
          backRz = 0.2;
          break;
        case "hakai_orb":
        case "tri_beam":
          backLx = -0.22;
          backLy = 0.25;
          backLz = 0.32;
          backRx = 0.22;
          backRy = 0.25;
          backRz = 0.32;
          break;
      }

      const blend = isThrustingForward ? THREE.MathUtils.smoothstep(thrustProgress, 0, 1) : 0;
      lx = THREE.MathUtils.lerp(backLx, -0.14, blend);
      ly = THREE.MathUtils.lerp(backLy, fireY, blend);
      lz = THREE.MathUtils.lerp(backLz, fireZ, blend);
      rx = THREE.MathUtils.lerp(backRx, isSingleHand ? fireX : 0.14, blend);
      ry = THREE.MathUtils.lerp(backRy, fireY, blend);
      rz = THREE.MathUtils.lerp(backRz, fireZ, blend);
    } else if (isLowering) {
      lx = THREE.MathUtils.lerp(-0.14, -0.42, lowerProgress);
      ly = THREE.MathUtils.lerp(fireY, -0.55, lowerProgress);
      lz = THREE.MathUtils.lerp(fireZ, 0.18, lowerProgress);
      rx = THREE.MathUtils.lerp(isSingleHand ? fireX : 0.14, 0.42, lowerProgress);
      ry = THREE.MathUtils.lerp(fireY, -0.55, lowerProgress);
      rz = THREE.MathUtils.lerp(fireZ, 0.18, lowerProgress);
    }

    if (isSingleHand) {
      tmpPalm.current.set(rx, ry, rz);
    } else {
      tmpPalm.current.set((lx + rx) * 0.5, (ly + ry) * 0.5, (lz + rz) * 0.5);
    }

    if (palmAnchorRef.current) {
      palmAnchorRef.current.position.lerp(tmpPalm.current, isThrustingForward ? 0.5 : 0.35);
    }

    if (leftHandOrbRef.current && rightHandOrbRef.current) {
      leftHandOrbRef.current.visible = handsVisible && !isSingleHand;
      rightHandOrbRef.current.visible = handsVisible;

      if (handsVisible) {
        tmpLeft.current.set(lx, ly, lz);
        tmpRight.current.set(rx, ry, rz);
        leftHandOrbRef.current.position.lerp(tmpLeft.current, isThrustingForward ? 0.5 : 0.35);
        rightHandOrbRef.current.position.lerp(tmpRight.current, isThrustingForward ? 0.5 : 0.35);

        const fadeScale = isLowering ? 1 - lowerProgress : 1;
        const handPulse = (0.12 + chargeProgress * 0.08) * (1 + Math.sin(t * 26) * 0.15) * fadeScale;
        leftHandOrbRef.current.scale.setScalar(Math.max(0.001, handPulse));
        rightHandOrbRef.current.scale.setScalar(
          Math.max(0.001, move.poseStyle === "death_beam" ? handPulse * 0.6 : handPulse)
        );
      }
    }

    if (chargeOrbRef.current) {
      const showCharge = isChargingBack || isThrustingForward || isFiring;
      chargeOrbRef.current.visible = showCharge;
      if (showCharge) {
        const pulse = 1 + Math.sin(t * 24) * 0.14;
        const scaleMult =
          move.spiralStyle === "massive_sphere"
            ? 1.3
            : move.spiralStyle === "laser"
              ? 0.36
              : move.spiralStyle === "tight_drill"
                ? 0.55
                : 0.92;
        const chargeScale = isChargingBack
          ? THREE.MathUtils.clamp(chargeProgress, 0.2, 1.0) * scaleMult * pulse
          : scaleMult * 1.08 * pulse;
        chargeOrbRef.current.scale.setScalar(chargeScale);
      }
    }

    if (discRef.current) {
      const showDisc = move.spiralStyle === "disc" && (isChargingBack || isThrustingForward || isFiring);
      discRef.current.visible = showDisc;
      if (showDisc) {
        discRef.current.rotation.z = t * 24;
        const forwardDist = isFiring ? (elapsed - thrustEnd) * 4.2 : 0;
        tmpDisc.current.set(0, 0, forwardDist);
        discRef.current.position.lerp(tmpDisc.current, 0.38);
      }
    }

    if (beamRef.current) {
      if (isFiring && move.spiralStyle !== "disc") {
        const progress = THREE.MathUtils.clamp((elapsed - thrustEnd) / 0.28, 0.08, 1);
        const fadeOut =
          elapsed > fireEnd - 0.35
            ? THREE.MathUtils.clamp(1 - (elapsed - (fireEnd - 0.35)) / 0.35, 0, 1)
            : 1;
        beamRef.current.visible = true;
        beamRef.current.scale.set(fadeOut, fadeOut, progress);
        if (beamSpinRef.current) {
          beamSpinRef.current.rotation.y = t * (move.spiralStyle === "tight_drill" ? 18 : 9);
        }
      } else {
        beamRef.current.visible = false;
      }
    }

    if (shockRingRef.current) {
      if (elapsed < thrustEnd + 1.0) {
        const p = (elapsed % 0.9) / 0.9;
        shockRingRef.current.visible = true;
        shockRingRef.current.scale.setScalar(0.6 + p * 3.8);
        (shockRingRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.8;
      } else {
        shockRingRef.current.visible = false;
      }
    }
  });

  const r = move.beamRadius;

  return (
    <group position={[0, 0, 0]}>
      <mesh ref={shockRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]} visible={false}>
        <ringGeometry args={[0.8, 1.05, 48]} />
        <meshBasicMaterial color={move.beamColor} transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>

      <mesh ref={leftHandOrbRef} visible={false} renderOrder={12}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshBasicMaterial color={move.beamColor} />
      </mesh>
      <mesh ref={rightHandOrbRef} visible={false} renderOrder={12}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshBasicMaterial color={move.beamSecondary} />
      </mesh>

      <group ref={palmAnchorRef} position={[0, 0.22, 0.55]}>
        <mesh ref={chargeOrbRef} position={[0, 0, 0]} visible={false} renderOrder={13}>
          <sphereGeometry args={[0.32, 32, 32]} />
          <meshBasicMaterial color={move.beamCore} />
        </mesh>

        <mesh ref={discRef} rotation={[Math.PI / 2.2, 0, 0]} visible={false} renderOrder={14}>
          <cylinderGeometry args={[0.78, 0.78, 0.04, 32]} />
          <meshBasicMaterial color={move.beamColor} transparent opacity={0.92} />
        </mesh>

        <group ref={beamRef} position={[0, 0, 0]} visible={false}>
          <group ref={beamSpinRef} rotation={[Math.PI / 2, 0, 0]}>
            <mesh position={[0, 5.5, 0]} renderOrder={14}>
              <cylinderGeometry args={[r * 0.65, r * 0.85, 11, 24]} />
              <meshBasicMaterial color={move.beamCore} />
            </mesh>
            <mesh position={[0, 5.5, 0]} renderOrder={14}>
              <cylinderGeometry args={[r * 1.45, r * 1.8, 11, 24, 1, true]} />
              <meshBasicMaterial
                color={move.beamColor}
                transparent
                opacity={0.65}
                side={THREE.DoubleSide}
              />
            </mesh>
            {move.spiralStyle !== "laser" &&
              (move.spiralStyle === "tight_drill"
                ? [0.6, 1.5, 2.5, 3.5, 4.5, 5.6, 6.8, 8.0, 9.2]
                : [0.8, 2.4, 4.2, 6.4, 8.8]
              ).map((yPos, i) => (
                <mesh
                  key={i}
                  position={[0, yPos, 0]}
                  rotation={[Math.PI / 2, move.spiralStyle === "tight_drill" ? i * 0.45 : 0, 0]}
                  renderOrder={15}
                >
                  <torusGeometry
                    args={[
                      r * 2.0 + i * (move.spiralStyle === "tight_drill" ? 0.02 : 0.05),
                      move.spiralStyle === "tight_drill" ? 0.032 : 0.045,
                      12,
                      32,
                    ]}
                  />
                  <meshBasicMaterial color={move.beamSecondary} transparent opacity={0.88} />
                </mesh>
              ))}
          </group>
        </group>
      </group>
    </group>
  );
}

function CharacterCenterStage({
  characterName,
  formName,
  race,
  imageUrl,
  powerActive,
  beamActive,
  beamKey,
  onBeamComplete,
}: {
  characterName: string;
  formName: string;
  race: string;
  imageUrl?: string;
  powerActive: boolean;
  beamActive: boolean;
  beamKey: number;
  onBeamComplete?: () => void;
}) {
  const aura = useMemo(
    () => resolveAuraConfig(characterName, formName, race),
    [characterName, formName, race]
  );

  const move = useMemo(
    () => resolveSignatureMove(characterName, formName, race),
    [characterName, formName, race]
  );

  const texture = useSafeProxyTexture(imageUrl);
  const auraShellRef = useRef<THREE.Mesh>(null);
  const outerAuraRef = useRef<THREE.Mesh>(null);
  const pillarAuraRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const groundWaveRef = useRef<THREE.Mesh>(null);
  const fadeRef = useRef(0);

  const planeDimensions = useMemo<[number, number]>(() => {
    const img = texture?.image as { width?: number; height?: number } | undefined;
    if (img?.width && img?.height && img.height > 0) {
      const targetHeight = 3.45;
      const aspect = img.width / img.height;
      return [Math.min(3.6, Math.max(1.5, targetHeight * aspect)), targetHeight];
    }
    return [2.5, 3.45];
  }, [texture]);

  const auraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: aura.intensity },
      uPrimary: { value: new THREE.Color(aura.primary) },
      uSecondary: { value: new THREE.Color(aura.secondary) },
      uOpacity: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [characterName, formName]
  );

  useEffect(() => {
    auraUniforms.uPrimary.value.set(aura.primary);
    auraUniforms.uSecondary.value.set(aura.secondary);
    auraUniforms.uIntensity.value = aura.intensity * 1.35;
  }, [aura, auraUniforms]);

  const showPower = powerActive || beamActive;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    auraUniforms.uTime.value = t;

    const targetFade = showPower ? 1 : 0;
    fadeRef.current = THREE.MathUtils.lerp(fadeRef.current, targetFade, 0.14);
    const f = fadeRef.current;

    auraUniforms.uOpacity.value = f * 0.95;

    if (auraShellRef.current) {
      auraShellRef.current.visible = f > 0.02;
      const pulse = 1 + Math.sin(t * 7) * 0.04 * f;
      auraShellRef.current.scale.set(1.65 * pulse, 2.25 * pulse, 0.85);
    }
    if (outerAuraRef.current) {
      outerAuraRef.current.visible = f > 0.02;
      (outerAuraRef.current.material as THREE.MeshBasicMaterial).opacity = f * 0.24;
    }
    if (pillarAuraRef.current) {
      pillarAuraRef.current.visible = f > 0.02;
      pillarAuraRef.current.rotation.y = t * 1.5;
      (pillarAuraRef.current.material as THREE.MeshBasicMaterial).opacity =
        f * (0.22 + Math.sin(t * 9) * 0.06);
    }
    if (haloRef.current) {
      haloRef.current.visible = f > 0.05;
      haloRef.current.rotation.z += dt * 1.8;
      (haloRef.current.material as THREE.MeshBasicMaterial).opacity = f * 0.82;
    }
    if (groundWaveRef.current) {
      groundWaveRef.current.visible = f > 0.05;
      if (f > 0.05) {
        const p = (t * 0.9) % 1;
        groundWaveRef.current.scale.setScalar(1 + p * 2.1);
        (groundWaveRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.75 * f;
      }
    }
  });

  return (
    <group>
      {/* Sleek Pedestal Floor */}
      <group position={[0, -1.58, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[2.5, 2.85, 0.24, 32]} />
          <meshStandardMaterial color="#0b1222" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.65, 1.82, 48]} />
          <meshBasicMaterial color={aura.primary} transparent opacity={showPower ? 0.95 : 0.45} />
        </mesh>
        <mesh position={[0, 0.132, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.15, 2.24, 48]} />
          <meshBasicMaterial color={aura.secondary} transparent opacity={showPower ? 0.85 : 0.35} />
        </mesh>
      </group>

      {/* Expanding Power-Up Ground Shockwave Ring */}
      <mesh ref={groundWaveRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.43, 0]} visible={false}>
        <ringGeometry args={[1.0, 1.25, 48]} />
        <meshBasicMaterial color={aura.primary} transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>

      {/* Single Character FIXED in the Center — NEVER moves or disappears */}
      <group position={[0, 0.15, 0]}>
        {/* Bright Volumetric GLSL Ki Aura Shell around Character */}
        <mesh
          ref={auraShellRef}
          position={[0, 0.1, -0.18]}
          scale={[1.65, 2.25, 0.85]}
          renderOrder={2}
          visible={false}
        >
          <sphereGeometry args={[1.05, 36, 36]} />
          <shaderMaterial
            vertexShader={AURA_VERTEX}
            fragmentShader={AURA_FRAGMENT}
            uniforms={auraUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Rising Ki Flame Pillar Around Character */}
        <mesh
          ref={pillarAuraRef}
          position={[0, 0.1, -0.25]}
          renderOrder={1}
          visible={false}
        >
          <cylinderGeometry args={[1.45, 1.75, 4.1, 32, 1, true]} />
          <meshBasicMaterial
            color={aura.primary}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Outer Secondary Energy Halo Shimmer */}
        <mesh
          ref={outerAuraRef}
          position={[0, 0.1, -0.35]}
          scale={[1.95, 2.55, 0.95]}
          renderOrder={1}
          visible={false}
        >
          <sphereGeometry args={[1.05, 24, 24]} />
          <meshBasicMaterial
            color={aura.secondary}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <LightningArcs color={aura.secondary} visible={showPower} />

        {/* Radiant Ki Ring Behind Character */}
        <mesh ref={haloRef} position={[0, 0.45, -0.45]} renderOrder={3} visible={false}>
          <torusGeometry args={[1.45, 0.04, 16, 64]} />
          <meshBasicMaterial color={aura.primary} transparent opacity={0} />
        </mesh>

        {/* Untouched Clean Character Portrait — Always Fixed & Crisp in Center */}
        {texture && (
          <mesh position={[0, 0.12, 0.35]} renderOrder={10}>
            <planeGeometry args={planeDimensions} />
            <meshBasicMaterial
              map={texture}
              transparent
              alphaTest={0.05}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Signature Beam from Hand */}
        <EnergyBlastSequence
          move={move}
          beamActive={beamActive}
          beamKey={beamKey}
          onBeamComplete={onBeamComplete}
        />
      </group>

      {/* Bright Rising Ki Sparkles during Power-Up */}
      {showPower && (
        <>
          <Sparkles
            count={160}
            scale={[5.2, 5.2, 5.2]}
            size={4.5}
            speed={2.4}
            color={aura.primary}
          />
          <Sparkles
            count={110}
            scale={[4.8, 5.0, 4.8]}
            size={3.8}
            speed={2.0}
            color={aura.secondary}
          />
        </>
      )}

      {/* Scene Lights */}
      <pointLight
        position={[0, 0.8, 2.2]}
        intensity={showPower ? 18 : 3.5}
        distance={14}
        color={aura.primary}
      />
      <pointLight
        position={[-2.5, 1.5, -1.5]}
        intensity={showPower ? 13 : 2.5}
        distance={14}
        color={aura.secondary}
      />
    </group>
  );
}

export default function DBZStage({
  characterName,
  formName,
  race = "Saiyan",
  imageUrl,
  powerActive,
  beamActive,
  beamKey,
  variant = "hero",
  onBeamComplete,
}: DBZStageProps) {
  const aura = useMemo(
    () => resolveAuraConfig(characterName, formName, race),
    [characterName, formName, race]
  );

  const glowing = powerActive || beamActive;

  return (
    <div
      className="relative w-full h-full overflow-hidden rounded-3xl transition-all duration-300"
      style={{
        background: glowing
          ? `radial-gradient(circle at 50% 48%, ${aura.primary}38 0%, ${aura.secondary}28 42%, #03050a 80%)`
          : `radial-gradient(circle at 50% 48%, ${aura.primary}18 0%, ${aura.secondary}10 38%, #03050a 80%)`,
      }}
    >
      <Canvas
        camera={{ position: [0, 1.5, variant === "chat" ? 5.6 : 6.2], fov: 46 }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#03050a"]} />
        <fog attach="fog" args={["#03050a", 9, 25]} />

        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 4]} intensity={1.8} color="#ffffff" />

        <Stars radius={50} depth={40} count={1600} factor={2.8} saturation={0.5} fade speed={0.5} />

        <CharacterCenterStage
          characterName={characterName}
          formName={formName}
          race={race}
          imageUrl={imageUrl}
          powerActive={powerActive}
          beamActive={beamActive}
          beamKey={beamKey}
          onBeamComplete={onBeamComplete}
        />

        <OrbitControls
          enableZoom={variant === "hero"}
          enablePan={false}
          maxPolarAngle={Math.PI / 1.85}
          minPolarAngle={Math.PI / 4}
          minAzimuthAngle={-Math.PI / 4}
          maxAzimuthAngle={Math.PI / 4}
          autoRotate={false}
        />
      </Canvas>

      <div
        className="pointer-events-none absolute inset-0 transition-all duration-300"
        style={{
          boxShadow: glowing
            ? `inset 0 0 110px ${aura.primary}55, inset 0 0 55px ${aura.secondary}44`
            : "inset 0 0 60px rgba(0, 0, 0, 0.45)",
        }}
      />
    </div>
  );
}
