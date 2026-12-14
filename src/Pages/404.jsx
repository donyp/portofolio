import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, FolderSearch } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "404 - Page Not Found";
  }, []);

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <main className="min-h-screen bg-[#030014] flex items-center justify-center px-4 relative overflow-hidden">
      <div className="text-center relative z-10 max-w-md">
        <div className="mb-6">
          <h1 className="text-[7rem] md:text-[10rem] font-bold leading-none text-white/15 select-none">
            404
          </h1>
          <div className="w-20 h-1 bg-indigo-500 mx-auto rounded-full"></div>
        </div>

        <div className="mb-6">
          <div className="w-16 h-16 mx-auto bg-[#0b0a1c] border border-white/15 rounded-xl flex items-center justify-center">
            <FolderSearch className="w-8 h-8 text-indigo-400" aria-hidden="true" />
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Halaman Tidak Ditemukan
          </h2>
          <p className="text-slate-300 leading-relaxed">
            Halaman yang Anda cari mungkin telah dipindahkan, dihapus, atau tidak tersedia.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <button
            type="button"
            onClick={handleGoBack}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 bg-[#0b0a1c] border border-white/20 text-white rounded-lg hover:bg-white/10 transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali
          </button>

          <Link
            to="/"
            onClick={() => {
              setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 100);
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors duration-200"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
