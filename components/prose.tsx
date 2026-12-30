import clsx from "clsx";

interface TextProps {
  html: string;
  className?: string;
}

/**
 * A functional component that renders HTML content within a styled div.
 *
 * @param {Object} props - The properties object.
 * @param {string} props.html - The HTML content to be rendered inside the div.
 * @param {string} [props.className] - An optional custom class name to be applied for additional styling.
 *
 * @returns {JSX.Element} A div element with HTML content and applied styles.
 */
const Prose: React.FC<TextProps> = ({ html, className: customClassName }) => {
  return (
    <div
      className={clsx(
        "prose mx-auto max-w-6xl text-base leading-7 text-neutral-600 dark:text-neutral-300",
        {
          "prose-headings:mt-8 prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-neutral-900 dark:prose-headings:text-neutral-100":
            true,
          "prose-h1:text-5xl prose-h2:text-4xl prose-h3:text-3xl prose-h4:text-2xl prose-h5:text-xl prose-h6:text-lg":
            true,
          "prose-a:font-medium prose-a:text-neutral-900 prose-a:underline prose-a:decoration-neutral-400 prose-a:underline-offset-4 hover:prose-a:decoration-neutral-900 dark:prose-a:text-neutral-100":
            true,
          "prose-strong:text-neutral-900 dark:prose-strong:text-neutral-100": true,
          "prose-ol:mt-8 prose-ol:list-decimal prose-ol:pl-6": true,
          "prose-ul:mt-8 prose-ul:list-disc prose-ul:pl-6": true,
        },
        customClassName
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default Prose;
