import dynamic from "next/dynamic";

// Dynamic import with SSR disabled since Three.js requires browser APIs
export const AnimatedBackground3D = dynamic(() => import("./AnimatedBackground3D"), {
    ssr: false,
    loading: () => null,
});

export default AnimatedBackground3D;
