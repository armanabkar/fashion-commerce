import Link from "next/link";

/**
 * A 404 page that displays a centered message with a link to return home.
 *
 * The page is a simple, centered display of a heading and a paragraph.
 * The heading shows the 404 status code and the paragraph shows a message and
 * a link to return home.
 *
 * The component is a server-side rendered page and is client-side rendered
 * with Next.js.
 *
 * @returns {JSX.Element} The 404 page component.
 */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-screen-md flex-col items-center justify-center px-4 text-center">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">404</h1>
        <span className="h-8 w-px bg-neutral-300 dark:bg-neutral-700" />
        <h2 className="text-lg font-medium text-neutral-600 dark:text-neutral-300">
          This page could not be found.
        </h2>
      </div>
      <Link
        href="/"
        className="mt-6 text-sm font-medium text-blue-600 underline-offset-4 hover:underline"
      >
        Return Home
      </Link>
    </div>
  );
}
