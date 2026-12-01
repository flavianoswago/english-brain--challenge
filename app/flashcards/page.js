import FlashcardsAcademy from "./flashcards-academy";
import { getFlashcardWorkspaceAction } from "./actions";

export const metadata = {
  title:"Flashcards Academy | English Brain Challenge",
  description:"Study English vocabulary, spelling, grammar, pronunciation, reading, and everyday language with flashcards.",
};

export default async function FlashcardsPage() {
  const workspace = await getFlashcardWorkspaceAction();
  return <FlashcardsAcademy initialWorkspace={workspace} />;
}
