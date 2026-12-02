import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { Chat } from "./chat";

export const metadata = pageMetadata({
  title: "Ask AllahCall",
  description: "Explore questions about Islam, everyday life and the AllahCall library with an AI assistant.",
  path: "/ask",
});

export default function AskPage() {
  return (
    <div className="wrap py-10 md:py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="display text-5xl sm:text-6xl">Ask AllahCall</h1>
        <p className="mt-3 max-w-xl text-base text-ink-2 sm:text-lg">
          Explore Islam, everyday questions and the AllahCall library. Follow the sources to read more.
        </p>
        <Chat />
        <p className="mt-4 text-sm text-muted">
          AI answers can contain mistakes. For a personal ruling, consult a qualified scholar.{" "}
          <Link href="/contact" className="font-medium text-green underline">Contact AllahCall</Link>
        </p>
      </div>
    </div>
  );
}
