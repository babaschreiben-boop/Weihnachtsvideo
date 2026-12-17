import VideoStatus from "@/components/VideoStatus";

export const metadata = { title: "Dein Weihnachtsmann-Video", robots: { index: false } };

export default async function VideoSeite({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ abgebrochen?: string }>;
}) {
  const { id } = await params;
  const { abgebrochen } = await searchParams;
  return <VideoStatus key={abgebrochen ?? ""} id={id} abgebrochen={abgebrochen === "1"} />;
}
