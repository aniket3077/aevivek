export interface ToolkitSoftware {
  id: "ae" | "pr" | "cc";
  shortCode: "Ae" | "Pr" | "Cc";
  name: string;
  specialization: string;
  tier: "primary" | "orbital";
  brandBg: string;
  brandAccent: string;
  brandSecondary: string;
  glowHex: number;
  uses: string[];
}

export const CREATIVE_TOOLKIT: ToolkitSoftware[] = [
  {
    id: "ae",
    shortCode: "Ae",
    name: "Adobe After Effects",
    specialization: "Motion Graphics & VFX",
    tier: "primary",
    brandBg: "#00005B",
    brandAccent: "#9999FF",
    brandSecondary: "#6E6EFF",
    glowHex: 0x9999ff,
    uses: [
      "Title cards",
      "Map & route animation",
      "Visual effects",
      "Transitions",
      "Compositing",
      "Kinetic typography",
    ],
  },
  {
    id: "pr",
    shortCode: "Pr",
    name: "Adobe Premiere Pro",
    specialization: "Video Editing",
    tier: "primary",
    brandBg: "#00005B",
    brandAccent: "#EA77FF",
    brandSecondary: "#9999FF",
    glowHex: 0xea77ff,
    uses: [
      "Wildlife sequencing",
      "Cinematic cuts",
      "Storytelling",
      "Audio synchronization",
      "Color correction",
      "Long-form documentaries",
    ],
  },
  {
    id: "cc",
    shortCode: "Cc",
    name: "CapCut",
    specialization: "Fast-Paced Social Editing",
    tier: "orbital",
    brandBg: "#09090D",
    brandAccent: "#FFFFFF",
    brandSecondary: "#D4D4D8",
    glowHex: 0xffffff,
    uses: [
      "Nature Reels",
      "YouTube Shorts",
      "Trending edits",
      "Fast transitions",
      "Captions",
      "Social media content",
    ],
  },
];
