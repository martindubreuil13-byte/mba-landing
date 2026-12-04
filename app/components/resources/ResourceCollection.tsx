/** One headed group on the /resources page. */
export default function ResourceCollection({
  id,
  title,
  className,
  children,
}: {
  id: string;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-heading`} className={className}>
      <h2
        id={`${id}-heading`}
        className="mb-12 border-b border-[#1a1816]/15 pb-4 text-sm font-semibold uppercase tracking-widest text-[#1a1816] md:mb-16"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
