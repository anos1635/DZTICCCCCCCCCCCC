import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { supabase, Article, Video, CATEGORIES as BASE_CATEGORIES } from "../lib/supabase";
import VideoCard from "../components/VideoCard";

interface HomePageProps {
  onArticleClick: (article: Article) => void;
  onVideoClick: (video: Video) => void;
}

const CATEGORIES = [...BASE_CATEGORIES, "Mobile", "Divers"];

export default function HomePage({ onArticleClick, onVideoClick }: HomePageProps) {
  const [topArticles, setTopArticles] = useState<Article[]>([]);
  const [popularArticles, setPopularArticles] = useState<Article[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [categoryArticles, setCategoryArticles] = useState<Record<string, Article[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    loadContent();
  }, []);

  const loadContent = async () => {
    setLoading(true);

    const { data: articlesData } = await supabase
      .from("articles")
      .select("*")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(40);

    const { data: videosData } = await supabase
      .from("videos")
      .select("*")
      .order("published_at", { ascending: false })
      .limit(6);

    if (articlesData) {
      setTopArticles(articlesData.slice(0, 4)); // 4 cartes top headlines
      setPopularArticles(articlesData.slice(4, 9)); // liste popular

      const grouped: Record<string, Article[]> = {};
      CATEGORIES.forEach((category) => {
        grouped[category] = articlesData
          .filter((a) => a.category === category)
          .slice(0, 3);
      });
      setCategoryArticles(grouped);
    }

    if (videosData) {
      setVideos(videosData);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl text-gray-600">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ESPACE PUB 728x90 AU DESSUS DE TOP HEADLINES */}
      <section className="container mx-auto px-4 pt-10">
        <div className="bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg p-6 text-center border-2 border-dashed border-gray-400">
          <p className="text-gray-600 text-sm mb-2">Espace publicitaire</p>
          <p className="text-2xl font-bold text-gray-800">728 x 90</p>
        </div>
      </section>

      {/* SECTION TOP HEADLINES */}
     <section className="bg-[#2785B2] text-white py-16 mt-10">
        <div className="container mx-auto px-6 grid md:grid-cols-3 gap-8 items-start">
          {/* 📰 3 ARTICLES À GAUCHE */}
          <div className="md:col-span-2 grid md:grid-cols-2 gap-4">
            {topArticles[0] && (
              <div
                className="md:row-span-2 relative rounded-xl overflow-hidden shadow-lg cursor-pointer transform transition hover:scale-[1.02]"
                onClick={() => onArticleClick(topArticles[0])}
              >
                <img
                  src={topArticles[0].main_image}
                  alt={topArticles[0].title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-4">
                  <span className="text-sm text-gray-200">
                    {topArticles[0].category}
                  </span>
                  <h3 className="text-lg font-bold leading-snug">
                    {topArticles[0].title}
                  </h3>
                  <p className="text-sm text-gray-300 mt-1">
                    {new Date(topArticles[0].created_at).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            )}

            {topArticles.slice(1, 3).map((article) => (
              <div
                key={article.id}
                className="relative rounded-xl overflow-hidden shadow-md cursor-pointer hover:scale-[1.03] transition"
                onClick={() => onArticleClick(article)}
              >
                <img
                  src={article.main_image}
                  alt={article.title}
                  className="w-full h-40 object-cover"
                />
                <div className="absolute inset-0 bg-black/50 flex flex-col justify-end p-3">
                  <span className="text-xs text-gray-300">{article.category}</span>
                  <h3 className="text-sm font-semibold leading-tight">{article.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(article.created_at).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* 📋 LISTE À DROITE */}
          <div>
            <h2 className="text-xl font-bold mb-4">Top Headlines</h2>
            <ul className="space-y-3 text-sm">
              {popularArticles.map((article) => (
                <li
                  key={article.id}
                  className="hover:underline hover:text-blue-100 cursor-pointer transition"
                  onClick={() => onArticleClick(article)}
                >
                  • {article.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PUB INTERMÉDIAIRE 728x90 */}
      <section className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-6 text-center border-2 border-dashed border-blue-300">
          <p className="text-gray-600 text-sm mb-2">Espace publicitaire</p>
          <p className="text-2xl font-bold text-gray-800">728 x 90</p>
        </div>
      </section>

      {/* SECTIONS PAR CATÉGORIE */}
      {CATEGORIES.map((category) => {
        const articles = categoryArticles[category] || [];
        if (articles.length === 0) return null;

        const sectionId = `section-${category.toLowerCase().replace(/\s+/g, "-")}`;

        return (
          <section
            key={category}
            id={sectionId}
            className="container mx-auto px-4 py-12 scroll-mt-24"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-gray-800">{category}</h2>
              <button
                onClick={() => {
                  console.log(`Afficher plus pour ${category}`);
                  // TODO: ajouter navigation ou affichage détaillé
                }}
                className="text-[#2785B2] font-semibold text-sm border-2 border-[#2785B2] rounded px-3 py-1 hover:bg-[#2785B2] hover:text-white transition"
              >
                Afficher plus
              </button>
            </div>

            <div className="grid grid-cols-4 gap-6">
              {/* Articles à gauche (3 colonnes) */}
              <div className="col-span-3 grid md:grid-cols-3 gap-6">
                {articles.map((article) => (
                  <div
                    key={article.id}
                    className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition"
                  >
                    {article.main_image && (
                      <img
                        src={article.main_image}
                        alt={article.title}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <div className="text-xs text-blue-600 font-semibold mb-2">{article.category}</div>
                      <h3 className="font-bold text-gray-800 mb-2 line-clamp-2">{article.title}</h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{article.summary}</p>
                      <button
                        onClick={() => onArticleClick(article)}
                        className="text-[#2785B2] hover:text-[#1b6f8f] font-semibold text-sm flex items-center gap-1"
                      >
                        Lire la suite <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Un espace publicitaire 300x300 à droite */}
              <div className="flex flex-col">
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg w-[300px] h-[300px] mx-auto flex flex-col items-center justify-center border-2 border-dashed border-gray-300">
                  <p className="text-gray-600 text-sm mb-2">Espace publicitaire</p>
                  <p className="text-xl font-bold text-gray-800">300 x 300</p>
                </div>
              </div>
            </div>

            {/* PUB 728x90 après chaque section */}
            <div className="mt-8">
              <div className="bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg p-6 text-center border-2 border-dashed border-gray-400">
                <p className="text-gray-600 text-sm mb-2">Espace publicitaire</p>
                <p className="text-2xl font-bold text-gray-800">728 x 90</p>
              </div>
            </div>
          </section>
        );
      })}

      {/* SECTION VIDÉOS */}
      {videos.length > 0 && (
        <section id="section-videos" className="container mx-auto px-4 py-12 scroll-mt-24">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Vidéos</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} onClick={() => onVideoClick(video)} />
            ))}
          </div>

          {/* PUB 970x250 FINALE */}
          <div className="mt-12">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-12 text-center border-2 border-dashed border-gray-300">
              <p className="text-gray-600 text-sm mb-2">Espace publicitaire</p>
              <p className="text-3xl font-bold text-gray-800">970 x 250</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
