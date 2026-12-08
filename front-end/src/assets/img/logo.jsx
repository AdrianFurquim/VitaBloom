
export default function LogoVitaBloom({ className = "" }) {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            {/* SÍMBOLO */}
            <svg
                viewBox="0 0 150 150"
                xmlns="http://www.w3.org/2000/svg"
                className="h-16 w-16 shrink-0 sm:h-[76px] sm:w-[76px]"
                fill="none"
                aria-label="Símbolo Vita Bloom"
                role="img"
            >
                <g fill="#DCAA36">
                    <path d="M66 42 C54 28 45 20 28 19 C30 37 42 47 66 51 Z" />
                    <path d="M75 43 C75 22 83 9 101 3 C102 25 92 39 75 49 Z" />
                    <path d="M83 48 C99 30 117 27 134 37 C125 56 108 63 86 60 Z" />
                    <circle cx="48" cy="82" r="6" />
                    <circle cx="72" cy="72" r="3.5" />
                    <path d="
                        M38 101
                        C48 90 62 91 74 98
                        C85 104 96 100 108 94
                        C108 115 94 132 73 132
                        C53 132 39 120 38 101 Z
                    " />
                    <path d="
                        M38 101
                        C50 94 63 95 74 101
                        C85 106 96 102 108 94
                        C104 111 91 119 73 119
                        C57 119 44 113 38 101 Z
                    " fill="#C88A24" opacity="0.45" />
                </g>
                <circle
                    cx="73"
                    cy="96"
                    r="53"
                    stroke="#DCAA36"
                    strokeWidth="3"
                />
                <path
                    d="M103 66 C113 75 119 86 119 97"
                    stroke="#E9C56F"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
            </svg>

            {/* NOME */}
            <svg
                viewBox="0 0 530 65"
                xmlns="http://www.w3.org/2000/svg"
                className="w-43 sm:w-55"
                role="img"
                aria-label="Vita Bloom"
            >
                <g
                    fill="#D18B20"
                    fontFamily="Arial, Helvetica, sans-serif"
                    fontSize="55"
                    fontWeight="900"
                >
                    <text x="45" y="49">VITA</text>
                    <text x="230" y="49">BL</text>
                    <text x="425" y="49">M</text>
                </g>
                <rect
                    x="320"
                    y="7"
                    width="95"
                    height="41"
                    rx="20"
                    fill="none"
                    stroke="#D18B20"
                    strokeWidth="10"
                />
            </svg>
        </div>
    );
}
