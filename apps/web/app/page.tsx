import { APP_NAME } from "@/src/appName";
import { MyNotes } from "@/src/features/note/MyNotes";

export default function HomePage() {
  return (
    <main className="space-y-4 p-8">
      <h1 className="text-xl font-bold">{APP_NAME}</h1>
      <MyNotes />
    </main>
  );
}
