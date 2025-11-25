/* eslint-disable react/no-unknown-property */
/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck - Three.js/R3F has complex type definitions that conflict with strict mode
import { useRef, useMemo, Suspense } from "react";
import type { FC, CSSProperties } from "react";
import { Canvas, useFrame, extend } from "@react-three/fiber";
import { Float, MeshDistortMaterial, MeshWobbleMaterial, Sphere, Box, Torus, Icosahedron } from "@react-three/drei";
import * as THREE from "three";

extend({ BufferAttribute: THREE.BufferAttribute });

interface FloatingShapeProps {
    position: [number, number, number];
    color: string;
    speed?: number;
    rotationIntensity?: number;
    floatIntensity?: number;
    scale?: number;
    type?: "sphere" | "box" | "torus" | "icosahedron";
}

const FloatingShape: FC<FloatingShapeProps> = ({
    position,
    color,
    speed = 1,
    rotationIntensity = 1,
    floatIntensity = 1,
    scale = 1,
    type = "sphere",
}) => {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3 * speed) * 0.2;
            meshRef.current.rotation.y += 0.005 * speed;
        }
    });

    const renderShape = () => {
        switch (type) {
            case "box":
                return (
                    <Box args={[1, 1, 1]} ref={meshRef} scale={scale}>
                        <MeshWobbleMaterial
                            attach="material"
                            color={color}
                            factor={0.4}
                            speed={2}
                            transparent
                            opacity={0.8}
                        />
                    </Box>
                );
            case "torus":
                return (
                    <Torus args={[1, 0.4, 16, 32]} ref={meshRef} scale={scale}>
                        <MeshDistortMaterial
                            attach="material"
                            color={color}
                            distort={0.3}
                            speed={2}
                            transparent
                            opacity={0.7}
                        />
                    </Torus>
                );
            case "icosahedron":
                return (
                    <Icosahedron args={[1, 1]} ref={meshRef} scale={scale}>
                        <MeshDistortMaterial
                            attach="material"
                            color={color}
                            distort={0.4}
                            speed={1.5}
                            transparent
                            opacity={0.75}
                        />
                    </Icosahedron>
                );
            default:
                return (
                    <Sphere args={[1, 32, 32]} ref={meshRef} scale={scale}>
                        <MeshDistortMaterial
                            attach="material"
                            color={color}
                            distort={0.5}
                            speed={2}
                            transparent
                            opacity={0.8}
                        />
                    </Sphere>
                );
        }
    };

    return (
        <Float speed={speed * 2} rotationIntensity={rotationIntensity} floatIntensity={floatIntensity}>
            <group position={position}>{renderShape()}</group>
        </Float>
    );
};

interface ParticleFieldProps {
    count?: number;
}

const ParticleField: FC<ParticleFieldProps> = ({ count = 200 }) => {
    const pointsRef = useRef<THREE.Points>(null);

    const particles = useMemo(() => {
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        const colorPalette = [
            new THREE.Color("#ff6b6b"),
            new THREE.Color("#4ecdc4"),
            new THREE.Color("#45b7d1"),
            new THREE.Color("#96ceb4"),
            new THREE.Color("#ffeaa7"),
            new THREE.Color("#dfe6e9"),
            new THREE.Color("#a29bfe"),
            new THREE.Color("#fd79a8"),
        ];

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            positions[i3] = (Math.random() - 0.5) * 20;
            positions[i3 + 1] = (Math.random() - 0.5) * 20;
            positions[i3 + 2] = (Math.random() - 0.5) * 20;

            const colorIndex = Math.floor(Math.random() * colorPalette.length);
            const selectedColor = colorPalette[colorIndex] ?? colorPalette[0]!;
            colors[i3] = selectedColor.r;
            colors[i3 + 1] = selectedColor.g;
            colors[i3 + 2] = selectedColor.b;
        }

        return { positions, colors };
    }, [count]);

    useFrame((state) => {
        if (pointsRef.current) {
            pointsRef.current.rotation.y = state.clock.elapsedTime * 0.02;
            pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.1;
        }
    });

    const positionAttr = useMemo(() => {
        const attr = new THREE.BufferAttribute(particles.positions, 3);
        return attr;
    }, [particles.positions]);

    const colorAttr = useMemo(() => {
        const attr = new THREE.BufferAttribute(particles.colors, 3);
        return attr;
    }, [particles.colors]);

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <primitive attach="attributes-position" object={positionAttr} />
                <primitive attach="attributes-color" object={colorAttr} />
            </bufferGeometry>
            <pointsMaterial size={0.05} vertexColors transparent opacity={0.6} sizeAttenuation />
        </points>
    );
};

