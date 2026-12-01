import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { FINCH_THEMES, HOUSE_THEMES, type HouseId } from "@/components/finch/finch-shared";
import { Chibi, FinchPage, finchCard } from "@/components/finch/finch-ui";
import {
  BannerCard,
  ChibiStill,
  Celebration,
  ListGroup,
  ListRow,
  Notice,
  MenuCard,
  ProgressBar,
  Ribbon,
  StatCard,
  Tag,
  TapeLabel,
  WithBadge,
  themeVars,
  iconBubble,
  kitButton,
  type KitButtonTone,
} from "@/components/kit/kit";
import { KitTabs } from "@/components/kit/kit-tabs";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { characters, houses } from "@/lib/data";
import { CharacterTile } from "@/components/character-ui";
import { ContentCard } from "@/components/content-card";
import { OrderStatusPill } from "@/components/shop/order-status";
import { ProductCard } from "@/components/shop/product-card";
import { Bone, EmptyState, LoadingStatus, SuccessBadge } from "@/components/states";
import { getContents } from "@/lib/contents";
import { getProducts } from "@/lib/shop/products";
import { SectionTitle } from "@/components/paper-ui";
import { houseVars } from "@/components/tiles";
import { BookDemo } from "./book-demo";
import { DialogDemo, FormsDemo, NavigationDemo, QuizDemo, SortDemo } from "./interactive-demo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "UI kit",
  robots: { index: false, follow: false },
};

// The list cards show a few real products and posts; refresh them like the shop does.
export const revalidate = 300;

/** One character of each house, to show the accent pieces in every house colour. */
const HOUSE_FACE: Record<HouseId, string> = {
  lavender: "INTJ",
  clover: "INFP",
  "forget-me-not": "ISFJ",
  dandelion: "ESFP",
};

/** One house by id. */
const house = (id: HouseId) => houses.find((h) => h.id === id)!;

const TOKENS = [
  { name: "paper", cls: "bg-paper" },
  { name: "cream", cls: "bg-cream" },
  { name: "paper-soft", cls: "bg-paper-soft" },
  { name: "ink", cls: "bg-ink" },
  { name: "amber", cls: "bg-amber" },
  { name: "green", cls: "bg-green" },
  { name: "danger", cls: "bg-danger" },
  { name: "line-strong", cls: "bg-line-strong" },
];

const TYPE_SCALE = [
  { name: "heading 32", cls: "text-heading font-bold" },
  { name: "title 24", cls: "text-title font-bold" },
  { name: "lead 18", cls: "text-lead font-bold" },
  { name: "body 16", cls: "text-body" },
  { name: "body-sm 14", cls: "text-body-sm" },
  { name: "caption 12", cls: "text-caption" },
];

const TONES: KitButtonTone[] = ["primary", "white", "outline", "ghost"];

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 pt-6">
      <header className="grid gap-1 px-1">
        <h2 className="text-title font-bold">{title}</h2>
        {hint ? <p className="text-body-sm">{hint}</p> : null}
      </header>
      {children}
    </section>
  );
}

function Label({ children }: { children: ReactNode }) {
  return (
    <p className="px-1 text-caption font-bold tracking-wide text-ink-muted uppercase">{children}</p>
  );
}

function Swatch({ name, cls, hex }: { name: string; cls?: string; hex?: string }) {
  return (
    <div className="grid gap-1.5">
      <span
        className={cn(
          "block h-14 rounded-(--finch-r-tile) ring-1 ring-line-strong ring-inset",
          cls,
        )}
        style={hex ? { backgroundColor: hex } : undefined}
      />
      <span className="text-caption font-bold text-ink">{name}</span>
      {hex ? <span className="-mt-1 text-caption text-ink-muted">{hex}</span> : null}
    </div>
  );
}

