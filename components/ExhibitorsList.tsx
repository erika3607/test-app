"use client";

import { useMemo, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import type { Exhibitor } from "@/libs/exhibitors";
import Pagination from "./Pagination";

const ITEMS_PER_PAGE = 24;

export default function ExhibitorsList({ exhibitors }: { exhibitors: Exhibitor[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ★ 一覧のトップ位置を取得するためのRef（自動スクロール用）
  const listTopRef = useRef<HTMLDivElement>(null);

  // 1. URLパラメータから現在の状態を取得する
  const searchTerm = searchParams.get("q") || "";
  const selectedCategories = searchParams.getAll("cat");
  const selectedTags = searchParams.getAll("tag");
  const currentPage = parseInt(searchParams.get("page") || "1", 10);

  // 2. URLを更新する共通関数
  const updateUrl = (newParams: Record<string, string | string[] | number>, resetPage = true) => {
    const params = new URLSearchParams(searchParams.toString());

    // 検索条件が変わったら、強制的に1ページ目に戻す
    if (resetPage) {
      params.delete("page");
    }

    Object.entries(newParams).forEach(([key, value]) => {
      if (value === "" || (Array.isArray(value) && value.length === 0)) {
        params.delete(key);
      } else if (Array.isArray(value)) {
        params.delete(key);
        value.forEach((v) => params.append(key, v));
      } else {
        params.set(key, value.toString());
      }
    });

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // 3. 各アクションのハンドラー（状態の代わりにURLを更新）
  const handleSearch = (val: string) => updateUrl({ q: val });

  const toggleCategory = (category: string) => {
    const nextCats = selectedCategories.includes(category)
      ? selectedCategories.filter((c) => c !== category)
      : [...selectedCategories, category];
    updateUrl({ cat: nextCats });
  };

  const toggleTag = (tag: string) => {
    const nextTags = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];
    updateUrl({ tag: nextTags });
  };

  // ★ ページネーションがクリックされた時の処理
  const handlePageChange = (page: number) => {
    // ページ番号だけをURLに更新（検索条件は維持、リセットさせない）
    updateUrl({ page }, false);

    // 一覧のトップ位置にスムーススクロールで移動
    if (listTopRef.current) {
      // ヘッダーが固定（fixed）の場合は、その分ずらすための調整が必要です
      const yOffset = -20;
      const y = listTopRef.current.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const resetFilters = () => {
    router.push(pathname, { scroll: false });
  };

  // 4. データ抽出・絞り込み
  const availableCategories = useMemo(
    () => Array.from(new Set(exhibitors.map((ex) => ex.category))).filter(Boolean),
    [exhibitors],
  );
  const availableTags = useMemo(
    () => Array.from(new Set(exhibitors.flatMap((ex) => ex.tags))).filter(Boolean),
    [exhibitors],
  );

  const filteredExhibitors = useMemo(() => {
    return exhibitors.filter((ex) => {
      const matchKeyword =
        searchTerm === "" || ex.name.includes(searchTerm) || ex.description.includes(searchTerm);
      const matchCategory =
        selectedCategories.length === 0 || selectedCategories.includes(ex.category);
      const matchTags =
        selectedTags.length === 0 ||
        selectedTags.some((selectedTag) => ex.tags.includes(selectedTag));
      return matchKeyword && matchCategory && matchTags;
    });
  }, [exhibitors, searchTerm, selectedCategories, selectedTags]);

  const paginatedExhibitors = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredExhibitors.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredExhibitors, currentPage]);

  const totalPages = Math.ceil(filteredExhibitors.length / ITEMS_PER_PAGE);

  return (
    <div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8 text-black">
        {/* キーワード */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">キーワード検索</label>
          <input
            type="text"
            placeholder="会社名やPRテキストで検索..."
            className="border border-gray-300 p-3 rounded-lg w-full max-w-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        {/* カテゴリ */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">
            カテゴリー（複数選択可・OR検索）
          </label>
          <div className="flex flex-wrap gap-2">
            {availableCategories.map((category) => (
              <button
                key={category}
                onClick={() => toggleCategory(category)}
                className={`px-4 py-2 rounded text-sm font-medium transition border ${
                  selectedCategories.includes(category)
                    ? "bg-blue-600 text-white border-blue-600 shadow-inner"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-blue-50"
                }`}
              >
                {selectedCategories.includes(category) ? `✓ ${category}` : category}
              </button>
            ))}
          </div>
        </div>

        {/* タグ */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">
            タグ（複数選択可・OR検索）
          </label>
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition border ${
                  selectedTags.includes(tag)
                    ? "bg-green-600 text-white border-green-600 shadow-inner"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-green-50"
                }`}
              >
                {selectedTags.includes(tag) ? `✓ ${tag}` : tag}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-gray-100 pt-4">
          <button
            onClick={resetFilters}
            className="text-sm text-gray-500 hover:text-gray-800 underline"
          >
            検索条件をクリア
          </button>
        </div>
      </div>

      {/* ★ 自動スクロールのターゲット（目印） */}
      <div
        ref={listTopRef}
        className="mb-4 text-gray-600 font-medium flex justify-between items-center scroll-mt-6"
      >
        <span>該当件数: {filteredExhibitors.length} 件</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {paginatedExhibitors.length > 0 ? (
          paginatedExhibitors.map((ex) => (
            <Link href={`/exhibitors/${ex.id}`} key={ex.id} prefetch={false}>
              <div className="border border-gray-200 p-6 rounded-xl shadow-sm hover:shadow-md transition bg-white h-full text-black flex flex-col">
                <p className="text-xs text-gray-400 mb-1">{ex.ruby}</p>
                <h2 className="font-bold text-xl mb-3 text-gray-800">{ex.name}</h2>
                <img src={ex.logo} alt="" />
                <div className="mb-4">
                  <span className="inline-block bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded font-medium border border-blue-100">
                    {ex.category}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 mb-4">
                  {ex.tags.map((tag) => (
                    <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                      #{tag}
                    </span>
                  ))}
                </div>
                <p className="text-gray-600 text-sm line-clamp-3 mt-auto border-t pt-3">
                  {ex.description}
                </p>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-lg mb-2">該当する出展者が見つかりませんでした。</p>
          </div>
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
