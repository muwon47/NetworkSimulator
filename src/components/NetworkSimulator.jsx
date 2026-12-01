import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Handle,
  Position,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import "../css/NetworkSimulator.css";
import DataPackets from "./DataPackets.jsx";

const STEP_DURATION_S = 1.5; // 1.5 seconds

const ComputerIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);

const CustomNode = ({ data }) => {
  return (
    <div className="react-flow__node-custom">
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: "#555" }}
      />
      <div className="custom-node-icon">
        <ComputerIcon />
      </div>
      <div className="custom-node-label">{data.label}</div>
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: "#555" }}
      />
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

const edgeTypes = {
  default: DataPackets,
};

const CENTER_X = 600;
const CENTER_Y = 300;

const getStarTopology = (nodeCount) => {
  const nodes = [];
  const edges = [];
  const centerNodeId = "center";

  nodes.push({
    id: centerNodeId,
    position: { x: CENTER_X, y: CENTER_Y },
    data: { label: "Hub / Switch" },
    style: {
      backgroundColor: "#ffc107",
      color: "black",
      width: 100,
      height: 50,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "bold",
    },
  });

  for (let i = 0; i < nodeCount; i++) {
    const nodeId = `node-${i}`;
    const angle = (i / nodeCount) * 2 * Math.PI;
    const x = CENTER_X + 350 * Math.cos(angle);
    const y = CENTER_Y + 350 * Math.sin(angle);

    nodes.push({
      id: nodeId,
      position: { x, y },
      data: { label: `Device ${i + 1}` },
      type: "custom",
    });

    edges.push({
      id: `edge-${centerNodeId}-${nodeId}`,
      source: centerNodeId,
      target: nodeId,
      style: { stroke: "#888" },
    });
  }
  return { nodes, edges };
};

const getRingTopology = (nodeCount) => {
  const nodes = [];
  const edges = [];

  for (let i = 0; i < nodeCount; i++) {
    const nodeId = `node-${i}`;
    const angle = (i / nodeCount) * 2 * Math.PI;
    const x = CENTER_X + 350 * Math.cos(angle);
    const y = CENTER_Y + 350 * Math.sin(angle);

    nodes.push({
      id: nodeId,
      position: { x, y },
      data: { label: `Device ${i + 1}` },
      type: "custom",
    });

    const nextNodeId = `node-${(i + 1) % nodeCount}`;
    edges.push({
      id: `edge-${nodeId}-${nextNodeId}`,
      source: nodeId,
      target: nextNodeId,
      style: { stroke: "#888" },
    });
  }
  return { nodes, edges };
};

const getBusTopology = (nodeCount) => {
  const nodes = [];
  const edges = [];
  const busLineId = "bus-line";
  const busLength = (nodeCount + 1) * 180;

  const busStartY = CENTER_Y;
  const busStartX = CENTER_X - busLength / 2;
  const busEndX = CENTER_X + busLength / 2;

  nodes.push({
    id: "bus-start",
    position: { x: busStartX, y: busStartY },
    data: { label: null },
    draggable: false,
    style: {
      width: 15,
      height: 30,
      backgroundColor: "#343a40",
      borderColor: "#343a40",
    },
  });
  nodes.push({
    id: "bus-end",
    position: { x: busEndX, y: busStartY },
    data: { label: null },
    draggable: false,
    style: {
      width: 15,
      height: 30,
      backgroundColor: "#343a40",
      borderColor: "#343a40",
    },
  });

  edges.push({
    id: busLineId,
    source: "bus-start",
    target: "bus-end",
    style: { strokeWidth: 6, stroke: "#343a40" },
  });

  for (let i = 0; i < nodeCount; i++) {
    const nodeId = `node-${i}`;
    const x = busStartX + (i + 1) * 180;
    const y = busStartY + (i % 2 === 0 ? 120 : -120);

    nodes.push({
      id: nodeId,
      position: { x, y },
      data: { label: `Device ${i + 1}` },
      type: "custom",
    });

    const tapNodeId = `tap-${i}`;
    nodes.push({
      id: tapNodeId,
      position: { x, y: busStartY },
      data: { label: null },
      draggable: false,
      style: { width: 8, height: 8, backgroundColor: "#343a40" },
    });

    edges.push({
      id: `edge-tap-${nodeId}`,
      source: nodeId,
      target: tapNodeId,
      style: { stroke: "#888" },
    });
    edges.push({
      id: `edge-bus-${tapNodeId}`,
      source: "bus-start",
      target: tapNodeId,
      style: { stroke: "transparent" },
    });
  }

  return { nodes, edges };
};

