/* ============================================================
   IndexNow — 배포가 끝난 뒤 sitemap 의 주소를 Bing · Yandex 등에 바로 알린다 (#104).
   Google 은 IndexNow 에 참여하지 않는다 — Search Console 의 sitemap 으로 간다.

   키 = public/<32자 hex>.txt (파일 안에도 같은 키). 키 파일은 공개가 원래 방식이다.
   주소는 라이브 sitemap 에서 읽는다 — 방금 배포된 것과 같고, 호스트가 키 파일과 같아야 받아 준다.

     node scripts/indexnow.mjs            # 보내기
     node scripts/indexnow.mjs --dry-run  # 보낼 내용만 보기
   ============================================================ */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITEMAP = process.env.SITEMAP_URL ?? "https://koreanwithyoujin.com/sitemap.xml";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const dry = process.argv.includes("--dry-run");

const pub = fileURLToPath(new URL("../public/", import.meta.url));
const keyFiles = readdirSync(pub).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) throw new Error(`public/ 에 IndexNow 키 파일이 하나여야 한다 (지금 ${keyFiles.length}개)`);
const key = keyFiles[0].slice(0, -4);
if (readFileSync(pub + keyFiles[0], "utf8").trim() !== key) throw new Error(`${keyFiles[0]} 의 내용이 파일 이름과 다르다`);

const res = await fetch(SITEMAP);
if (!res.ok) throw new Error(`sitemap ${res.status}: ${SITEMAP}`);
const urlList = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (urlList.length === 0) throw new Error("sitemap 에 주소가 없다");

const host = new URL(SITEMAP).host;
const body = { host, key, keyLocation: `https://${host}/${key}.txt`, urlList };
console.log(`IndexNow: ${urlList.length}개 주소, host ${host}`);

if (dry) {
  console.log(JSON.stringify(body, null, 2));
} else {
  const r = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  console.log(`IndexNow 응답 ${r.status} ${r.statusText}`);
  // 200 = 받음, 202 = 받았고 키 확인 중. 나머지(400 · 403 · 422 · 429)는 실패로 남긴다
  if (r.status !== 200 && r.status !== 202) {
    console.log(await r.text());
    process.exit(1);
  }
}
