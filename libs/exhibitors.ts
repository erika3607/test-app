import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

export interface Exhibitor {
  id: string;
  name: string;
  ruby: string;
  tags: string[];
  category: string;
  description: string;
  logo: string;
}

export function getExhibitors(): Exhibitor[] {
  const filePath = path.join(process.cwd(), "data", "exhibitors.csv");
  const fileContent = fs.readFileSync(filePath, "utf-8");

  const rawRecords = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
  });

  // 日本語のキーから、システム内で扱う英語の型にマッピング
  const exhibitors: Exhibitor[] = rawRecords.map((record: any) => ({
    id: record["出展者ID"],
    name: record["会社名"],
    ruby: record["フリガナ"],
    tags: record["タグ"] ? record["タグ"].split(",") : [],
    category: record["カテゴリー"],
    description: record["PRテキスト"],
    logo: record["ロゴ"],
  }));

  exhibitors.sort((a, b) => a.ruby.localeCompare(b.ruby, "ja"));

  return exhibitors;
}
