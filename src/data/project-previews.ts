import recommendations from "@/assets/projects/palimia/recommendations.webp";
import ludosaicFr from "@/assets/projects/ludosaic/home.webp";
import ludosaicEn from "@/assets/projects/ludosaic/en-home.webp";

export const projectPreviews = new Map(
  Object.entries({
    palimia: {
      image: { fr: recommendations, en: recommendations },
      focus: "recommendations",
      alt: {
        fr: "Sélection de films dans Palimia, avec les raisons de chaque recommandation.",
        en: "Palimia’s movie suggestions and the reasons behind each recommendation, shown in French.",
      },
    },
    ludosaic: {
      image: { fr: ludosaicFr, en: ludosaicEn },
      focus: "games",
      alt: {
        fr: "Accueil de Ludosaic avec un astronaute en pixel art et trois mini-jeux.",
        en: "Ludosaic’s home screen with a pixel art astronaut and three mini-games.",
      },
    },
  } as const),
);
