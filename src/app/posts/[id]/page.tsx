import { Suspense } from "react";
import { PostDetailView } from "@/components/posts/PostDetailView";

async function PostDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PostDetailView rawId={id} />;
}

export default function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--background)] p-6 text-sm text-slate-500">
          Loading post...
        </div>
      }
    >
      <PostDetailLoader params={params} />
    </Suspense>
  );
}
