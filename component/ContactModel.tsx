'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useMediaQuery } from 'react-responsive';
import Model from './ModelContact';
import { useEffect, useState } from 'react';

// On touch screens OrbitControls sets touch-action: none, which traps the page
// scroll whenever a finger lands on the canvas. Allow vertical page scroll again.
function TouchScrollFix() {
    const gl = useThree((s) => s.gl);
    useEffect(() => {
        gl.domElement.style.touchAction = 'pan-y';
    }, [gl]);
    return null;
}

export default function ContactModel() {
    const isTablet = useMediaQuery({ query: '(max-width: 1024px)' });
    const [isDark, setIsDark] = useState(true);

    useEffect(() => {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const check = () =>
            setIsDark(mq.matches || document.documentElement.classList.contains('dark'));
        check();

        mq.addEventListener('change', check);
        const observer = new MutationObserver(check);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        });

        return () => {
            mq.removeEventListener('change', check);
            observer.disconnect();
        };
    }, []);

    return (
        <Canvas
            camera={{ position: [0, 0, 25], fov: 45 }}
            className="h-full w-full rounded-2xl bg-[#eeecdd] dark:bg-slate-900"
        >
            <ambientLight intensity={isDark ? 0.2 : 0.5} color="#1a1a40" />
            <ambientLight intensity={isDark ? 0.5 : 2} color="#eedde7" />
            <directionalLight position={[5, 5, 5]} intensity={isDark ? 1 : 5} />
            <OrbitControls
                makeDefault
                enableZoom={!isTablet}
                enablePan={false}
                maxDistance={5}
                minDistance={0}
                maxPolarAngle={Math.PI / 2.2}
                minPolarAngle={Math.PI / 3}
                maxAzimuthAngle={Math.PI / 12}
                minAzimuthAngle={-Math.PI / 12}
                enableDamping={true}
                dampingFactor={0.05}
                target={[0, 0, 0]}
            />
            <TouchScrollFix />
            <Model
                scale={isTablet ? 0.7 : 1}
                position={isTablet ? [0, -0.5, 1] : [0, -0.8, 0]}
                rotation={[0, -Math.PI / 8, 0]}
            />
        </Canvas>
    );
}