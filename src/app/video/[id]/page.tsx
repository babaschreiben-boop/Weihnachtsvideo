import VideoStatus from "@/components/VideoStatus";

export const metadata = { title: "Dein Weihnachtsmann-Video", robots: { index: false } };

export default async function VideoSeite({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VideoStatus id={id} />;
}
