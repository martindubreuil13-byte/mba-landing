/** One headed group on the /resources page. */
export default function ResourceCollection({
  id,
  title,
  hidden,
  children,
}: {
  id: string;
  title: string;
  hidden?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-heading`} id={id} hidden={hidden} className="mb-16 scroll-mt-24 last:mb-0 md:mb-28">
      <h2
        id={`${id}-heading`}
        className="relative mb-6 border-b border-[#1a1816]/15 pb-3 font-serif text-2xl leading-tight text-[#1a1816] after:absolute after:-bottom-px after:left-0 after:h-px after:w-14 after:bg-[#6b1f1f] md:mb-10 md:pb-4 md:text-[2rem]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