export default async function KitPage() {
  // A tool for the team: open locally and on Vercel previews, 404 on the production site.
  if (process.env.VERCEL_ENV === "production") notFound();
  const [products, posts] = await Promise.all([getProducts(), getContents()]);
  return (
    <FinchPage className="gap-2">
      <header className="grid gap-2 px-1 pt-10">
        <h1 className="text-heading font-bold">UI kit</h1>
        <p className="text-body-sm">
          ชิ้นส่วนหน้าตาของ Pawsons ทั้งหมดในหน้าเดียว ใช้สีและธีมบ้านชุดเดิมของเว็บ
          ทุกชิ้นยืนบนเงาแข็งและยุบลงเมื่อกด หน้านี้ไม่ถูกค้นหาและไม่มีลิงก์จากเมนู
        </p>
      </header>

      <Section title="สี" hint="สีพื้นฐานของเว็บ และธีมของหน้าหลักกับทั้งสี่บ้าน">
        <div className="grid grid-cols-3 gap-3 md:grid-cols-9">
          {TOKENS.map((t) => (
            <Swatch key={t.name} name={t.name} cls={t.cls} />
          ))}
        </div>
        <Label>หน้าหลัก</Label>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
          <Swatch name="bar" hex={FINCH_THEMES.home.bar} />
          <Swatch name="page" hex={FINCH_THEMES.home.page} />
        </div>
        {houses.map((h) => (
          <div key={h.id} className="grid gap-3">
            <Label>{h.name}</Label>
            <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
              <Swatch name="bar" hex={HOUSE_THEMES[h.id].bar} />
              <Swatch name="page" hex={HOUSE_THEMES[h.id].page} />
              <Swatch name="soft" hex={HOUSE_THEMES[h.id].soft} />
            </div>
          </div>
        ))}
      </Section>

      <Section title="ตัวอักษร" hint="FC Mittraphap Rounded ทุกขนาด">
        <div className={cn(finchCard, "grid gap-3 p-5")}>
          {TYPE_SCALE.map((t) => (
            <div key={t.name} className="flex items-baseline justify-between gap-4">
              <span className={cn(t.cls, "text-ink")}>คุณคือตัวละครไหน</span>
              <span className="shrink-0 text-caption text-ink-muted">{t.name}</span>
            </div>
          ))}
        </div>
        <Label>หัวข้อในหน้าตัวละครและหน้าบ้าน</Label>
        <div className="flex flex-wrap gap-3">
          {houses.map((h) => (
            <div key={h.id} style={houseVars(h)}>
              <SectionTitle>รู้จัก {h.name}</SectionTitle>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="ปุ่ม"
        hint="primary ใช้สีธีมของหน้า (น้ำตาลหรือสีบ้าน) ได้ปุ่มเดียวต่อหน้าจอ white ใช้บนแบนเนอร์สี"
      >
        <div className="grid gap-5">
          {TONES.map((tone) => (
            <div key={tone} className="grid gap-2">
              <Label>{tone}</Label>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={kitButton({ tone })}>
                  เริ่มทำควิซ
                </button>
                <button type="button" className={kitButton({ tone, size: "sm" })}>
                  ดูทั้งหมด
                </button>
                <button type="button" disabled className={kitButton({ tone, size: "sm" })}>
                  ปิดอยู่
                </button>
              </div>
            </div>
          ))}
          <div className="grid gap-2">
            <Label>lg (เต็มความกว้าง)</Label>
            <button type="button" className={kitButton({ size: "lg" })}>
              เริ่มทำควิซ
            </button>
          </div>
          <div className="grid gap-2">
            <Label>primary ในสีของแต่ละบ้าน</Label>
            <div className="flex flex-wrap gap-3">
              {houses.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  style={themeVars(h.id)}
                  className={kitButton({ tone: "primary", size: "sm" })}
                >
                  {h.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section title="การ์ดเมนู" hint="รูปกับชื่อ กดแล้วยุบ แบบแถวหรือแบบซ้อน">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <MenuCard href="#" icon={<FluentEmoji name="crystal_ball" size={36} />} title="ทำควิซ" />
          <MenuCard href="#" icon={<FluentEmoji name="open_book" size={36} />} title="สมุดสะสม" />
          <MenuCard href="#" icon={<FluentEmoji name="wrapped_gift" size={36} />} title="ร้านค้า" />
          <MenuCard href="#" icon={<FluentEmoji name="newspaper" size={36} />} title="คอนเทนต์" />
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <MenuCard
            stacked
            href="#"
            icon={<FluentEmoji name="envelope" size={44} />}
            title="จดหมาย"
            className="col-span-2"
          />
          <MenuCard
            stacked
            href="#"
            icon={<FluentEmoji name="teddy_bear" size={44} />}
            title="ตุ๊กตา"
          />
          <MenuCard
            stacked
            href="#"
            icon={<FluentEmoji name="scroll" size={44} />}
            title="โปสการ์ด"
          />
        </div>
      </Section>

      <Section
        title="แบนเนอร์"
        hint="ชวนทำสิ่งเดียว มีตัวละครโผล่ข้าง มีสองพื้น: สีบ้านเต็ม หรือลายบ้านแบบหน้าตัวละคร"
      >
        <Label>สีเต็ม</Label>
        <BannerCard
          title="ยังไม่รู้ว่าเป็นตัวไหน?"
          text="ตอบ 7 ข้อสั้น ๆ แล้วเจอเพื่อนที่คล้ายคุณที่สุด"
          action={
            <button type="button" className={kitButton({ tone: "white", size: "sm" })}>
              เริ่มทำควิซ
            </button>
          }
          art={<ChibiStill type="INFP" size={176} />}
        />
        <div className="grid gap-3 md:grid-cols-2">
          {houses.map((h) => (
            <div key={h.id} style={themeVars(h.id)}>
              <BannerCard
                eyebrow={h.name}
                title={h.thai}
                text="เก็บของสะสมของเพื่อนในบ้านนี้"
                action={
                  <button type="button" className={kitButton({ tone: "white", size: "sm" })}>
                    ดูสมุด
                  </button>
                }
                art={<ChibiStill type={HOUSE_FACE[h.id]} size={176} />}
              />
            </div>
          ))}
        </div>
        <Label>ลายบ้าน</Label>
        <div className="grid gap-3 md:grid-cols-2">
          {houses.map((h) => (
            <div key={h.id} style={themeVars(h.id)}>
              <BannerCard
                pattern={h}
                eyebrow={h.name}
                title={h.thai}
                text="เก็บของสะสมของเพื่อนในบ้านนี้"
                action={
                  <button type="button" className={kitButton({ size: "sm" })}>
                    ดูสมุด
                  </button>
                }
                art={<ChibiStill type={HOUSE_FACE[h.id]} size={176} />}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="ตัวเลขและรายการ">
        <div className="grid grid-cols-2 gap-3">
          <StatCard icon={<FluentEmoji name="star" size={32} />} value="120" label="Coin" />
          <StatCard
            icon={<FluentEmoji name="open_book" size={32} />}
            value="8 / 192"
            label="ของสะสม"
          />
          <StatCard
            icon={<FluentEmoji name="sun" size={32} />}
            value="3 วัน"
            label="เข้ามาติดกัน"
            tag="ใหม่"
          />
          <StatCard icon={<FluentEmoji name="package" size={32} />} value="2" label="ออเดอร์" />
        </div>
        <ListGroup>
          <ListRow
            href="#"
            icon={
              <span className={iconBubble}>
                <FluentEmoji name="receipt" size={28} />
              </span>
            }
            title="ออเดอร์ของฉัน"
            hint="ดูสถานะการส่ง"
          />
          <ListRow
            href="#"
            icon={
              <span className={iconBubble}>
                <FluentEmoji name="envelope" size={28} />
              </span>
            }
            title="ชวนเพื่อนมาทำควิซ"
          />
          <ListRow
            href="#"
            icon={
              <span className={iconBubble}>
                <FluentEmoji name="gear" size={28} />
              </span>
            }
            title="ตั้งค่าบัญชี"
          />
        </ListGroup>
      </Section>

      <Section title="ความคืบหน้า ป้าย และแท็บ">
        <div
          className="grid gap-3 rounded-(--finch-r-card) p-5"
          style={{ backgroundColor: HOUSE_THEMES.clover.page }}
        >
          <div className="flex items-center gap-3">
            <FluentEmoji name="star" size={36} />
            <div className="grid flex-1 gap-1">
              <span className="text-body font-bold text-ink">เก็บครบบ้าน Clover</span>
              <ProgressBar value={3} max={15} label="ของสะสมบ้าน Clover" />
            </div>
          </div>
        </div>
        <div className={cn(finchCard, "flex flex-wrap items-center gap-6 p-5")}>
          <WithBadge count={1}>
            <FluentEmoji name="wrapped_gift" size={44} />
          </WithBadge>
          <WithBadge count={12}>
            <FluentEmoji name="open_book" size={44} />
          </WithBadge>
          <Ribbon>สมุดสะสม</Ribbon>
          <TapeLabel>กระเป๋าของ Caine</TapeLabel>
        </div>
        <div className={cn(finchCard, "flex flex-wrap gap-2 p-5")} style={themeVars("lavender")}>
          <Tag>ตุ๊กตา</Tag>
          <Tag>โปสการ์ด</Tag>
          <Tag accent>INTJ</Tag>
          <Tag accent>Lavender</Tag>
        </div>
        <div className={cn(finchCard, "p-3")}>
          <KitTabs label="ข้อมูลตัวละคร" items={["เกี่ยวกับ", "รายละเอียด", "นิสัย"]} />
        </div>
      </Section>

      <Section title="สมุดสะสม" hint="ช่องสามสถานะ: ได้แล้ว ยังไม่ได้ (เงา) และเร็ว ๆ นี้">
        <BookDemo />
      </Section>

      <Section title="ฉลอง" hint="ช่วงสำคัญ เช่นผลควิซหรือได้ของใหม่ บนลายบ้านแบบหน้าตัวละคร">
        <div className="grid gap-3 md:grid-cols-2">
          <div style={themeVars("lavender")}>
            <Celebration
              house={house("lavender")}
              art={<Chibi type="INTJ" size={160} />}
              title="คุณคือ Caine"
              text="นักวางแผนในโลกส่วนตัว ดูเงียบ ๆ แต่ในหัวมีเรื่องน่าสนใจเสมอ"
              action={
                <button type="button" className={kitButton({ size: "lg" })}>
                  แชร์ผลของคุณ
                </button>
              }
            />
          </div>
          <div style={themeVars("forget-me-not")}>
            <Celebration
              house={house("forget-me-not")}
              art={<FluentEmoji name="sun" size={120} />}
              big="3"
              title="วันติดกัน"
              action={
                <button type="button" className={kitButton({ size: "lg" })}>
                  ไปต่อกัน
                </button>
              }
            />
          </div>
        </div>
      </Section>
      <Section
        title="ฟอร์ม"
        hint="ช่องค้นหา ช่องกรอก เมนูเลือก จำนวน และช่องติ๊ก ช่องที่ผิดขึ้นขอบแดงพร้อมข้อความ"
      >
        <div className={cn(finchCard, "p-5")}>
          <FormsDemo />
        </div>
      </Section>

      <Section
        title="ปุ่มเรียง (มือถือ)"
        hint="ปุ่มเล็กบอกลำดับที่เลือกอยู่ กดแล้วมีแผ่นขึ้นจากด้านล่าง แตะแถวไหนก็เลือกแล้วปิดเลย บนจอใหญ่เป็นหน้าต่างกลางจอ"
      >
        <SortDemo />
      </Section>

      <Section
        title="การ์ดในรายการ"
        hint="ตัวละคร สินค้า และโพสต์ของจริงจากเว็บ กับป้ายสถานะออเดอร์"
      >
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {characters.slice(0, 2).map((c) => (
            <CharacterTile key={c.type} character={c} />
          ))}
          {products.slice(0, 2).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {posts.slice(0, 2).map((p) => (
            <ContentCard key={p.id} post={p} />
          ))}
        </div>
        <div className={cn(finchCard, "flex flex-wrap gap-2 p-5")}>
          <OrderStatusPill status="pending" />
          <OrderStatusPill status="paid" />
          <OrderStatusPill status="paid" fulfillment="shipped" />
          <OrderStatusPill status="canceled" />
          <OrderStatusPill status="refunded" />
        </div>
      </Section>

      <Section
        title="การนำทาง"
        hint="ปุ่มมุมจอ ชิปกรอง หัวข้อพร้อมลิงก์ และแถบเลื่อน แถบเมนูล่างคือแถบเดียวกับที่เห็นด้านล่างจอ"
      >
        <NavigationDemo />
      </Section>

      <Section
        title="สถานะและการแจ้ง"
        hint="ข้อความแจ้ง กำลังโหลด ว่างเปล่า สำเร็จ หน้าต่าง และขั้นตอนควิซ"
      >
        <div className="grid gap-2">
          <Notice tone="info" icon={<FluentEmoji name="information" size={24} />}>
            ส่งฟรีทุกออเดอร์
          </Notice>
          <Notice tone="success" icon={<FluentEmoji name="sparkles" size={24} />}>
            ใช้โค้ดแล้ว ลด 10%
          </Notice>
          <Notice tone="warning" icon={<FluentEmoji name="package" size={24} />}>
            เหลืออีก 2 ชิ้น
          </Notice>
          <Notice tone="danger" icon={<FluentEmoji name="locked" size={24} />}>
            เข้าสู่ระบบก่อนใช้โค้ดนะ
          </Notice>
        </div>
        <Label>กำลังโหลด</Label>
        <LoadingStatus className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className={cn(finchCard, "grid gap-2 p-2")}>
              <Bone className="aspect-square" />
              <Bone className="h-5 w-3/4" />
              <Bone className="h-4 w-1/2" />
            </div>
          ))}
        </LoadingStatus>
        <Label>ว่างเปล่าและสำเร็จ</Label>
        <div className="grid gap-3 md:grid-cols-2">
          <div className={cn(finchCard, "[&>section]:min-h-0 [&>section]:w-full [&>section]:py-8")}>
            <EmptyState
              headingLevel={2}
              title="ตะกร้ายังว่าง"
              icon={<FluentEmoji name="shopping_cart" size={56} />}
              action={
                <button type="button" className={kitButton()}>
                  ไปดูของ
                </button>
              }
            >
              เลือกของที่ชอบจากร้านได้เลย
            </EmptyState>
          </div>
          <div className={cn(finchCard, "[&>section]:min-h-0 [&>section]:w-full [&>section]:py-8")}>
            <EmptyState headingLevel={2} title="ชำระเงินแล้ว" icon={<SuccessBadge />}>
              เราจะส่งของให้เร็วที่สุด
            </EmptyState>
          </div>
        </div>
        <Label>หน้าต่าง</Label>
        <DialogDemo />
        <Label>ขั้นตอนควิซ</Label>
        <div className={cn(finchCard, "p-5")}>
          <QuizDemo />
        </div>
      </Section>
    </FinchPage>
  );
}
