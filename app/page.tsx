import Link from "next/link";
import Access from "@/components/Access";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">
          イベント特設サイト（トップページ）
        </h1>
        <p className="text-gray-600 mb-8 leading-relaxed">
          ここはイベントのトップページです。
          <br />
          イベントの概要や開催日時、アクセス情報などを記載します。
        </p>

        {/* 一覧ページへのリンク */}
        <Link
          href="/exhibitors"
          className="inline-block bg-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow-md hover:bg-blue-700 transition"
        >
          全ての出展者一覧を見る
        </Link>

        <Access />
      </div>
    </main>
  );
}
