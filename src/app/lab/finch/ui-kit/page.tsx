import {
  Chibi,
  FinchCard,
  FinchChip,
  FinchSectionTitle,
  FinchTitle,
  HousePill,
  finchButton,
} from "@/components/finch/finch-ui";
import { FINCH_THEMES, HOUSE_THEMES } from "@/components/finch/finch-shared";
import { houses } from "@/lib/data";

/** The style tile of the Finch lab: what every page is allowed to use. */

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function Ratio({ fg, bg }: { fg: string; bg: string }) {
  const r = contrast(fg, bg);
  return (
    <span className="text-caption font-bold">
      {r.toFixed(1)}:1 {r >= 4.5 ? "ผ่าน" : "ไม่ผ่าน"}
    </span>
  );
}

const TYPE_SCALE = [
  { cls: "text-heading font-bold", name: "Heading 32 · หัวข้อหน้า" },
  { cls: "text-title font-bold", name: "Title 24 · หัวการ์ดใหญ่" },
  { cls: "text-lead font-bold", name: "Lead 18 · หัวข้อส่วน" },
  { cls: "text-body font-bold", name: "Body 16 bold · ชื่อในการ์ด" },
  { cls: "text-body-sm", name: "Body-sm 14 · เนื้อความ" },
  { cls: "text-caption font-bold", name: "Caption 12 · ป้ายและ label" },
];

export default function FinchUiKit() {
  return (
    <>
      <FinchTitle>UI kit</FinchTitle>

      <FinchSectionTitle>สีของแต่ละบ้าน</FinchSectionTitle>
      <p className="px-1 text-body-sm text-ink/70">
        สีเข้ม (bar) ใช้กับแถบล่าง ปุ่ม ป้าย และตัวหนังสือสีบ้าน ต้องผ่าน 4.5:1 ทั้งบนขาวและบนสีอ่อน
      </p>
      <ul className="grid gap-3">
        {houses.map((h) => {
          const t = HOUSE_THEMES[h.id];
          return (
            <li key={h.id}>
              <FinchCard className="grid gap-3">
                <h3 className="text-body font-bold">{h.name}</h3>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { name: "bar", hex: t.bar, fg: "#ffffff" },
                    { name: "page", hex: t.page, fg: "#181818" },
                    { name: "soft", hex: t.soft, fg: "#181818" },
                  ].map((s) => (
                    <div
                      key={s.name}
                      style={{ backgroundColor: s.hex, color: s.fg }}
                      className="grid gap-0.5 rounded-(--finch-r-tile) px-2 py-3"
                    >
                      <span className="text-caption font-bold">{s.name}</span>
                      <span className="text-caption">{s.hex}</span>
                      <Ratio fg={s.fg} bg={s.hex} />
                    </div>
                  ))}
                </div>
                <p className="flex flex-wrap items-center gap-2 text-caption">
                  <span style={{ color: t.bar }} className="font-bold">
                    ตัวหนังสือสีบ้านบนสีอ่อน
                  </span>
                  <span style={{ backgroundColor: t.soft }} className="rounded-full px-2">
                    <Ratio fg={t.bar} bg={t.soft} />
                  </span>
                </p>
              </FinchCard>
            </li>
          );
        })}
      </ul>

      <FinchSectionTitle>พื้นหลังและสี nav ตามหมวด</FinchSectionTitle>
      <FinchCard className="grid gap-3">
        <p className="text-body-sm text-ink/70">
          หน้าหลักทุกหน้ามีหลายสีบ้านปนอยู่ จึงใช้สีคงที่ชุดเดียว (ชมพูกับแดงเข้ม)
          ส่วนหน้าของบ้านใช้สีบ้านนั้น การ์ดเป็นครีมขาวทุกหน้า
        </p>
        <div
          style={{ backgroundColor: "#fffefb" }}
          className="rounded-(--finch-r-tile) px-3 py-2 ring-1 ring-black/10"
        >
          <span className="text-caption font-bold">
            card #fffefb · page {FINCH_THEMES.home.page}
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-2">
          {Object.entries(FINCH_THEMES).map(([id, t]) => (
            <li
              key={id}
              style={{ backgroundColor: t.bar }}
              className="grid gap-0.5 rounded-(--finch-r-tile) px-3 py-2 text-white"
            >
              <span className="text-caption font-bold">{id}</span>
              <Ratio fg="#ffffff" bg={t.bar} />
            </li>
          ))}
        </ul>
      </FinchCard>

      <FinchSectionTitle>ตัวอักษร</FinchSectionTitle>
      <FinchCard className="grid gap-3">
        {TYPE_SCALE.map((t) => (
          <p key={t.name} className={t.cls}>
            {t.name}
          </p>
        ))}
      </FinchCard>

      <FinchSectionTitle>รูปทรงและเงา</FinchSectionTitle>
      <FinchCard className="grid gap-2 text-body-sm">
        <p>การ์ด: มน 28px · เงาขอบล่าง 4px</p>
        <p>ภาพและแผ่นในการ์ด: มน 20px</p>
        <p>ปุ่มและชิป: มนเต็ม · เงาขอบล่าง 3px · กดแล้วจมลง 2px</p>
        <p>พื้นที่กดทุกอันสูงอย่างน้อย 44px</p>
        <p>ระยะห่าง: ในการ์ด 20px · ระหว่างการ์ด 12-16px</p>
      </FinchCard>

      <FinchSectionTitle>ปุ่มและชิป</FinchSectionTitle>
      <FinchCard className="flex flex-wrap items-center gap-3">
        <button type="button" className={finchButton("accent")}>
          ปุ่มหลัก
        </button>
        <button type="button" className={finchButton("white")}>
          ปุ่มรอง
        </button>
        <FinchChip active>เลือกอยู่</FinchChip>
        <FinchChip>ตัวเลือก</FinchChip>
        {houses.map((h) => (
          <HousePill key={h.id} house={h.id}>
            {h.name}
          </HousePill>
        ))}
      </FinchCard>

      <FinchSectionTitle>ตัวละครในการ์ด</FinchSectionTitle>
      <FinchCard
        style={{ backgroundColor: HOUSE_THEMES.clover.soft }}
        className="grid justify-items-center gap-1 py-4"
      >
        <Chibi type="INFP" size={96} />
        <span className="text-body font-bold">Kumo</span>
        <HousePill house="clover">INFP</HousePill>
      </FinchCard>
    </>
  );
}
