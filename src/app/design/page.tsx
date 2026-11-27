import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton, ChipLink } from "@/components/paper-ui";
import { Card, CardLink } from "@/components/card";
import { Keywords } from "@/components/character-ui";
import { ContentCard } from "@/components/content-card";
import { ContentsBrowser } from "@/components/contents-browser";
import { ProductCard } from "@/components/shop/product-card";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { IconDisc, pillButton } from "@/components/pill-button";
import { Bone, EmptyState, LoadingStatus } from "@/components/states";
import {
  HouseTile,
  LinkTile,
  PatternTile,
  TextTile,
  houseTint,
  houseVars,
} from "@/components/tiles";
import { houseSigilSrc, houses } from "@/lib/data";
import type { ContentRow } from "@/lib/posts";
import type { GalleryImage } from "@/lib/shop/gallery";
import type { ProductRow } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

// A living style guide for the team. Internal, so its labels are English.
export const metadata = { title: "Design", robots: { index: false } };

const surfaces = ["bg-paper", "bg-cream", "bg-paper-soft"];
const inks = ["bg-ink", "bg-ink-soft", "bg-ink-muted", "bg-ink-faint"];
const lines = ["bg-line", "bg-line-strong"];
const accents = ["bg-sun", "bg-sun-ink", "bg-navy"];
const status = [
  "bg-green",
  "bg-green-ink",
  "bg-amber",
  "bg-amber-ink",
  "bg-blue-ink",
  "bg-danger",
  "bg-danger-ink",
  "bg-danger-tint",
];
const tints = Object.values(houseTint);
const ledges = ["bg-ledge", "bg-ledge-2", "bg-ledge-warm", "bg-ledge-navy"];
const sizes = [
  ["text-caption", "caption 12"],
  ["text-body-sm", "body-sm 14"],
  ["text-body", "body 16"],
  ["text-lead", "lead 18"],
  ["text-title", "title 24"],
  ["text-heading", "heading 32"],
];

const sampleProduct: ProductRow = {
  slug: "sample",
  title: "INTJ · Sticker",
  description: "",
  kind: "sticker",
  character_type: "INTJ",
  price_satang: 5900,
  stock_qty: 10,
  active: true,
  is_test: false,
  sort_order: 100,
  image_path: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

const samplePost: ContentRow = {
  id: 0,
  category: "situation",
  character_type: "INFP",
  situation_no: null,
  title: "",
  body_1: null,
  body_2: null,
  quote_author: null,
  cover_image_url: null,
  created_at: "2026-01-01T00:00:00Z",
  language: "th",
};

const demoProducts: ProductRow[] = Array.from({ length: 30 }, (_, i) => ({
  ...sampleProduct,
  slug: `demo-${i + 1}`,
  title: `Demo ${i + 1}`,
  // 12 stickers (exactly one page) and 18 postcards (a page and a half).
  kind: i < 12 ? "sticker" : "postcard",
  sort_order: i,
}));
const demoPosts: ContentRow[] = Array.from({ length: 30 }, (_, i) => ({
  ...samplePost,
  id: 9000 + i,
  title: `เรื่องตัวอย่าง ${i + 1}`,
  category: i % 2 === 0 ? "situation" : "quote",
  language: i % 3 === 0 ? "en" : "th",
  character_type: "INFP",
}));
const demoCategories = [
  { slug: "situation", label: "สถานการณ์", layout: "situation", sort_order: 1 },
  { slug: "quote", label: "คำคม", layout: "quote", sort_order: 2 },
];

const demoGallery: GalleryImage[] = [
  { src: "/characters/06_INFP.png", alt: "Demo" },
  { src: "/characters/01_INTJ.png", alt: "Demo รูปที่ 2 จาก 3" },
  { src: "/characters/faces/INFP.png", alt: "Demo รูปที่ 3 จาก 3" },
];

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4">
      <h2 className="text-title">{title}</h2>
      {children}
    </section>
  );
}