const getMeshTopology = (nodeCount) => {
  const nodes = [];
  const edges = [];

  for (let i = 0; i < nodeCount; i++) {
    const nodeId = `node-${i}`;
    const angle = (i / nodeCount) * 2 * Math.PI;
    const x = CENTER_X + 400 * Math.cos(angle);
    const y = CENTER_Y + 400 * Math.sin(angle);

    nodes.push({
      id: nodeId,
      position: { x, y },
      data: { label: `Device ${i + 1}` },
      type: "custom",
    });

    for (let j = 0; j < i; j++) {
      const targetNodeId = `node-${j}`;
      edges.push({
        id: `edge-node-${i}-node-${j}`,
        source: nodeId,
        target: targetNodeId,
        style: { stroke: "#888" },
      });
    }
  }
  return { nodes, edges };
};

const topologyGenerators = {
  star: getStarTopology,
  ring: getRingTopology,
  bus: getBusTopology,
  mesh: getMeshTopology,
};

const getPacketPath = (topology, sourceId, targetId, nodeCount) => {
  if (!sourceId || !targetId || sourceId === targetId) return [];

  const sourceIndex = parseInt(sourceId.split("-")[1]);
  const targetIndex = parseInt(targetId.split("-")[1]);

  switch (topology) {
    case "star":
      return [
        { id: `edge-center-${sourceId}`, direction: "reverse" },
        { id: `edge-center-${targetId}`, direction: "forward" },
      ];

    case "mesh": {
      const highId = Math.max(sourceIndex, targetIndex);
      const lowId = Math.min(sourceIndex, targetIndex);
      const edgeId = `edge-node-${highId}-node-${lowId}`;
      const direction = sourceIndex > targetIndex ? "forward" : "reverse";
      return [{ id: edgeId, direction: direction }];
    }

    case "bus":
      return [
        { id: `edge-tap-${sourceId}`, direction: "forward" },
        { id: "bus-line", direction: "forward" },
        { id: `edge-tap-${targetId}`, direction: "reverse" },
      ];

    case "ring": {
      const path = [];
      let currentIndex = sourceIndex;
      while (currentIndex !== targetIndex) {
        const nextIndex = (currentIndex + 1) % nodeCount;
        path.push({
          id: `edge-node-${currentIndex}-node-${nextIndex}`,
          direction: "forward",
        });
        currentIndex = nextIndex;
      }
      return path;
    }

    default:
      return [];
  }
};

