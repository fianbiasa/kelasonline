import type { SVGAttributes } from 'react';

type Props = SVGAttributes<SVGElement>;

/** Bentuk kuning tak beraturan di belakang foto. */
export const blobPath =
    'M68 24C132-10 196 30 268 14c78-18 142 8 160 74 16 58-14 96 2 158 18 70-28 122-104 126-66 4-102-20-168-6-76 16-140 0-154-66C-10 236 24 200 14 142 6 92 20 50 68 24Z';

export function Blob(props: Props) {
    return (
        <svg
            viewBox="0 0 440 380"
            preserveAspectRatio="none"
            aria-hidden="true"
            {...props}
        >
            <path d={blobPath} fill="currentColor" />
        </svg>
    );
}

export function BooksAndCap(props: Props) {
    return (
        <svg viewBox="0 0 170 104" aria-hidden="true" {...props}>
            <ellipse
                cx="86"
                cy="99"
                rx="78"
                ry="4"
                fill="#14213d"
                opacity=".12"
            />
            <g stroke="#14213d" strokeWidth="1.5" strokeLinejoin="round">
                <path
                    d="M16 78h72a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H16a10 10 0 0 1 0-20Z"
                    fill="#2f6fed"
                />
                <path d="M18 82h70v12H18a6 6 0 0 1 0-12Z" fill="#fff" />
                <path
                    d="M24 58h66a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H24a10 10 0 0 1 0-20Z"
                    fill="#e4572e"
                />
                <path d="M26 62h64v12H26a6 6 0 0 1 0-12Z" fill="#fff" />
                <path
                    d="M14 38h70a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H14a10 10 0 0 1 0-20Z"
                    fill="#17a673"
                />
                <path d="M16 42h68v12H16a6 6 0 0 1 0-12Z" fill="#fff" />
            </g>
            <path
                d="M22 88h58M30 68h52M22 48h54"
                stroke="#14213d"
                strokeOpacity=".2"
                strokeWidth="1.2"
            />
            <path
                d="M92 66v18c0 6 13 12 28 12s28-6 28-12V66l-28 12z"
                fill="#0d1730"
            />
            <path d="m120 40-46 20 46 20 46-20z" fill="#1f2f57" />
            <path
                d="M158 64v20"
                stroke="#fbc21d"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <path d="M155 84h6l2 12h-10z" fill="#fbc21d" />
            <circle cx="120" cy="60" r="3" fill="#fbc21d" />
        </svg>
    );
}

export function PaperPlane(props: Props) {
    return (
        <svg
            viewBox="0 0 120 130"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
            {...props}
        >
            <path d="M112 8 44 40l22 12 14 26zM112 8 66 52v22l10-12" />
            <path
                d="M66 82c-2 16-16 14-14 4 2-9 16-4 12 10-5 18-30 26-58 24"
                strokeDasharray="5 7"
            />
        </svg>
    );
}

export function Sun(props: Props) {
    return (
        <svg
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
            {...props}
        >
            <circle cx="24" cy="24" r="9" />
            <path d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3.5 3.5M34.5 34.5 38 38M38 10l-3.5 3.5M13.5 34.5 10 38" />
        </svg>
    );
}

export function Crown(props: Props) {
    return (
        <svg
            viewBox="0 0 60 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
            {...props}
        >
            <path d="M6 32 4 10l14 11L29 4l11 16L56 9l-4 22" />
        </svg>
    );
}

/** Tiga garis kaget yang memancar. */
export function Sparks(props: Props) {
    return (
        <svg
            viewBox="0 0 44 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            aria-hidden="true"
            {...props}
        >
            <path d="M5 34h11M10 14l9 9M30 5l2 13" />
        </svg>
    );
}

/** Sapuan spidol di belakang kata penting. */
export function Marker(props: Props) {
    return (
        <svg
            viewBox="0 0 200 40"
            preserveAspectRatio="none"
            aria-hidden="true"
            {...props}
        >
            <path
                d="M4 14C40 6 120 4 196 8c3 8 2 18-1 25C130 32 60 34 6 38 1 30 1 22 4 14Z"
                fill="currentColor"
            />
        </svg>
    );
}
