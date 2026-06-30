"use client"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { members } from "@/lib/menuData"

export default function ResultPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  async function loadOrders() {
    setLoading(true)
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: true })
    if (!error) setOrders(data)
    setLoading(false)
  }

  useEffect(() => {
    loadOrders()
  }, [])

  async function handleDelete(id) {
    if (!confirm("이 주문을 삭제할까요?")) return
    await supabase.from("orders").delete().eq("id", id)
    loadOrders()
  }

  async function handleResetAll() {
    if (!confirm("정말 모든 주문을 초기화할까요? 되돌릴 수 없어요!")) return
    await supabase.from("orders").delete().neq("id", "00000000-0000-0000-0000-000000000000")
    loadOrders()
  }

  // 메뉴별로 묶기
  const grouped = orders.reduce((acc, order) => {
    if (!acc[order.menu]) acc[order.menu] = []
    acc[order.menu].push(order)
    return acc
  }, {})

  // 주문 안 한 사람 찾기
  const orderedNames = new Set(orders.map((o) => o.name))
  const notOrdered = members.filter((m) => !orderedNames.has(m))

  if (loading) return <main className="p-6">불러오는 중...</main>

  return (
    <main className="min-h-screen p-6 max-w-md mx-auto">
      <h1 className="text-xl font-bold mb-6">✅ 주문 현황</h1>

      {Object.keys(grouped).length === 0 && (
        <p className="text-gray-400 mb-6">아직 주문이 없어요.</p>
      )}

      {Object.entries(grouped).map(([menu, items]) => (
        <div key={menu} className="mb-5 border rounded-xl p-4">
          <p className="font-bold mb-2">📦 {menu} (총 {items.length}잔)</p>
          <div className="space-y-1">
            {items.map((o) => (
              <div key={o.id} className="flex justify-between items-center text-sm">
                <span>
                  {o.name} / {o.temperature}
                  {o.option_flavor ? ` / ${o.option_flavor}` : ""}
                  {o.option_soy ? " / 두유" : ""}
                  {o.option_shot ? " / 샷추가" : ""}
                  {o.option_decaf ? " / 디카페인" : ""}
                  {o.option_etc ? ` / 기타: ${o.option_etc}` : ""}
                </span>
                <button
                  onClick={() => handleDelete(o.id)}
                  className="text-red-500 text-xs ml-2"
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="mb-8 border rounded-xl p-4 bg-gray-50">
        <p className="font-bold mb-2">😴 미주문 (총 {notOrdered.length}명)</p>
        <p className="text-sm text-gray-600">
          {notOrdered.length > 0 ? notOrdered.join(" / ") : "모두 주문했어요!"}
        </p>
      </div>

      <button
        onClick={handleResetAll}
        className="w-full border border-red-400 text-red-500 rounded-lg py-3 font-semibold"
      >
        전체 초기화
      </button>
    </main>
  )
}