const GradientBackground: FC = () => {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (meshRef.current) {
            const material = meshRef.current.material as THREE.ShaderMaterial;
            if (material.uniforms && material.uniforms.uTime) {
                material.uniforms.uTime.value = state.clock.elapsedTime;
            }
        }
    });

    const gradientShader = useMemo(
        () => ({
            uniforms: {
                uTime: { value: 0 },
                uColor1: { value: new THREE.Color("#667eea") },
                uColor2: { value: new THREE.Color("#764ba2") },
                uColor3: { value: new THREE.Color("#f093fb") },
                uColor4: { value: new THREE.Color("#f5576c") },
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float uTime;
                uniform vec3 uColor1;
                uniform vec3 uColor2;
                uniform vec3 uColor3;
                uniform vec3 uColor4;
                varying vec2 vUv;

                void main() {
                    vec2 uv = vUv;

                    // Animated gradient
                    float t1 = sin(uTime * 0.3) * 0.5 + 0.5;
                    float t2 = cos(uTime * 0.2) * 0.5 + 0.5;

                    vec3 color1 = mix(uColor1, uColor2, t1);
                    vec3 color2 = mix(uColor3, uColor4, t2);

                    vec3 finalColor = mix(color1, color2, uv.y + sin(uTime * 0.1 + uv.x * 3.0) * 0.1);

                    gl_FragColor = vec4(finalColor, 0.15);
                }
            `,
        }),
        []
    );

    return (
        <mesh ref={meshRef} position={[0, 0, -10]}>
            <planeGeometry args={[40, 40]} />
            <shaderMaterial {...gradientShader} transparent />
        </mesh>
    );
};

const Scene: FC = () => {
    const shapes = useMemo(
        () => [
            { position: [-4, 2, -2] as [number, number, number], color: "#ff6b6b", type: "sphere" as const, scale: 0.8, id: 1 },
            { position: [4, -1, -3] as [number, number, number], color: "#4ecdc4", type: "torus" as const, scale: 0.6, id: 2 },
            { position: [-3, -2, -1] as [number, number, number], color: "#45b7d1", type: "icosahedron" as const, scale: 0.7, id: 3 },
            { position: [3, 2.5, -4] as [number, number, number], color: "#a29bfe", type: "box" as const, scale: 0.5, id: 4 },
            { position: [0, -3, -2] as [number, number, number], color: "#fd79a8", type: "sphere" as const, scale: 0.6, id: 5 },
            { position: [-5, 0, -3] as [number, number, number], color: "#ffeaa7", type: "icosahedron" as const, scale: 0.5, id: 6 },
            { position: [5, 1, -2] as [number, number, number], color: "#96ceb4", type: "torus" as const, scale: 0.4, id: 7 },
            { position: [2, -2.5, -1] as [number, number, number], color: "#dfe6e9", type: "box" as const, scale: 0.6, id: 8 },
        ],
        []
    );

    const shapeConfigs = useMemo(
        () =>
            shapes.map((shape) => ({
                ...shape,
                speed: 0.5 + Math.random() * 0.5,
                rotationIntensity: 0.5 + Math.random() * 0.5,
                floatIntensity: 0.5 + Math.random() * 0.5,
            })),
        [shapes]
    );

    return (
        <>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff6b6b" />
            <pointLight position={[0, 10, -5]} intensity={0.8} color="#4ecdc4" />

            <GradientBackground />
            <ParticleField count={150} />

            {shapeConfigs.map((shape) => (
                <FloatingShape
                    key={shape.id}
                    position={shape.position}
                    color={shape.color}
                    type={shape.type}
                    scale={shape.scale}
                    speed={shape.speed}
                    rotationIntensity={shape.rotationIntensity}
                    floatIntensity={shape.floatIntensity}
                />
            ))}
        </>
    );
};

export const AnimatedBackground3D: FC = () => {
    return (
        <div
            style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                zIndex: 0,
                pointerEvents: "none",
            }}
        >
            <Canvas
                camera={{ position: [0, 0, 8], fov: 60 }}
                style={{ background: "transparent" }}
                gl={{ alpha: true, antialias: true }}
            >
                <Suspense fallback={null}>
                    <Scene />
                </Suspense>
            </Canvas>
        </div>
    );
};

export default AnimatedBackground3D;
