import React from "react";
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { Arctic } from "@/constants/theme";

type Props = {
  role: "student" | "admin" | "permanent" | "visiting";
  size?: number;
};

/** Minimal Arctic Pearl line-art motif used on role login screens. */
export function RoleIllustration({ role, size = 150 }: Props) {
  const height = Math.round(size * 0.72);
  return (
    <Svg width={size} height={height} viewBox="0 0 220 160" fill="none" accessibilityLabel={`${role} illustration`}>
      <Defs>
        <LinearGradient id="arcticPanel" x1="0" y1="0" x2="1" y2="1">
          <Stop stopColor={Arctic.white} />
          <Stop offset="1" stopColor={Arctic.frost} />
        </LinearGradient>
      </Defs>
      <Circle cx="178" cy="32" r="24" fill={Arctic.frost} fillOpacity="0.65" />
      <Circle cx="30" cy="130" r="18" fill={Arctic.frost} fillOpacity="0.55" />
      <Rect x="14" y="20" width="16" height="16" rx="5" stroke={Arctic.steel} strokeOpacity="0.5" strokeWidth="1.4" />
      <Path d="M190 118l6 6 12-14" stroke={Arctic.steel} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      {role === "student" && <StudentScene />}
      {role === "admin" && <AdminScene />}
      {role === "permanent" && <FacultyScene />}
      {role === "visiting" && <VisitingScene />}
    </Svg>
  );
}

function StudentScene() {
  return (
    <G>
      <Rect x="48" y="76" width="124" height="64" rx="12" fill="url(#arcticPanel)" stroke={Arctic.steel} strokeOpacity="0.55" />
      <Path d="M82 58l28-11 28 11-28 11-28-11Z" fill={Arctic.frost} stroke={Arctic.ocean} strokeWidth="1.6" strokeLinejoin="round" />
      <Path d="M95 63v10c0 5 7 9 15 9s15-4 15-9V63" stroke={Arctic.ocean} strokeWidth="1.6" />
      <Path d="M138 58v14" stroke={Arctic.steel} strokeWidth="1.6" strokeLinecap="round" />
      <Circle cx="138" cy="74" r="2.2" fill={Arctic.steel} />
      <Path d="M66 96h50M66 106h36M66 116h44" stroke={Arctic.steel} strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
      <Circle cx="146" cy="108" r="11" fill={Arctic.frost} stroke={Arctic.steel} strokeWidth="1.4" />
      <Path d="m141 108 4 4 7-8" stroke={Arctic.ocean} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </G>
  );
}

function AdminScene() {
  return (
    <G>
      <Path d="M110 26 152 41v25c0 18-14 32-42 43-28-11-42-25-42-43V41l42-15Z" fill="url(#arcticPanel)" stroke={Arctic.steel} strokeWidth="1.8" strokeLinejoin="round" />
      <Path d="M110 39 139 49v17c0 12-9 21-29 29-20-8-29-17-29-29V49l29-10Z" fill={Arctic.frost} fillOpacity="0.75" stroke={Arctic.steel} strokeOpacity="0.6" />
      <Path d="m99 74 8 8 15-17" stroke={Arctic.ocean} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <Rect x="42" y="104" width="48" height="32" rx="9" fill="url(#arcticPanel)" stroke={Arctic.steel} strokeOpacity="0.55" />
      <Rect x="130" y="104" width="48" height="32" rx="9" fill="url(#arcticPanel)" stroke={Arctic.steel} strokeOpacity="0.55" />
      <Path d="M53 118h26M53 126h15" stroke={Arctic.steel} strokeWidth="1.8" strokeLinecap="round" />
      <Path d="M141 118h26M141 126h15" stroke={Arctic.steel} strokeWidth="1.8" strokeLinecap="round" />
    </G>
  );
}

function FacultyScene() {
  return (
    <G>
      <Rect x="34" y="42" width="80" height="56" rx="10" fill="url(#arcticPanel)" stroke={Arctic.steel} strokeOpacity="0.6" />
      <Path d="M48 58h50M48 68h38M48 78h28" stroke={Arctic.steel} strokeWidth="2" strokeLinecap="round" />
      <Rect x="122" y="68" width="68" height="66" rx="10" fill="url(#arcticPanel)" stroke={Arctic.steel} strokeOpacity="0.6" />
      <Path d="M136 118V92h40v26" fill={Arctic.frost} stroke={Arctic.ocean} strokeOpacity="0.55" />
      <Path d="M136 92l20-14 20 14" stroke={Arctic.ocean} strokeWidth="1.7" strokeLinejoin="round" />
      <Circle cx="156" cy="104" r="5" fill={Arctic.steel} fillOpacity="0.55" />
      <Path d="M148 118c1-5 4-7 8-7s7 2 8 7" stroke={Arctic.ocean} strokeWidth="1.5" strokeLinecap="round" />
      <Path d="M84 104c10 2 17 10 20 20" stroke={Arctic.steel} strokeWidth="1.8" strokeLinecap="round" />
      <Circle cx="74" cy="114" r="9" fill={Arctic.frost} stroke={Arctic.steel} strokeWidth="1.3" />
      <Path d="M60 138c2-8 8-13 14-13s12 5 14 13" fill={Arctic.frost} stroke={Arctic.steel} strokeOpacity="0.6" />
    </G>
  );
}

function VisitingScene() {
  return (
    <G>
      <Rect x="44" y="62" width="132" height="72" rx="12" fill="url(#arcticPanel)" stroke={Arctic.steel} strokeOpacity="0.6" />
      <Path d="M72 62v-7a10 10 0 0 1 10-10h18a10 10 0 0 1 10 10v7" stroke={Arctic.ocean} strokeWidth="1.7" />
      <Path d="M44 92h132" stroke={Arctic.steel} strokeOpacity="0.45" />
      <Rect x="98" y="84" width="24" height="14" rx="4" fill={Arctic.frost} stroke={Arctic.steel} />
      <Circle cx="78" cy="48" r="9" fill={Arctic.frost} stroke={Arctic.steel} strokeWidth="1.3" />
      <Path d="M64 74c1-8 7-13 14-13s13 5 14 13" fill={Arctic.frost} stroke={Arctic.steel} strokeOpacity="0.6" />
      <Circle cx="142" cy="48" r="9" fill={Arctic.frost} stroke={Arctic.steel} strokeWidth="1.3" />
      <Path d="M128 74c1-8 7-13 14-13s13 5 14 13" fill={Arctic.frost} stroke={Arctic.steel} strokeOpacity="0.6" />
      <Path d="M144 112h10M144 122h18" stroke={Arctic.steel} strokeWidth="1.8" strokeLinecap="round" />
      <Circle cx="170" cy="36" r="11" fill={Arctic.frost} stroke={Arctic.steel} />
      <Path d="M166 36h8M170 32v8" stroke={Arctic.ocean} strokeWidth="1.5" strokeLinecap="round" />
    </G>
  );
}
