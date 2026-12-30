import clsx from "clsx";

const dots = "mx-[1px] inline-block h-1 w-1 animate-blink rounded-md";

/**
 * Three animated dots used as a pending indicator inside submit buttons.
 * Decorative — hidden from assistive tech (the button already has a label).
 */
const LoadingDots = ({ className = "" }: { className?: string }) => {
  return (
    <span aria-hidden="true" className="mx-2 inline-flex items-center">
      <span className={clsx(dots, className)} />
      <span className={clsx(dots, "animation-delay-[200ms]", className)} />
      <span className={clsx(dots, "animation-delay-[400ms]", className)} />
    </span>
  );
};

export default LoadingDots;
