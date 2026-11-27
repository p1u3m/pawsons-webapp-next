import { FinchPage, FinchTitle } from "@/components/finch/finch-ui";
import { characters, houses } from "@/lib/data";
import { CharacterGrid } from "./character-grid";

export const metadata = { title: "Characters" };

export default function Page() {
  return (
    <FinchPage>
      <FinchTitle>เพื่อนทั้ง {characters.length} ตัวในโลกของ Pawsons</FinchTitle>
      <p className="px-1 text-body-sm text-ink/65">
        {characters.length} บุคลิก {houses.length} บ้าน เลือกดูตามบ้านได้
      </p>
      <CharacterGrid />
    </FinchPage>
  );
}
