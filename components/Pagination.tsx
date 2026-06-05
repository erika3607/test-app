"use client";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  // ページ数が1以下の場合は何も表示しない
  if (totalPages <= 1) return null;

  // PC向けの「...」を含むページ番号配列を生成するロジック
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, "...", totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(
          1,
          "...",
          totalPages - 4,
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages,
        );
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="mb-12">
      {/* ------------------------------------------- */}
      {/* SP（スマホ）向けレイアウト */}
      {/* ------------------------------------------- */}
      <div className="flex md:hidden justify-between items-center w-full px-2">
        <button
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1}
          className="px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-700 disabled:opacity-50 disabled:bg-gray-50 font-bold active:bg-gray-100 shadow-sm"
        >
          &larr; 前へ
        </button>

        <span className="text-gray-600 font-bold text-sm">
          {currentPage} / {totalPages}
        </span>

        <button
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-700 disabled:opacity-50 disabled:bg-gray-50 font-bold active:bg-gray-100 shadow-sm"
        >
          次へ &rarr;
        </button>
      </div>

      {/* ------------------------------------------- */}
      {/* PC（タブレット以上）向けレイアウト */}
      {/* ------------------------------------------- */}
      <div className="hidden md:flex justify-center items-center gap-2">
        <button
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 disabled:opacity-50 hover:bg-gray-50 font-medium transition"
        >
          前へ
        </button>

        <div className="flex gap-1">
          {getPageNumbers().map((page, index) => {
            if (page === "...") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="w-10 h-10 flex items-end justify-center text-gray-400 pb-2"
                >
                  ...
                </span>
              );
            }

            const pageNumber = page as number;
            const isCurrent = currentPage === pageNumber;
            return (
              <button
                key={pageNumber}
                onClick={() => onPageChange(pageNumber)}
                className={`w-10 h-10 rounded-lg border font-medium transition ${
                  isCurrent
                    ? "bg-blue-600 text-white border-blue-600 shadow-inner"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
              >
                {pageNumber}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 disabled:opacity-50 hover:bg-gray-50 font-medium transition"
        >
          次へ
        </button>
      </div>
    </div>
  );
}
