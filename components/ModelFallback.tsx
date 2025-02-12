import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber/native';
import { Mesh } from 'three';

function LoadingBox() {
  const meshRef = React.useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta;
      meshRef.current.rotation.x += delta * 0.5;
    }
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#3b82f6" wireframe />
    </mesh>
  );
}

export default function ModelFallback() {
  return (
    <View className="absolute inset-0">
      <Canvas
        camera={{
          position: [0, 0, 3],
          fov: 50
        }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <LoadingBox />
      </Canvas>
      
      {/* Loading Overlay */}
      <View className="absolute inset-0 bg-black/20 flex items-center justify-center">
        <View className="bg-white/90 p-6 rounded-2xl flex items-center">
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text className="mt-4 text-gray-700 font-medium text-center">
            Đang tải model 3D...{'\n'}
            <Text className="text-sm text-gray-500">Vui lòng đợi trong giây lát</Text>
          </Text>
        </View>
      </View>
    </View>
  );
} 