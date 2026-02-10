import { chapterIds, isChapterId, type ChapterId } from "./chapters";
import { setActiveChapter } from "./chapter-state";
import { createSceneRenderer } from "./scene-renderer";

function getChapterSections() {
   return chapterIds
      .map((chapterId) =>
         document.querySelector<HTMLElement>(`section[data-chapter='${chapterId}']`)
      )
      .filter(Boolean) as HTMLElement[];
}

function pickMostVisibleChapter(entries: IntersectionObserverEntry[]) {
   return entries
      .filter((entry) => entry.isIntersecting)
      .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
}

function getInitialChapterId() {
   const chapterFromHash = location.hash.replace("#", "");
   if (isChapterId(chapterFromHash)) {
      return chapterFromHash;
   }
   const chapterFromPathname = location.pathname.replace(/^\/+|\/+$/g, "");
   if (isChapterId(chapterFromPathname)) {
      return chapterFromPathname;
   }
   return chapterIds[0];
}

export async function initializeScrollytelling() {
   const canvas = document.querySelector<HTMLCanvasElement>("canvas");
   if (!canvas) {
      return;
   }

   const sceneRenderer = await createSceneRenderer(canvas);
   const sections = getChapterSections();

   const renderChapter = (
      chapterId: ChapterId,
      { updateHash = true }: { updateHash?: boolean } = {}
   ) => {
      sceneRenderer.renderChapter(chapterId);
      setActiveChapter(chapterId, { updateHash });
   };

   if (sections.length > 0) {
      const observer = new IntersectionObserver(
         (entries) => {
            const nextEntry = pickMostVisibleChapter(entries);
            if (!nextEntry) {
               return;
            }

            const chapter = nextEntry.target.getAttribute("data-chapter");
            if (chapter && isChapterId(chapter)) {
               renderChapter(chapter);
            }
         },
         {
            threshold: [0.35, 0.55, 0.8],
            rootMargin: "-12% 0px -12% 0px",
         }
      );

      sections.forEach((section) => observer.observe(section));
      window.addEventListener(
         "pagehide",
         () => {
            observer.disconnect();
         },
         { once: true }
      );
   }

   const initialChapterId = getInitialChapterId();
   renderChapter(initialChapterId, { updateHash: false });

   const chapterFromPathname = location.pathname.replace(/^\/+|\/+$/g, "");
   if (isChapterId(chapterFromPathname)) {
      history.replaceState(null, "", `/#${chapterFromPathname}`);
   }

   if (location.hash) {
      document
         .querySelector<HTMLElement>(`section[data-chapter='${initialChapterId}']`)
         ?.scrollIntoView({ block: "start" });
   }
}
