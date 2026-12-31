export function VideoFrame({
    src,
    title,
}: {
    src: string | null;
    title: string;
}) {
    if (!src) {
        return (
            <div className="flex aspect-video items-center justify-center rounded-lg bg-muted p-6 text-center text-sm text-muted-foreground">
                Videonya belum tersedia.
            </div>
        );
    }

    return (
        <iframe
            src={src}
            title={title}
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="aspect-video w-full rounded-lg bg-black"
        />
    );
}
