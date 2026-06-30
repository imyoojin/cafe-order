"use client"
import Link from "next/link"

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">☕ 커피 주문하기</h1>
      <p className="text-gray-500">카페를 선택해주세요</p>
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Link
          href="/order/basement"
          className="border rounded-xl py-6 text-center text-lg font-semibold hover:bg-gray-50"
        >
          🏢 지하1층 카페
        </Link>
        <Link
          href="/order/tiled"
          className="border rounded-xl py-6 text-center text-lg font-semibold hover:bg-gray-50"
        >
          🧱 1층 타일드 카페
        </Link>
      </div>
    </main>
  )
}