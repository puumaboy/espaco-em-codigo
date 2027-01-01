import React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  interpolate
} from "remotion";

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();

  const zoom = interpolate(frame, [0, 150], [1, 1.08], {
    extrapolateRight: "clamp"
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#555",
        justifyContent: "center",
        alignItems: "center"
      }}
    >
      <Img
        src={staticFile("characters/carla.png")}
        style={{
          height: "100%",
          width: "100%",
          objectFit: "contain",
          transform: `scale(${zoom})`
        }}
      />
    </AbsoluteFill>
  );
};
