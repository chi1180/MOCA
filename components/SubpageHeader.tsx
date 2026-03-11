"use client";

import { useEffect, useState } from "react";
import Button from "./Button";
import type { SubpageHeaderProps } from "@/types/components.subpage_header.props";

type ContentConfig = {
  title: string;
  subtitle: string;
  headerButton: React.ReactNode;
};

const CONTENT_MAP: Record<SubpageHeaderProps["type"], ContentConfig> = {
  operator: {
    title: "事業者管理画面",
    subtitle: "東広島市福富町 - ポイントとルートの管理",
    headerButton: <Button label="ユーザ画面へ" type="link" href="/" />,
  },
  reservations: {
    title: "予約一覧画面",
    subtitle: "東広島市福富町 - 予約内容の確認と変更",
    headerButton: <Button label="新規予約" type="link" href="/" filled />,
  },
  routes: {
    title: "ルート一覧画面",
    subtitle: "東広島市福富町 - ルートの一覧表示",
    headerButton: <Button label="新規予約" type="link" href="/" filled />,
  },
  about: {
    title: "技術紹介",
    subtitle: "東広島市福富町 - MOCAについて",
    headerButton: <Button label="ホームへ" type="link" href="/" />,
  },
};

export default function SubpageHeader({ type }: SubpageHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleScroll = () => {
        const scrollTop = window.scrollY;
        setIsScrolled(scrollTop > 0);
      };

      window.addEventListener("scroll", handleScroll);
      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }
  });

  const content = CONTENT_MAP[type];

  if (!content) {
    throw new Error(
      "Invalid SubpageHeader props. Type prop must be 'operator', 'reservations', 'routes', or 'about'.",
    );
  }

  return (
    <header
      className={`w-full h-20 py-4 bg-primary flex items-center justify-around sticky top-0 z-50 ${isScrolled ? "shadow-md" : ""} transition-shadow duration-300`}
    >
      {/* Back button & title */}
      <div className="h-full flex items-center gap-4">
        <Button label="←" type="link" href="/" filled />
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-text-primary">
            {content.title}
          </h1>
          <p className="text-text-secondary text-sm">{content.subtitle}</p>
        </div>
      </div>

      {/* Header buttons */}
      <div className="flex gap-4">{content.headerButton}</div>
    </header>
  );
}
