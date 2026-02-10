import type { ChapterId } from "./chapters";

const chapterChangeEventName = "goldilox:chapter-change";

type ChapterChangeEvent = CustomEvent<{ chapterId: ChapterId }>;

let activeChapterId: ChapterId | null = null;

export function getActiveChapter() {
   return activeChapterId;
}

export function setActiveChapter(
   chapterId: ChapterId,
   { updateHash = true }: { updateHash?: boolean } = {}
) {
   if (activeChapterId === chapterId) {
      return;
   }

   activeChapterId = chapterId;
   document.body.setAttribute("data-active-chapter", chapterId);

   if (updateHash && location.hash !== `#${chapterId}`) {
      history.replaceState(null, "", `#${chapterId}`);
   }

   window.dispatchEvent(
      new CustomEvent(chapterChangeEventName, {
         detail: { chapterId },
      })
   );
}

export function onChapterChange(listener: (chapterId: ChapterId) => void) {
   const handler = (event: Event) => {
      const chapterChangeEvent = event as ChapterChangeEvent;
      listener(chapterChangeEvent.detail.chapterId);
   };

   window.addEventListener(chapterChangeEventName, handler);
   return () => window.removeEventListener(chapterChangeEventName, handler);
}
