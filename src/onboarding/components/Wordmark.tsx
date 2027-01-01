interface Props {
  className?: string;
}

export default function Wordmark({ className }: Props) {
  return (
    <svg
      width="320"
      height="100"
      viewBox="0 0 320 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      role="img"
      aria-label="شهرب"
    >
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        fontFamily="'Vazirmatn Variable', 'Vazirmatn', sans-serif"
        fontSize="72"
        fontWeight="800"
        fill="#F0ECE5"
        letterSpacing="0.02em"
      >
        شهرپ
      </text>
    </svg>
  );
}
