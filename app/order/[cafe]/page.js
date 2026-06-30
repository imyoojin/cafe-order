"use client"
import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import { members, basementMenu, tiledMenu, hotOnly, iceOnly, flavorOptions } from "@/lib/menuData"

export default function OrderPage() {
  const router = useRouter()
  const params = useParams()
  const cafeKey = params.cafe // "basement" 또는 "tiled"

  const cafeName = cafeKey === "basement" ? "지하1층 카페" : "1층 타일드 카페"
  const menuData = cafeKey === "basement" ? basementMenu : tiledMenu

  const [name, setName] = useState("")
  const [menu, setMenu] = useState("")
  const [temperature, setTemperature] = useState("HOT")
  const [optionSoy, setOptionSoy] = useState(false)
  const [optionShot, setOptionShot] = useState(false)
  const [optionDecaf, setOptionDecaf] = useState(false)
  const [optionFlavor, setOptionFlavor] = useState("")
  const [optionEtc, setOptionEtc] = useState("")
  const [submitting, setSubmitting] = useState(false)

  // 메뉴를 고르면 온도를 자동으로 맞춰주기
  function handleMenuSelect(m) {
    setMenu(m)
    setOptionFlavor("")
    if (hotOnly.includes(m)) setTemperature("HOT")
    else if (iceOnly.includes(m)) setTemperature("ICE")
    else setTemperature("HOT")
  }

  async function handleSubmit() {
    if (!name) return alert("이름을 선택해주세요!")
    if (!menu) return alert("메뉴를 선택해주세요!")
    if (flavorOptions[menu] && !optionFlavor) return alert("맛을 선택해주세요!")

    setSubmitting(true)
    const { error } = await supabase.from("orders").insert({
      cafe: cafeName,
      name,
      menu,
      temperature: hotOnly.includes(menu) || iceOnly.includes(menu) ? temperature : temperature,
      option_soy: optionSoy,
      option_shot: optionShot,
      option_decaf: optionDecaf,
      option_flavor: optionFlavor || null,
      option_etc: optionEtc || null,
    })
    setSubmitting(false)

    if (error) {
      alert("주문 저장에 실패했어요: " + error.message)
      return
    }
    router.push("/result")
  }

  const isHotOnly = hotOnly.includes(menu)
  const isIceOnly = iceOnly.includes(menu)
  const showTempSelect = menu && !isHotOnly && !isIceOnly

  return (
    <main className="min-h-screen p-6 max-w-md mx-auto pb-32">
      <h1 className="text-xl font-bold mb-1">☕ {cafeName}</h1>
      <p className="text-gray-500 mb-6">이름과 메뉴를 선택해주세요</p>

      {/* 이름 선택 */}
      <div className="mb-6">
        <label className="block font-semibold mb-2">이름</label>
        <select
          className="border rounded-lg p-3 w-full"
          value={name}
          onChange={(e) => setName(e.target.value)}
        >
          <option value="">선택하세요</option>
          {members.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {/* 메뉴 선택 */}
      <div className="mb-6">
        <label className="block font-semibold mb-2">메뉴</label>
        {Object.entries(menuData).map(([category, items]) => (
          <div key={category} className="mb-4">
            <p className="text-sm text-gray-500 mb-2">{category}</p>
            <div className="grid grid-cols-2 gap-2">
              {items.map((item) => (
                <button
                  key={item}
                  onClick={() => handleMenuSelect(item)}
                 className={`border-2 border-white rounded-lg py-2 px-2 text-sm ${
  menu === item ? "bg-white text-black" : "bg-black text-white"
}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 맛 옵션 (요거트스무디 등) */}
      {menu && flavorOptions[menu] && (
        <div className="mb-6">
          <label className="block font-semibold mb-2">맛 선택</label>
          <div className="flex gap-2 flex-wrap">
            {flavorOptions[menu].map((f) => (
              <button
                key={f}
                onClick={() => setOptionFlavor(f)}
             className={`border-2 border-white rounded-lg py-2 px-3 text-sm ${
  optionFlavor === f ? "bg-white text-black" : "bg-black text-white"
}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}

   {/* HOT/ICE 선택 (선택 가능한 메뉴만) */}
      {showTempSelect && (
        <div className="mb-6">
          <label className="block font-semibold mb-2">온도</label>
          <div className="flex gap-2">
            <button
              onClick={() => setTemperature("HOT")}
              className={`border-2 border-white rounded-lg py-2 px-4 ${
                temperature === "HOT" ? "bg-white text-black" : "bg-black text-white"
              }`}
            >
              HOT
            </button>
            <button
              onClick={() => setTemperature("ICE")}
              className={`border-2 border-white rounded-lg py-2 px-4 ${
                temperature === "ICE" ? "bg-white text-black" : "bg-black text-white"
              }`}
            >
              ICE
            </button>
          </div>
        </div>
      )}

      {/* 추가 옵션 */}
      {menu && (
        <div className="mb-6 space-y-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={optionSoy} onChange={(e) => setOptionSoy(e.target.checked)} />
            두유 변경
          </label>
          {cafeKey === "tiled" && (
            <>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={optionShot} onChange={(e) => setOptionShot(e.target.checked)} />
                샷 추가
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={optionDecaf} onChange={(e) => setOptionDecaf(e.target.checked)} />
                디카페인 원두
              </label>
            </>
          )}
          <div>
            <label className="block text-sm text-gray-500 mb-1">기타 요청사항</label>
            <input
              type="text"
              className="border rounded-lg p-2 w-full text-sm"
              placeholder="예: 얼음 많이"
              value={optionEtc}
              onChange={(e) => setOptionEtc(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* 제출 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-black text-white rounded-lg py-3 font-semibold max-w-md mx-auto block"
        >
          {submitting ? "저장 중..." : "주문하기"}
        </button>
      </div>
    </main>
  )
}