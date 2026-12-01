import React from "react";
import { getStraightPath, BaseEdge } from "@xyflow/react";

const STEP_DURATION = "1.5s";

export default function DataPackets({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
}) {
  const [edgePath] = getStraightPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
  });

  const edgeStyle = data?.style || {};
  const segments = data?.segments || [];

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={edgeStyle} />

      {segments.map((segment) => {
        let animationPath = edgePath;
        if (segment.direction === "reverse") {
          animationPath = `M ${targetX},${targetY} L ${sourceX},${sourceY}`;
        }

        const fillColor = segment.isColliding ? "#dc3545" : "#007aff";

        const uniqueKey = `${segment.packetId}-${segment.id}-${segment.direction}`;

        return (
          <circle
            key={uniqueKey}
            r="4"
            fill={fillColor}
            stroke="#fff"
            strokeWidth="1"
          >
            <animateMotion
              dur={STEP_DURATION}
              begin={`${segment.begin || 0}s`}
              repeatCount="1"
              fill="freeze"
              path={animationPath}
            />
          </circle>
        );
      })}
    </>
  );
}
