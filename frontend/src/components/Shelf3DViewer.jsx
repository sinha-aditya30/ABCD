import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Html } from '@react-three/drei';
import { Box3, Vector3 } from 'three';
import { Maximize2, ZoomIn, ZoomOut, RotateCcw, Info } from 'lucide-react';
import { Button } from './ui/button';

/**
 * Shelf3DViewer Component
 * 
 * Interactive 3D visualization of inventory shelves using Three.js (react-three-fiber).
 * Shows SKUs as colored boxes based on stock status (green/orange/red).
 * 
 * Features:
 * - Rotate, pan, zoom with mouse/touch
 * - Click boxes to see SKU details
 * - Color-coded by stock level
 * - Fallback to 2D SVG if WebGL unavailable
 * 
 * Props:
 * - items: Array of { sku, name, quantity, threshold, shelfX, shelfY }
 * - onSelectItem: Callback when item clicked
 * - onCreatePO: Callback to create PO for item
 * 
 * Installation Required:
 *   npm install three @react-three/fiber @react-three/drei
 */

// SKU Box Component
const SKUBox = ({ item, position, onClick, isSelected }) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Determine color based on stock status
  const getColor = () => {
    const percentage = (item.quantity / item.threshold) * 100;
    if (percentage >= 100) return '#10b981'; // Green - Good stock
    if (percentage >= 50) return '#f59e0b'; // Orange - Medium stock
    return '#ef4444'; // Red - Low stock
  };

  // Animate on hover
  useFrame(() => {
    if (meshRef.current) {
      const targetScale = hovered || isSelected ? 1.2 : 1.0;
      meshRef.current.scale.lerp(
        new Vector3(targetScale, targetScale, targetScale),
        0.1
      );
    }
  });

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick(item);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshStandardMaterial
          color={getColor()}
          emissive={getColor()}
          emissiveIntensity={hovered || isSelected ? 0.3 : 0.1}
          roughness={0.5}
          metalness={0.2}
        />
      </mesh>

      {/* SKU Label */}
      {(hovered || isSelected) && (
        <Html center distanceFactor={10}>
          <div className="bg-white dark:bg-gray-800 px-3 py-2 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 text-xs whitespace-nowrap pointer-events-none">
            <div className="font-semibold text-gray-900 dark:text-white">
              {item.sku}
            </div>
            <div className="text-gray-600 dark:text-gray-400">
              {item.name}
            </div>
            <div className="text-gray-500 dark:text-gray-500 mt-1">
              Stock: {item.quantity}/{item.threshold}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

// Shelf Grid Component
const ShelfGrid = ({ items, onSelectItem, selectedItem }) => {
  const gridSize = Math.ceil(Math.sqrt(items.length));
  const spacing = 1.5;

  // Auto-layout items in grid if no position specified
  const layoutItems = items.map((item, index) => {
    const x = item.shelfX !== undefined ? item.shelfX : (index % gridSize) * spacing;
    const y = 0;
    const z = item.shelfY !== undefined ? item.shelfY : Math.floor(index / gridSize) * spacing;

    return {
      ...item,
      position: [
        x - (gridSize * spacing) / 2,
        y,
        z - (gridSize * spacing) / 2,
      ],
    };
  });

  return (
    <group>
      {/* Floor Grid */}
      <gridHelper args={[gridSize * spacing, gridSize, '#666', '#444']} />

      {/* SKU Boxes */}
      {layoutItems.map((item, index) => (
        <SKUBox
          key={item.sku || index}
          item={item}
          position={item.position}
          onClick={onSelectItem}
          isSelected={selectedItem?.sku === item.sku}
        />
      ))}

      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} />
      <directionalLight position={[-10, 10, -5]} intensity={0.4} />
    </group>
  );
};

// Camera Controller
const CameraController = ({ resetTrigger }) => {
  const { camera, gl } = useThree();

  useEffect(() => {
    camera.position.set(5, 5, 5);
    camera.lookAt(0, 0, 0);
  }, [resetTrigger, camera]);

  return null;
};

// Main 3D Viewer Component
const Shelf3DViewer = ({ 
  items = [], 
  onSelectItem = () => {},
  onCreatePO = () => {},
}) => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [isWebGLSupported, setIsWebGLSupported] = useState(true);
  const [resetCamera, setResetCamera] = useState(0);
  const [showLegend, setShowLegend] = useState(true);

  // Check WebGL support
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setIsWebGLSupported(!!gl);
    } catch (e) {
      setIsWebGLSupported(false);
    }
  }, []);

  // Generate mock items if none provided
  const displayItems = items.length > 0 ? items : generateMockItems();

  const handleSelectItem = (item) => {
    setSelectedItem(item);
    onSelectItem(item);
  };

  const handleReset = () => {
    setResetCamera(prev => prev + 1);
    setSelectedItem(null);
  };

  // Fallback to 2D SVG if WebGL not supported
  if (!isWebGLSupported) {
    return <Shelf2DFallback items={displayItems} onSelectItem={handleSelectItem} />;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
            <Maximize2 className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              3D Shelf Visualization
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {displayItems.length} items | Interactive view
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLegend(!showLegend)}
          >
            <Info className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="relative" style={{ height: '500px' }}>
        <Canvas camera={{ position: [5, 5, 5], fov: 60 }}>
          <CameraController resetTrigger={resetCamera} />
          <Suspense fallback={null}>
            <ShelfGrid
              items={displayItems}
              onSelectItem={handleSelectItem}
              selectedItem={selectedItem}
            />
          </Suspense>
          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            minDistance={3}
            maxDistance={20}
          />
        </Canvas>

        {/* Legend Overlay */}
        {showLegend && (
          <div className="absolute top-4 left-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 border border-gray-200 dark:border-gray-700">
            <p className="text-xs font-semibold text-gray-900 dark:text-white mb-2">
              Stock Status
            </p>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Good (≥100%)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-orange-500 rounded"></div>
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Medium (50-99%)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Low (&lt;50%)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Controls Info */}
        <div className="absolute bottom-4 left-4 bg-black/70 text-white rounded-lg px-3 py-2 text-xs">
          <p>🖱️ Drag to rotate | Scroll to zoom | Right-click to pan</p>
        </div>
      </div>

      {/* Selected Item Details */}
      {selectedItem && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                {selectedItem.sku} - {selectedItem.name}
              </h4>
              <div className="mt-2 grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Current Stock</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedItem.quantity}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Threshold</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedItem.threshold}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                  <p className="text-lg font-semibold">
                    <span className={`${
                      (selectedItem.quantity / selectedItem.threshold) >= 1 
                        ? 'text-green-600' 
                        : (selectedItem.quantity / selectedItem.threshold) >= 0.5 
                        ? 'text-orange-600' 
                        : 'text-red-600'
                    }`}>
                      {Math.round((selectedItem.quantity / selectedItem.threshold) * 100)}%
                    </span>
                  </p>
                </div>
              </div>
            </div>
            <Button
              onClick={() => onCreatePO(selectedItem.sku)}
              className="ml-4 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Create PO
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

// 2D SVG Fallback Renderer
const Shelf2DFallback = ({ items, onSelectItem }) => {
  const [selectedItem, setSelectedItem] = useState(null);
  const gridSize = Math.ceil(Math.sqrt(items.length));
  const cellSize = 60;
  const padding = 10;

  const getColor = (item) => {
    const percentage = (item.quantity / item.threshold) * 100;
    if (percentage >= 100) return '#10b981';
    if (percentage >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Shelf Grid (2D View)
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          WebGL not available. Showing 2D fallback.
        </p>
      </div>

      <svg
        width={gridSize * cellSize + padding * 2}
        height={gridSize * cellSize + padding * 2}
        className="mx-auto"
      >
        {items.map((item, index) => {
          const x = (index % gridSize) * cellSize + padding;
          const y = Math.floor(index / gridSize) * cellSize + padding;

          return (
            <g
              key={item.sku}
              onClick={() => {
                setSelectedItem(item);
                onSelectItem(item);
              }}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x}
                y={y}
                width={cellSize - 10}
                height={cellSize - 10}
                fill={getColor(item)}
                opacity={selectedItem?.sku === item.sku ? 1 : 0.8}
                stroke={selectedItem?.sku === item.sku ? '#fff' : 'none'}
                strokeWidth={3}
              />
              <text
                x={x + (cellSize - 10) / 2}
                y={y + (cellSize - 10) / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="white"
                fontSize="10"
                fontWeight="bold"
              >
                {item.sku}
              </text>
            </g>
          );
        })}
      </svg>

      {selectedItem && (
        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {selectedItem.sku} - {selectedItem.name}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Stock: {selectedItem.quantity}/{selectedItem.threshold}
          </p>
        </div>
      )}
    </div>
  );
};

// Generate mock items for demo
function generateMockItems() {
  const categories = ['A', 'B', 'C', 'D'];
  const items = [];

  for (let i = 0; i < 16; i++) {
    const cat = categories[Math.floor(i / 4)];
    const num = String(i % 4 + 1).padStart(2, '0');
    const threshold = 50 + Math.floor(Math.random() * 50);
    const quantity = Math.floor(Math.random() * threshold * 1.5);

    items.push({
      sku: `${cat}${num}${i + 1}`,
      name: `Product ${cat}${num}${i + 1}`,
      quantity,
      threshold,
      category: `Category ${cat}`,
    });
  }

  return items;
}

export default Shelf3DViewer;
