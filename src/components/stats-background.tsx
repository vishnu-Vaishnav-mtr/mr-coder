import { useRef, useMemo } from "react";
import { useInView } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useIsMounted, useMediaQuery } from "@/lib/use-client";


import { useQualityProfile } from "@/lib/quality";

function generateSphere(count: number) {
    const points = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const r = 1.2 * Math.sqrt(Math.random());
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(2 * Math.random() - 1);
        points[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        points[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        points[i * 3 + 2] = r * Math.cos(phi);
    }
    return points;
}

function Stars(props: Partial<React.ComponentProps<typeof Points>>) {
    const quality = useQualityProfile();
    const ref = useRef<THREE.Points>(null);
    
    const sphere = useMemo(() => {
        const count = quality === "high" ? 600 : quality === "medium" ? 300 : 150;
        return generateSphere(count);
    }, [quality]);

    useFrame((state, delta) => {
        if (ref.current) {
            ref.current.rotation.x -= delta / 10;
            ref.current.rotation.y -= delta / 15;
        }
    });

    return (
        <group rotation={[0, 0, Math.PI / 4]}>
            <Points ref={ref} positions={sphere} stride={3} frustumCulled={false} {...props}>
                <PointMaterial
                    transparent
                    color="#38bdf8"
                    size={0.002}
                    sizeAttenuation={true}
                    depthWrite={false}
                />
            </Points>
        </group>
    );
}

import { ViewportLoader } from "@/components/viewport-loader";

export function StatsBackground() {
    const isMobile = useMediaQuery("(max-width: 767px)", true);
    const isMounted = useIsMounted();
    const sceneRef = useRef<HTMLDivElement>(null);
    const sceneActive = useInView(sceneRef, { margin: "200px" });

    return (
        <div ref={sceneRef} className="absolute inset-0 z-0 pointer-events-none">
            <ViewportLoader minHeight="100%">
                {isMounted && (
                    <Canvas 
                        camera={{ position: [0, 0, 1] }} 
                        dpr={isMobile ? [0.5, 1] : [1, 1]}
                        frameloop={!sceneActive ? "never" : isMobile ? "demand" : "always"}
                    >
                        <Stars />
                    </Canvas>
                )}
            </ViewportLoader>
        </div>
    );
}
