import { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, RoundedBox } from '@react-three/drei';
import { Cpu } from 'lucide-react';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function HardwareSculpture({ pointer }) {
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetY = (pointer.current.x * 0.35) + state.clock.elapsedTime * 0.22;
    const targetX = pointer.current.y * 0.2;
    groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * Math.min(1, delta * 3);
    groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * Math.min(1, delta * 3);
  });

  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef}>
        {/* Precision GaN Hub Chassis */}
        <RoundedBox args={[2.1, 1.35, 0.72]} radius={0.14} smoothness={4} position={[0, -0.1, 0]}>
          <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.24} />
        </RoundedBox>
        {/* Anodized Accent Ring */}
        <mesh position={[0, -0.1, 0.38]}>
          <torusGeometry args={[0.38, 0.045, 24, 64]} />
          <meshStandardMaterial color="#6d5dfc" emissive="#5b4bff" emissiveIntensity={0.6} metalness={0.5} roughness={0.2} />
        </mesh>
        {/* USB-C Precision Ports */}
        {[-0.55, -0.18, 0.55].map((xPos, idx) => (
          <RoundedBox key={idx} args={[0.22, 0.1, 0.08]} radius={0.03} position={[xPos, -0.42, 0.37]}>
            <meshStandardMaterial color={idx === 2 ? '#10b981' : '#94a3b8'} metalness={0.85} roughness={0.2} />
          </RoundedBox>
        ))}
        {/* Orbiting Acoustic Ring */}
        <mesh rotation={[Math.PI / 3, 0.25, 0]} position={[0.15, 0.52, -0.1]}>
          <torusGeometry args={[1.38, 0.035, 20, 96]} />
          <meshStandardMaterial color="#b7f7df" metalness={0.65} roughness={0.18} />
        </mesh>
      </group>
    </Float>
  );
}

function StaticFallback() {
  return (
    <div className="relative flex h-[340px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/15 bg-slate-900/70 p-6 text-center sm:h-[400px]">
      <div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand/25 text-mint-bright ring-1 ring-white/15">
        <Cpu size={36} />
      </div>
      <p className="mt-4 font-display text-lg font-bold text-white">GaN III · Acoustic Hardware</p>
      <p className="mt-1 max-w-xs text-xs text-slate-300">
        Precision-engineered accessories tested for thermal stability and daily endurance.
      </p>
    </div>
  );
}

export default function HeroHardware3D() {
  const pointer = useRef({ x: 0, y: 0 });
  const [canRender3D, setCanRender3D] = useState(false);
  const [canvasElement, setCanvasElement] = useState(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) setCanRender3D(true);
    } catch {
      setCanRender3D(false);
    }
  }, []);

  useEffect(() => {
    if (!canvasElement) return undefined;
    const handleContextLost = (event) => {
      event.preventDefault();
      setCanRender3D(false);
    };
    canvasElement.addEventListener('webglcontextlost', handleContextLost);
    return () => canvasElement.removeEventListener('webglcontextlost', handleContextLost);
  }, [canvasElement]);

  if (!canRender3D) return <StaticFallback />;

  return (
    <WebGLErrorBoundary fallback={<StaticFallback />}>
      <div
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointer.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          pointer.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        }}
        onPointerLeave={() => {
          pointer.current = { x: 0, y: 0 };
        }}
        className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-white/15 bg-slate-950/55 shadow-2xl sm:h-[420px]"
      >
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.2, 4.4], fov: 42 }}
          onCreated={({ gl }) => setCanvasElement(gl.domElement)}
        >
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 5, 4]} intensity={1.4} color="#ffffff" />
          <pointLight position={[-3, -2, 3]} intensity={1.1} color="#6d5dfc" />
          <Suspense fallback={null}>
            <HardwareSculpture pointer={pointer} />
            <Environment preset="city" />
          </Suspense>
        </Canvas>
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/75 px-3.5 py-2.5 backdrop-blur-md">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-mint-bright">Interactive 3D Preview</p>
            <p className="font-display text-xs font-semibold text-white">Precision GaN & Acoustic Architecture</p>
          </div>
          <span className="rounded-md bg-white/10 px-2 py-1 text-[10px] font-semibold text-slate-200">
            Move cursor
          </span>
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
