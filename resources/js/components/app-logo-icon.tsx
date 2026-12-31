import type { SVGAttributes } from 'react';

/** Buku tulis: sampul biru, punggung merah, label putih bergaris. */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 32 32"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            {...props}
        >
            <rect x="4" y="2" width="24" height="28" rx="3" fill="#1f3a93" />
            <path
                d="M7 2h2.5v28H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z"
                fill="#d7263d"
            />
            <rect x="13" y="8" width="11.5" height="9" rx="1" fill="#fff" />
            <path
                d="M15 11h7.5M15 14h5"
                stroke="#1f3a93"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
        </svg>
    );
}
