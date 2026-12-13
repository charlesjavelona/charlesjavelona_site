// The published post layout. Used by the post pages and by the editor preview,
// so the preview matches the live page.
export default function PostArticle({ title, date, html }: { title: string; date: string; html: string }) {
  return (
    <article className="prose prose-lg prose-gray max-w-none">
      <header className="mb-8">
        <h1 className="text-2xl font-normal mb-2">{title}</h1>
        <div className="text-sm text-muted-foreground">{date}</div>
      </header>

      <div
        dangerouslySetInnerHTML={{ __html: html }}
        className="prose-p:leading-relaxed prose-p:mb-4"
      />
    </article>
  );
}
