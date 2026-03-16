import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Line } from "@react-three/drei";

export default function RaymarchedCube() {
  const meshRef = useRef<THREE.Mesh>(null!);

  // Shader material for raymarching
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCameraPos: { value: new THREE.Vector3() },
      },
      vertexShader: /* glsl */`
        varying vec3 vPosition;
        varying vec3 vWorldPos;
        void main() {
          vPosition = position; 
          vec4 worldPos = modelMatrix * vec4(position,1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */`
        precision highp float;
        uniform float uTime;
        uniform vec3 uCameraPos; // camera world position
        varying vec3 vPosition;
        varying vec3 vWorldPos;

        float sphereSDF(vec3 p, float r) {
          return length(p) - r;
        }

        float rayMarch(vec3 ro, vec3 rd) {
          vec3 p = ro;
          for(int i=0;i<128;i++){
            float d = sphereSDF(p-vec3(0.,0.,-40.03),6.);
            if(d < 0.01) return distance(p, ro);
            p += rd*d;
          }
          return -1.;
        }

        void main() {
          vec3 ro = vWorldPos;
          vec3 rd = normalize(vWorldPos - uCameraPos); // direction from camera to pixel

          float dist = rayMarch(ro, rd);

          vec3 color;
          if(dist > 0.0) 
          {
            color = vec3(1.,0.,0.);
          }
          else
          {
            color = vec3(0.0);
          }
//          color = rd;
          gl_FragColor = vec4(color,1.0);
        }
      `,
    });
  }, []);

useFrame(({ camera, clock }) => {
  material.uniforms.uTime.value = clock.getElapsedTime();
  material.uniforms.uCameraPos.value = camera.position;
});

  // Generate cube edge points for drei Line
  const edges = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const size = 0.5; // half size of cube
    const corners = [
      [-size, -size, -size],
      [size, -size, -size],
      [size, size, -size],
      [-size, size, -size],
      [-size, -size, size],
      [size, -size, size],
      [size, size, size],
      [-size, size, size],
    ];

    // Cube edges: 12 edges
    const edgeIndices = [
      [0,1],[1,2],[2,3],[3,0], // bottom
      [4,5],[5,6],[6,7],[7,4], // top
      [0,4],[1,5],[2,6],[3,7], // sides
    ];

    for (const [a,b] of edgeIndices) {
      points.push(new THREE.Vector3(...corners[a]));
      points.push(new THREE.Vector3(...corners[b]));
    }
    return points;
  }, []);

  return (
    <group>
      {/* Cube with raymarching shader */}
      <mesh ref={meshRef} material={material}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>

      {/* Blue cube edges using drei Line */}
      <Line
        points={edges}
        color="blue"
        lineWidth={5} // in pixels
        dashed={false}
      />
    </group>
  );
}