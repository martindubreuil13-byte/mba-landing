import Link from "next/link";

type Props = {
  href: string;
  /** Surface and text colour of this tool's card. */
  surface: string;
  /** Surface of the illustration panel. */
  panel: string;
  /** What the tool is called and what it does. */
  children: React.ReactNode;
  /** A drawing of how the tool works. Decorative: the words already say it. */
  illustration: React.ReactNode;
  action: string;
  actionClassName: string;
};

/**
 * The shared frame of an interactive tool: a landscape card with the words on one side and a drawing on the other.
 * On phones the drawing sits between the description and the action.
 */
export default function ToolCard({ href, surface, panel, children, illustration, action, actionClassName }: Props) {
  return (
    <Link href={href} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]">
      <div className={`grid grid-cols-1 border md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:grid-rows-[1fr_auto] ${surface}`}>
        <div className="px-5 pt-6 md:col-start-1 md:row-start-1 md:self-end md:px-10 md:pt-10 lg:px-12">{children}</div>
        <span aria-hidden="true" className={`mt-5 flex items-center justify-center overflow-hidden px-5 py-5 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:min-h-72 md:px-8 ${panel}`}>
          {illustration}
        </span>
        <span className="block px-5 py-5 md:col-start-1 md:row-start-2 md:px-10 md:pb-10 md:pt-7 lg:px-12">
          <span className={`inline-block border-b-2 pb-1 text-xs font-semibold uppercase tracking-widest md:text-sm transition-transform group-hover:translate-x-0.5 ${actionClassName}`}>
            {action}
          </span>
        </span>
      </div>
    </Link>
  );
}
