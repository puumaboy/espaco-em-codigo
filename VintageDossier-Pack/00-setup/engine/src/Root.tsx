import React from "react";
import { Composition } from "remotion";
import { JulianeToon } from "./videos/toon/Video";
import { SelfTest } from "./selftest/SelfTest";
import { JulianeKoepcke } from "./videos/juliane/Video";
// VIDEO-REGISTRY: Claude adds one <Composition> per video below (id = slug in PascalCase, duration from timeline.json).
export const Root: React.FC = () => <>
  <Composition id="SelfTest" component={SelfTest} width={1920} height={1080} fps={30} durationInFrames={120} />
  <Composition id="JulianeToon" component={JulianeToon} width={1080} height={1920} fps={30} durationInFrames={1951} />
  <Composition id="JulianeKoepcke" component={JulianeKoepcke} width={1080} height={1920} fps={30} durationInFrames={1951} />
</>;
