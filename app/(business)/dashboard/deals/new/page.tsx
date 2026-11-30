import type { Metadata } from "next";
import { PostDealForm } from "@/components/business/post-deal-form";

export const metadata: Metadata = { title: "Post a deal" };

export default function PostDealPage() {
  return (
    <>
      <header className="mb-6 flex flex-col gap-1">
        <h1 className="text-[34px] tracking-[-0.8px]">Post a deal</h1>
        <p className="text-[15px] text-ink-muted">Public deals appear on the map and feed at their start time.</p>
      </header>
      <PostDealForm />
    </>
  );
}
