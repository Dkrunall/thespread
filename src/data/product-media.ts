// Extra media on a spread's page, after its photo. Keyed by flavour, so a jar and its butter stick share them.
// Files: public/textures/<flavour>.webp (4:5) and public/videos/<name>.mp4 + .jpg poster (720x1280, H.264).

export type ProductVideo = { src: string; poster: string; label: string; sound?: boolean };

/** Close-up of the butter itself. */
export const textures = new Set([
  "chocolate-hazelnut",
  "date-miso",
  "herb-garlic",
  "karak-chai",
  "saffron-honey",
  "sundried-tomatoes",
  "spicy-thai",
  "spiced-christmas-butter",
]);

const texture = (id: string): ProductVideo => ({ src: `/videos/${id}.mp4`, poster: `/videos/${id}.jpg`, label: "Texture video" });

export const videos: Record<string, ProductVideo[]> = {
  "chocolate-hazelnut": [texture("chocolate-hazelnut")],
  "date-miso": [texture("date-miso")],
  "herb-garlic": [texture("herb-garlic")],
  "karak-chai": [
    texture("karak-chai"),
    { src: "/videos/karak-chai-recipe.mp4", poster: "/videos/karak-chai-recipe.jpg", label: "Recipe: Karak Chai French toast", sound: true },
  ],
  "saffron-honey": [texture("saffron-honey")],
  "sundried-tomatoes": [texture("sundried-tomatoes")],
  "spicy-thai": [texture("spicy-thai")],
  "spiced-christmas-butter": [texture("spiced-christmas-butter")],
};
