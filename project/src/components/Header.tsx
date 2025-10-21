import { useState } from "react";
import { Key, Menu, X, Search } from "lucide-react";
import LoginModal from "./LoginModal";

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
  onSearch?: (query: string) => void; // facultatif si tu veux gérer la recherche ailleurs
}

export default function Header({ onNavigate, currentPage, onSearch }: HeaderProps) {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const rubriques = [
    { label: "Telecom", page: "telecom", scrollId: "section-telecom" },
    { label: "IA", page: "ia", scrollId: "section-ia" },
    { label: "Mobile", page: "mobile", scrollId: "section-mobile" },
    { label: "Divers", page: "divers", scrollId: "section-divers" },
    { label: "Vidéos", page: "videos", scrollId: "section-videos" },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && searchQuery.trim() !== "") {
      onSearch(searchQuery.trim());
    }
  };

  const handleNavClick = (rubrique: { page: string; scrollId?: string }) => {
    if (currentPage === 'home' && rubrique.scrollId) {
      const element = document.getElementById(rubrique.scrollId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setMobileMenuOpen(false);
        return;
      }
    }
    onNavigate(rubrique.page);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Header fixe */}
      <header className="fixed top-0 left-0 w-full z-50 bg-[#2D1030] text-white shadow-md">
        <div className="container mx-auto px-6 py-2 flex items-center justify-between gap-4">
          {/* Logo */}
          <div
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => onNavigate("home")}
          >
            <img
              src="https://ik.imagekit.io/wvlb7dccz/6a1f6333-74c9-4bad-b188-3929ff3a6402.png?updatedAt=1760748287648"
              alt="DzTic"
              className="h-14 w-auto"
            />
          </div>

          {/* Menu desktop */}
          <nav className="hidden md:flex items-center font-medium space-x-8">
            {rubriques.map((r) => (
              <button
                key={r.page}
                onClick={() => handleNavClick(r)}
                className={`hover:text-[#2785B2] transition ${
                  currentPage === r.page ? "text-[#2785B2]" : ""
                }`}
              >
                {r.label}
              </button>
            ))}
          </nav>

          {/* Zone droite : recherche + icônes */}
          <div className="flex items-center gap-3">
            {/* Barre de recherche (desktop seulement) */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center bg-white text-black rounded-full px-3 py-1.5 focus-within:ring-2 focus-within:ring-[#2785B2] transition"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher..."
                className="bg-transparent outline-none w-40 placeholder-gray-500 text-sm"
              />
              <button type="submit">
                <Search size={18} className="text-[#2785B2]" />
              </button>
            </form>

            {/* Bouton menu mobile */}
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Bouton admin */}
            <button
              onClick={() => setShowLoginModal(true)}
              className="bg-[#2785B2] hover:bg-[#1b6f8f] p-2 rounded-full transition"
              title="Connexion Admin"
            >
              <Key size={20} />
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#2D1030] px-6 py-4 space-y-4">
            {/* Barre de recherche mobile */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center bg-white text-black rounded-full px-3 py-2"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher..."
                className="bg-transparent outline-none w-full placeholder-gray-500 text-sm"
              />
              <button type="submit">
                <Search size={18} className="text-[#2785B2]" />
              </button>
            </form>

            {/* Liens */}
            {rubriques.map((r) => (
              <button
                key={r.page}
                onClick={() => handleNavClick(r)}
                className={`block w-full text-left hover:text-[#2785B2] transition ${
                  currentPage === r.page ? "text-[#2785B2]" : ""
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Modale de connexion admin */}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onLoginSuccess={() => {
            setShowLoginModal(false);
            onNavigate("admin");
          }}
        />
      )}
    </>
  );
}
