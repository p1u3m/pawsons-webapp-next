import Quiz from "@/components/quiz/quiz";

export const metadata = { title: "Quiz" };

export default function Page() {
  return (
    <div className="wrap max-w-[680px] pt-6 pb-16 md:pt-10">
      <Quiz />
    </div>
  );
}
