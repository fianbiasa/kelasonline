import type { SVGAttributes } from 'react';

/** Topi toga: papan dan jumbai kuning, bagian kepala mengikuti warna teks. */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 32 32"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            {...props}
        >
            <path
                d="M8 15v6.2c0 1.9 3.6 3.8 8 3.8s8-1.9 8-3.8V15l-8 3.7z"
                fill="currentColor"
            />
            <path d="M16 5 2.5 11.3 16 17.6l13.5-6.3z" fill="#fbc21d" />
            <path
                d="M27.2 12.4v7.2"
                stroke="#fbc21d"
                strokeWidth="1.7"
                strokeLinecap="round"
            />
            <circle cx="27.2" cy="21.2" r="1.9" fill="#fbc21d" />
        </svg>
    );
}
