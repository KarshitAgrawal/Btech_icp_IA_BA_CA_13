export const occasions = ["BIRTHDAY", "ANNIVERSARY", "WEDDING", "FAREWELL", "CONGRATS", "FRIENDSHIP", "CUSTOM"];
export const languages = ["ENGLISH", "HINGLISH", "HINDI"];
export const themes = [{
  key: "neon-night",
  name: "Neon Night",
  description: "An electric midnight party",
  defaultPalette: ["#ff58aa", "#181033"],
  fonts: ["system-ui"]
}, {
  key: "pastel-dream",
  name: "Pastel Dream",
  description: "A sunlit scrapbook",
  defaultPalette: ["#a74765", "#fff0ea"],
  fonts: ["Georgia"]
}, {
  key: "royal-gold",
  name: "Royal Gold",
  description: "A gilded invitation",
  defaultPalette: ["#d4ad61", "#201d19"],
  fonts: ["Georgia"]
}];
export function emptyPage() {
  return {
    occasion: "BIRTHDAY",
    customOccasionLabel: "",
    occasionDate: "",
    revealAt: null,
    recipient: {
      name: "",
      nickname: "",
      relation: ""
    },
    from: "",
    language: "ENGLISH",
    messages: [""],
    memories: [],
    media: [],
    theme: {
      templateId: "neon-night",
      accent: "#ff58aa",
      font: "Theme default",
      music: "Off",
      decorations: []
    },
    settings: {
      wishesWall: true,
      showViews: false
    }
  };
}
export function publishIssue(p) {
  if (!occasions.includes(p.occasion) || p.occasion === "CUSTOM" && !p.customOccasionLabel.trim()) return "Choose an occasion and name custom occasions.";
  if (!p.recipient?.name?.trim()) return "Enter the recipient's name.";
  if (!p.messages?.some(m => m.trim()) || p.messages.some(m => !m.trim())) return "Write each message before continuing.";
  if (p.memories?.some(m => !m.title.trim())) return "Title each memory.";
  if (!p.media.some(m => m.type === "image")) return "Add at least one photo.";
  if (!themes.some(t => t.key === p.theme.templateId)) return "Choose a template.";
  return "";
}
export function mediaIssue(type, bytes, duration = 0) {
  if (!["image", "video"].includes(type)) return "Unsupported file type.";
  if (bytes > (type === "image" ? 8 : 50) * 1024 * 1024) return "File exceeds the size limit.";
  if (type === "video" && duration > 60) return "Videos must be 60 seconds or shorter.";
  return "";
}
export function countIssue(items) {
  return items.filter(i => i.type === "image").length > 15 || items.filter(i => i.type === "video").length > 2 ? "Maximum 15 photos and 2 videos." : "";
}
