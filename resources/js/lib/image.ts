export type PreparedImage = { file: File; transparent: boolean };

/**
 * Kecilkan foto di browser sebelum diunggah, supaya foto dari HP pun lolos batas unggah hosting.
 * Latar transparan dipertahankan.
 */
export async function prepareImage(
    file: File,
    maxSide = 1600,
): Promise<PreparedImage> {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext('2d');

    if (!context) {
        throw new Error('Canvas tidak tersedia');
    }

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const transparent =
        file.type !== 'image/jpeg' && hasTransparency(context, canvas);
    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, transparent ? 'image/webp' : 'image/jpeg', 0.86),
    );

    if (!blob) {
        throw new Error('Foto gagal diproses');
    }

    // Safari lama membuat PNG saat diminta WebP, jadi ekstensinya ikut hasil sebenarnya.
    const extension = blob.type.split('/')[1].replace('jpeg', 'jpg');

    return {
        file: new File([blob], `foto.${extension}`, { type: blob.type }),
        transparent,
    };
}

function hasTransparency(
    context: CanvasRenderingContext2D,
    { width, height }: HTMLCanvasElement,
): boolean {
    const { data } = context.getImageData(0, 0, width, height);
    let clear = 0;

    for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 128) {
            clear++;
        }
    }

    // Sudut membulat saja belum berarti latarnya dihapus.
    return clear > width * height * 0.05;
}
