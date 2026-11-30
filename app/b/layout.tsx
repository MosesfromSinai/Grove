import { StudentShell } from "@/components/student/student-shell";

// The sticker landing page gets the same tabs and desktop top bar as the rest of the app.
export default function StickerLayout({ children }: { children: React.ReactNode }) {
  return <StudentShell>{children}</StudentShell>;
}