const TopologyGraph = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [currentTopology, setCurrentTopology] = useState("star");
  const [nodeCount, setNodeCount] = useState(5);
  const [animatedEdges, setAnimatedEdges] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);

  const [currentSource, setCurrentSource] = useState("node-0");
  const [currentTarget, setCurrentTarget] = useState("node-1");
  const [packetQueue, setPacketQueue] = useState([]);

  const deviceNodes = useMemo(() => {
    return Array.from({ length: nodeCount }, (_, i) => ({
      id: `node-${i}`,
      label: `Device ${i + 1}`,
    }));
  }, [nodeCount]);

  useEffect(() => {
    if (
      !deviceNodes.find((n) => n.id === currentSource) ||
      !deviceNodes.find((n) => n.id === currentTarget)
    ) {
      setCurrentSource("node-0");
      setCurrentTarget(nodeCount > 1 ? "node-1" : "node-0");
    }

    setPacketQueue([]);
  }, [nodeCount, deviceNodes, currentTopology]);

  useEffect(() => {
    const { nodes: newNodes, edges: baseEdges } =
      topologyGenerators[currentTopology](nodeCount);

    const finalEdges = baseEdges.map((edge) => {
      const segments = animatedEdges.filter((seg) => seg.id === edge.id);
      const isPacketEdge = segments.length > 0;
      const isColliding = segments.some((seg) => seg.isColliding);

      const edgeStyle = {
        ...edge.style,
        stroke: isColliding
          ? "#dc3545"
          : isPacketEdge
          ? "#007aff"
          : edge.style?.stroke,
        strokeWidth: isColliding
          ? 4
          : isPacketEdge
          ? 3
          : edge.style?.strokeWidth,
      };

      return {
        ...edge,
        data: {
          ...edge.data,
          style: edgeStyle,
          segments: segments.map((seg) => ({
            isSimulating: true,
            isColliding: seg.isColliding,
            direction: seg.direction,
            begin: seg.begin,
          })),
        },
      };
    });

    setNodes(newNodes);
    setEdges(finalEdges);
  }, [currentTopology, nodeCount, animatedEdges, setNodes, setEdges]);

  const onConnect = useCallback(
    (params) =>
      setEdges((eds) => addEdge({ ...params, data: { segments: [] } }, eds)),
    [setEdges]
  );

  const handleAddPacket = () => {
    if (currentSource === currentTarget) return;

    const sourceLabel = deviceNodes.find((n) => n.id === currentSource).label;
    const targetLabel = deviceNodes.find((n) => n.id === currentTarget).label;

    const newPacket = {
      id: Date.now(),
      source: currentSource,
      target: currentTarget,
      label: `${sourceLabel} → ${targetLabel}`,
    };
    setPacketQueue((current) => [...current, newPacket]);
  };

  const handleClearQueue = () => {
    setPacketQueue([]);
  };

  const handleSendPacket = () => {
    if (packetQueue.length === 0 || isAnimating) return;

    setIsAnimating(true);
    const allAnimatedSegments = [];
    let maxPathLength = 0;

    const isCollisionTopology =
      currentTopology === "bus" ||
      currentTopology === "star" ||
      currentTopology === "ring";
    const isColliding = isCollisionTopology && packetQueue.length > 1;

    packetQueue.forEach((packet, packetIndex) => {
      const path = getPacketPath(
        currentTopology,
        packet.source,
        packet.target,
        nodeCount
      );

      if (path.length > maxPathLength) {
        maxPathLength = path.length;
      }

      const packetStartDelay = packetIndex * 0.5;

      const animatedPath = path.map((segment, segmentIndex) => ({
        ...segment,
        packetId: packet.id,
        begin: packetStartDelay + segmentIndex * STEP_DURATION_S,
        isColliding: isColliding,
      }));

      allAnimatedSegments.push(...animatedPath);
    });

    setAnimatedEdges(allAnimatedSegments);

    const totalDurationMs =
      (maxPathLength * STEP_DURATION_S + packetQueue.length * 0.5 + 1) * 1000;

    setTimeout(() => {
      setAnimatedEdges([]);
      setIsAnimating(false);
    }, totalDurationMs);
  };

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
      >
        <Controls />
        <Background variant="lines" gap={20} color="#f0f0f0" />

        <div className="topology-panel">
          <h3>Topology Simulator</h3>

          <div className="count-controls">
            <button onClick={() => setNodeCount((c) => Math.max(2, c - 1))}>
              -
            </button>
            <span>{nodeCount} Devices</span>
            <button onClick={() => setNodeCount((c) => c + 1)}>+</button>
          </div>

          <hr className="separator" />

          <div className="button-group">
            <button
              className={currentTopology === "star" ? "active" : ""}
              onClick={() => setCurrentTopology("star")}
            >
              Star
            </button>
            <button
              className={currentTopology === "ring" ? "active" : ""}
              onClick={() => setCurrentTopology("ring")}
            >
              Ring
            </button>
            <button
              className={currentTopology === "bus" ? "active" : ""}
              onClick={() => setCurrentTopology("bus")}
            >
              Bus
            </button>
            <button
              className={currentTopology === "mesh" ? "active" : ""}
              onClick={() => setCurrentTopology("mesh")}
            >
              Mesh
            </button>
          </div>

          <hr className="separator" />

          <div className="packet-controls">
            <label>Define Packet:</label>
            <div className="packet-definer">
              <select
                value={currentSource}
                onChange={(e) => setCurrentSource(e.target.value)}
              >
                {deviceNodes.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.label}
                  </option>
                ))}
              </select>
              <select
                value={currentTarget}
                onChange={(e) => setCurrentTarget(e.target.value)}
              >
                {deviceNodes.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleAddPacket}
              disabled={isAnimating || currentSource === currentTarget}
            >
              Add Packet to Queue
            </button>

            <label style={{ marginTop: "5px" }}>Packet Queue:</label>
            <div className="packet-queue-list">
              {packetQueue.length === 0 && (
                <div className="packet-queue-item empty">Queue is empty</div>
              )}
              {packetQueue.map((packet) => (
                <div
                  key={packet.id}
                  className={`packet-queue-item ${
                    isAnimating ? "sending" : ""
                  }`}
                >
                  • {packet.label}
                </div>
              ))}
            </div>

            <div className="queue-buttons">
              <button
                onClick={handleClearQueue}
                disabled={isAnimating || packetQueue.length === 0}
                style={{ backgroundColor: "#f8f9fa" }}
              >
                Clear
              </button>
              <button
                className="sim-toggle inactive"
                onClick={handleSendPacket}
                disabled={isAnimating || packetQueue.length === 0}
              >
                Send All ({packetQueue.length})
              </button>
            </div>
          </div>
        </div>
      </ReactFlow>
    </div>
  );
};

export default function NetworkSimulator() {
  return (
    <ReactFlowProvider>
      <TopologyGraph />
    </ReactFlowProvider>
  );
}
