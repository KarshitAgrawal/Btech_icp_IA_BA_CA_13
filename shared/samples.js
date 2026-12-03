import { emptyPage, themes, occasions } from "./rules.js";
const entries = [["Riya", "BIRTHDAY", "HINGLISH", "Tu meri favourite travel buddy hai. Agla adventure bhi saath!", "Arjun", "The lake at sunrise"], ["Aditi & Dev", "ANNIVERSARY", "ENGLISH", "Of all the places we have been, my favourite is still wherever you are.", "Your friends", "Our first spring"], ["मीरा", "BIRTHDAY", "HINDI", "तुम्हारी हँसी से हर सफ़र खूबसूरत हो जाता है। जन्मदिन की बहुत शुभकामनाएँ!", "आरव", "फूलों वाला बगीचा"]];
export const samples = entries.map(([name, occasion, language, message, from, title], i) => {
  const data = emptyPage(),
    t = themes[i],
    photo = i === 0 ? "china" : "flower";
  return {
    ...data,
    slug: ["riya-midnight", "aditi-dev-spring", "meera-gold"][i],
    occasion,
    language,
    recipient: {
      name,
      nickname: "",
      relation: "Friend"
    },
    from,
    messages: [message],
    memories: [{
      title,
      date: "2025-03-08",
      description: message,
      mediaId: ""
    }],
    media: [{
      id: photo,
      type: "image",
      url: "/samples/" + photo + ".jpg",
      caption: title,
      order: 0
    }],
    theme: {
      ...data.theme,
      templateId: t.key,
      accent: t.defaultPalette[0],
      music: "Soft piano"
    }
  };
});
export const catalogue = themes.map((t, i) => ({
  ...t,
  previewImage: samples[i].media[0].url,
  supportedOccasions: occasions
}));
