import ArticleCard from "../components/ui/ArticleCard";
import PageHeader from "../components/ui/PageHeader";
import { useFetch } from "../hooks/useFetch";
import { listArticles } from "../services/articleService";

export default function Favorites() {
  const { data, loading, error, reload } = useFetch(() => listArticles({ favorites: true, limit: 50 }), []);
  return (
    <div className="page narrow">
      <PageHeader title="Favorit" />
      {error ? (
        <div className="card result">{error} <button className="see-all" onClick={reload}>Coba lagi</button></div>
      ) : loading && !data ? (
        <div className="card result">Memuat favorit…</div>
      ) : data && data.length === 0 ? (
        <div className="card result">Belum ada favorit. Tekan ikon bookmark pada artikel untuk menyimpannya.</div>
      ) : (
        <div className="stack">{data?.map((a) => <ArticleCard key={a.id} a={a} variant="row" />)}</div>
      )}
    </div>
  );
}