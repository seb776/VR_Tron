import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { XR, createXRStore } from '@react-three/xr'
import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import * as THREE from 'three'
import RaymarchedCube from './RaymarchedCube'

const store = createXRStore()

export default function App() {
  const [red, setRed] = useState(false)
  const refVideo = useRef<HTMLVideoElement>(null);
  const refMaterial = useRef<THREE.MeshBasicMaterial>(null);
const refMesh = useRef<THREE.Mesh>(null);
  function startStream() {
    navigator.mediaDevices.getDisplayMedia({ video: true })
    .then(stream => {
      (document.getElementById('video') as any).srcObject = stream;
      const videoTex = new THREE.VideoTexture(refVideo.current!);
      if (refMaterial.current) {
        console.log("updating mat", refMaterial.current)
        refMaterial.current.needsUpdate = true;
        refMaterial.current.map = videoTex;
      }
    })
    .catch(error => {
      console.error("Error accessing webcam: ", error);
    });
  }
  const IDE_SCALE = 1.5;
  return <>
    <button onClick={() => startStream()}>Stream</button>
    <video id="video" width="640" height="480" autoPlay ref={refVideo}></video>

    <button onClick={() => store.enterVR()}>Enter VR</button>
    <Canvas>
      <XR store={store}>
      {/* pointerEventsType={{ deny: 'grab' }} */}
        <mesh  onClick={() => setRed(!red)} rotation={[-1,0,0]} position={[0, 0.2, -0.7]} ref={refMesh} scale={[1.6*IDE_SCALE,0.9*IDE_SCALE,0.01]}>
          <boxGeometry />
          <meshBasicMaterial color={'white'} ref={refMaterial} />
        </mesh>
        <group position={[0,1,-2]}>
          <RaymarchedCube/>
        </group>
      </XR>
    </Canvas>
  </>
}
