export const chapters = [
   {
      id: "earth",
      tag: "The Oasis",
      title: "Earth",
      body: "A narrow climatic balance allows oceans, atmosphere, and life to co-exist.",
   },
   {
      id: "venus",
      tag: "The Warning",
      title: "Venus",
      body: "A runaway greenhouse turned a once-possible twin into a high-pressure furnace.",
   },
   {
      id: "mars",
      tag: "The Frontier",
      title: "Mars",
      body: "A weakened atmosphere exposed the surface, freezing out long-term surface habitability.",
   },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

export const chapterIds = chapters.map((chapter) => chapter.id) as ChapterId[];

const chapterIdSet = new Set<string>(chapterIds);

export function isChapterId(value: string): value is ChapterId {
   return chapterIdSet.has(value);
}
