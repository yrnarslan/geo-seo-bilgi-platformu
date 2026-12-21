export type AdSlug = {
  ad: string;
  slug: string;
};

export type SayfaliSonuc<T> = {
  ogeler: T[];
  sayfa: number;
  sayfaBoyutu: number;
  toplamKayit: number;
  toplamSayfa: number;
};

export type MakaleListe = {
  baslik: string;
  slug: string;
  ozet: string;
  yayinTarihi: string;
  okumaSuresiDk: number;
  yazar: AdSlug;
  konu: AdSlug;
};
export type Sss = {
  soru: string;
  cevap: string;
};

export type KodOrnegi = {
  dil: string;
  baslik: string | null;
  aciklama: string | null;
  kod: string;
};

export type MakaleDetay = {
  baslik: string;
  slug: string;
  ozet: string;
  icerik: string;
  kapakGorseli: string | null;
  yayinTarihi: string;
  guncellemeTarihi: string;
  okumaSuresiDk: number;
  seoBaslik: string | null;
  seoAciklama: string | null;
  yazar: AdSlug;
  konu: AdSlug;
  sss: Sss[];
  kodOrnekleri: KodOrnegi[];
  terimler: AdSlug[];
  etiketler: AdSlug[];
};
export type Konu = {
  ad: string;
  slug: string;
  aciklama: string | null;
  gorsel: string | null;
  makaleSayisi: number;
  altKonuSayisi: number;
};

export type Terim = {
  ad: string;
  slug: string;
  kisaTanim: string;
};

export type Etiket = {
  ad: string;
  slug: string;
  makaleSayisi: number;
};

export type Yazar = {
  ad: string;
  slug: string;
  profilFotografi: string | null;
  makaleSayisi: number;
};
export type TerimDetay = {
  ad: string;
  slug: string;
  kisaTanim: string;
  uzunTanim: string | null;
  seoBaslik: string | null;
  seoAciklama: string | null;
  makaleSayisi: number;
  konular: AdSlug[];
  iliskiliTerimler: AdSlug[];
};