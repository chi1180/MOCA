import Booking from "@/components/Booking";
import Header from "@/components/Header";

export default function Home() {
  return (
    <div className="w-full h-screen flex flex-col bg-background overflow-hidden">
      <Header />

      <main className="w-full h-[calc(100vh-5rem)] p-8">
        {/* TOP */}
        {/*<section className="flex flex-col items-center gap-2 shrink-0">
          <h1 className="text-3xl font-bold">どこへ行きますか？</h1>
          <h2 className="text-lg">
            <Highlight color="bg-primary">運行ルート</Highlight>
            を選択し、
            <Highlight color="bg-secondary">乗降ポイント</Highlight>
            を選んでください
          </h2>
        </section>*/}

        {/* BOOKING */}
        <section className="w-full h-full">
          <Booking />
        </section>
      </main>
    </div>
  );
}