function Swatches({ list }: { list: string[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {list.map((cls) => (
        <li key={cls} className="grid gap-1.5 text-caption">
          <span className={cn("block h-12 rounded-tile border border-line-strong", cls)} />
          <span>{cls}</span>
        </li>
      ))}
    </ul>
  );
}

export default function DesignPage() {
  // A test fixture for the dev server only: production answers 404.
  if (process.env.NODE_ENV === "production") notFound();
  const clover = houses[1];
  return (
    <div className="wrap grid gap-12 pt-6 pb-16 md:pt-10">
      <header className="flex items-center gap-4">
        <BackButton href="/" label="กลับหน้าแรก" />
        <h1 className="text-heading">Design system</h1>
      </header>

      <Group title="Colour (28 tokens)">
        <Swatches list={surfaces} />
        <Swatches list={inks} />
        <Swatches list={lines} />
        <Swatches list={accents} />
        <Swatches list={status} />
        <Swatches list={tints} />
        <Swatches list={ledges} />
      </Group>

      <Group title="Type scale">
        <ul className="grid gap-2">
          {sizes.map(([cls, label]) => (
            <li key={cls} className={cn(cls, "text-ink")}>
              {label}: พักเรื่องวุ่นวายไว้สักครู่ A little place to be you
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" data-testid="primary-button" className={pillButton()}>
            Primary
          </Link>
          <Link href="/" className={pillButton({ variant: "secondary" })}>
            Secondary
            <IconDisc>↗</IconDisc>
          </Link>
          <ChipLink href="/">Chip link</ChipLink>
        </div>
      </Group>

      <Group title="Pattern (four houses)">
        <p className="max-w-[60ch] text-body-sm text-ink-muted">
          One pattern per house, at the single strength --pattern-opacity. On the site a screen
          shows only one of these; this page lists all four as a reference.
        </p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {houses.map((house) => (
            <PatternTile
              key={house.id}
              style={houseVars(house)}
              className="grid min-h-[180px] place-items-center p-4"
            >
              <span
                lang="en"
                className="inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-1.5 text-body-sm font-semibold whitespace-nowrap text-(--house-ink) shadow-soft"
              >
                <Image
                  src={houseSigilSrc(house)}
                  alt=""
                  width={24}
                  height={24}
                  className="hidden size-6 xs:block"
                />
                {house.name}
              </span>
            </PatternTile>
          ))}
        </div>
      </Group>

      <Group title="Product card">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <li>
            <ProductCard
              data-testid="product-card-nopicture"
              product={{ ...sampleProduct, slug: "sample-1", is_test: true }}
            />
          </li>
          <li>
            <ProductCard
              data-testid="product-card-soldout"
              product={{
                ...sampleProduct,
                slug: "sample-2",
                title: "ISFP · Postcard",
                kind: "postcard",
                character_type: "ISFP",
                price_satang: 7900,
                stock_qty: 0,
              }}
            />
          </li>
          <li>
            <ProductCard
              product={{
                ...sampleProduct,
                slug: "sample-3",
                title:
                  "A very long product name that has to wrap inside the card without widening it",
                price_satang: 129900,
              }}
            />
          </li>
        </ul>
      </Group>

      <Group title="Content card">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <li>
            <ContentCard
              post={{
                ...samplePost,
                id: 1,
                cover_image_url: "/characters/06_INFP.png",
                character_type: "INFP",
                title: "เมื่อ INFP เจอเรื่องเล็ก ๆ ที่น่ารัก",
              }}
            />
          </li>
          <li>
            <ContentCard
              post={{
                ...samplePost,
                id: 2,
                category: "quote",
                language: "en",
                cover_image_url: "/characters/01_INTJ.png",
                character_type: "INTJ",
                title: "Not all those who wander are lost.",
                quote_author: "J.R.R. Tolkien",
              }}
            />
          </li>
          <li>
            <ContentCard
              data-testid="content-card-nocover"
              post={{
                ...samplePost,
                id: 3,
                cover_image_url: null,
                character_type: "INTJ",
                title: "ยังรอรูปปกอยู่",
              }}
            />
          </li>
        </ul>
      </Group>

      <Group title="Long lists (load more)">
        <div data-testid="load-more-shop" className="grid gap-4">
          <ShopBrowser products={demoProducts} />
        </div>
        <div data-testid="load-more-contents" className="grid gap-4">
          <ContentsBrowser posts={demoPosts} categories={demoCategories} />
        </div>
      </Group>

      <Group title="Product gallery">
        <div data-testid="gallery-demo" className="max-w-[380px]">
          <ProductGallery images={demoGallery} />
        </div>
      </Group>

      <Group title="Pills (text)">
        <p className="max-w-[60ch] text-body-sm text-ink-muted">
          Short labels are always full pills with the house colours from houseVars(). Four kinds: a
          name on a tile, a type chip, a group title and keywords.
        </p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {houses.map((house) => (
            <div
              key={house.id}
              style={houseVars(house)}
              className="grid justify-items-start gap-3 rounded-card-sm bg-(--band) p-4 text-(--house-ink)"
            >
              <span
                lang="en"
                className="rounded-full bg-cream px-3.5 py-1 text-body-sm font-semibold"
              >
                {house.name}
              </span>
              <span className="rounded-full bg-cream px-3 py-1 text-caption font-semibold tracking-wider">
                {house.groupTitle}
              </span>
              <span className="rounded-full bg-cream px-4 py-1.5 text-lead font-semibold shadow-soft">
                INFP
              </span>
              <Keywords label={`Keywords of ${house.name}`} words={["gentle", "dreamy"]} onTint />
            </div>
          ))}
        </div>
        <ul className="flex flex-wrap gap-2 text-body-sm font-medium">
          <li className="rounded-full bg-cream px-3.5 py-1 shadow-soft">16 เพื่อน</li>
          <li className="rounded-full bg-paper-soft px-3.5 py-1">ชิปบนพื้นกระดาษ</li>
        </ul>
      </Group>

      <Group title="Tiles">
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          <TextTile>
            <h2 className="text-title">Text tile</h2>
            <p className="text-body text-ink-soft">
              Cream on a ledge: a heading, a line, one action.
            </p>
            <Link href="/" className={pillButton()}>
              Action
            </Link>
          </TextTile>
          <PatternTile
            data-testid="pattern-tile"
            className="grid min-h-[220px] place-items-center p-6"
            style={houseVars(clover)}
          >
            <Image
              src="/characters/06_INFP.png"
              alt="Kumo"
              width={180}
              height={180}
              className="h-auto w-[160px]"
            />
          </PatternTile>
        </div>
        <nav aria-label="Link tiles" className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {houses.map((house) => (
            <LinkTile key={house.id} href="/" className={houseTint[house.id]}>
              <Image
                src={houseSigilSrc(house)}
                alt=""
                width={52}
                height={52}
                className="h-auto w-[52px]"
              />
              <span className="text-body font-bold">{house.name}</span>
              <span className="text-body-sm text-ink-muted">{house.thai}</span>
            </LinkTile>
          ))}
        </nav>
        <HouseTile style={houseVars(houses[0])} className="w-full">
          <h2 className="text-title text-(--house-ink)">House tile</h2>
          <p className="text-body text-(--house-ink)">{houses[0].description}</p>
        </HouseTile>
      </Group>

      <Group title="Cards">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="text-lead">Card</h3>
            <p className="text-body-sm">Information only, on a still ledge.</p>
          </Card>
          <CardLink href="/">
            <h3 className="text-lead">Card link</h3>
            <p className="text-body-sm">Rises on hover, sinks when pressed.</p>
          </CardLink>
        </div>
      </Group>

      <Group title="States">
        <div data-testid="loading-demo" className="grid gap-3">
          <LoadingStatus className="grid grid-cols-2 gap-3">
            <Bone className="h-24 rounded-card-sm" />
            <Bone className="h-24 rounded-card-sm" />
          </LoadingStatus>
        </div>
        <div className="rounded-card bg-cream">
          <EmptyState title="Empty state" headingLevel={2}>
            A short, calm line that says what to do next.
          </EmptyState>
        </div>
      </Group>
    </div>
  );
}
