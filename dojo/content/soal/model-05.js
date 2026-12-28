// Soal bab model-05. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const DIM_CUSTOMER = `create table dw.dim_customer (
  customer_sk integer generated always as identity primary key,
  customer_id integer not null,
  full_name text not null,
  city_id integer not null,
  city_name text not null,
  segment text not null,
  valid_from date not null,
  valid_to date not null,
  is_current boolean not null
);
insert into dw.dim_customer (customer_id, full_name, city_id, city_name, segment, valid_from, valid_to, is_current)
with potret as (
  select snapshot_date, customer_id, full_name, city_id, segment,
         lag(city_id) over (partition by customer_id order by snapshot_date) as kota_sebelumnya,
         lag(segment) over (partition by customer_id order by snapshot_date) as segmen_sebelumnya
  from raw.customer_snapshot
),
awal_versi as (
  select snapshot_date, customer_id, full_name, city_id, segment
  from potret
  where kota_sebelumnya is null or city_id <> kota_sebelumnya or segment <> segmen_sebelumnya
),
versi as (
  select a.*,
         row_number() over (partition by customer_id order by snapshot_date) as nomor_versi,
         lead(snapshot_date) over (partition by customer_id order by snapshot_date) as awal_berikutnya
  from awal_versi as a
)
select v.customer_id, v.full_name, v.city_id, ci.city_name, v.segment,
       case when v.nomor_versi = 1 then cu.signup_date else v.snapshot_date end,
       coalesce(v.awal_berikutnya - 1, date '9999-12-31'),
       v.awal_berikutnya is null
from versi as v
join app.cities as ci on ci.city_id = v.city_id
join app.customers as cu on cu.customer_id = v.customer_id
order by v.customer_id, v.snapshot_date;
insert into dw.dim_customer (customer_sk, customer_id, full_name, city_id, city_name, segment, valid_from, valid_to, is_current)
overriding system value
values (-1, -1, 'Pelanggan tidak diketahui', -1, 'Tidak diketahui', 'Tidak diketahui', date '1900-01-01', date '9999-12-31', true);`;

// Tabel fakta pesanan (1 baris = 1 pesanan) dan muatan pertamanya dari app.orders.
export const FACT_TABLE = `create table dw.fact_order (
  order_id          integer primary key,
  customer_sk       integer not null,
  order_date_key    integer not null,
  channel           text not null,
  status            text not null,
  shipping_fee      numeric(12,2) not null,
  source_updated_at timestamp not null
);`;

export const FACT_FIRST_LOAD = `insert into dw.fact_order (order_id, customer_sk, order_date_key, channel, status, shipping_fee, source_updated_at)
select o.order_id, coalesce(d.customer_sk, -1), to_char(o.order_ts, 'YYYYMMDD')::integer,
       o.channel, o.status, o.shipping_fee, o.updated_at
from app.orders as o
left join dw.dim_customer as d
  on d.customer_id = o.customer_id
 and o.order_ts::date between d.valid_from and d.valid_to;`;

export const WATERMARK_TABLE = `create table etl.load_watermark (
  table_name     text primary key,
  last_loaded_at timestamp not null
);
insert into etl.load_watermark (table_name, last_loaded_at)
select 'dw.fact_order', max(source_updated_at) from dw.fact_order;`;

export const BASE = `create schema dw;\ncreate schema etl;\ncreate schema mart;\n${DIM_CUSTOMER}\n${FACT_TABLE}\n${FACT_FIRST_LOAD}\n${WATERMARK_TABLE}`;

// Pola 1: load bertahap dengan watermark (upsert, lalu geser watermark).
export const LOAD_WM = `insert into dw.fact_order (order_id, customer_sk, order_date_key, channel, status, shipping_fee, source_updated_at)
select b.order_id, coalesce(d.customer_sk, -1), to_char(b.order_ts, 'YYYYMMDD')::integer,
       b.channel, b.status, b.shipping_fee, b.updated_at
from raw.orders_batch2 as b
left join dw.dim_customer as d
  on d.customer_id = b.customer_id
 and b.order_ts::date between d.valid_from and d.valid_to
where b.updated_at >= (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order')
on conflict (order_id) do update
set customer_sk       = excluded.customer_sk,
    order_date_key    = excluded.order_date_key,
    channel           = excluded.channel,
    status            = excluded.status,
    shipping_fee      = excluded.shipping_fee,
    source_updated_at = excluded.source_updated_at;

update etl.load_watermark
set last_loaded_at = (select max(source_updated_at) from dw.fact_order)
where table_name = 'dw.fact_order';`;

export const AFTER_BATCH2 = `${BASE}\n${LOAD_WM}`;

// Khusus soal watermark: dua baris tambahan di batch2 yang membedakan jawaban.
// 100001 versi shipped adalah salinan basi (updated_at-nya sama dengan shipped_ts, sebelum versi completed yang sudah dimuat);
// jawaban tanpa syarat watermark menimpanya. 112298 berubah tepat pada watermark awal; jawaban dengan > melewatkannya.
const WM_EDGE = `insert into raw.orders_batch2 (order_id, customer_id, order_ts, channel, status, shipping_fee, voucher_code, updated_at)
values (100001, 151, '2024-01-01 14:18:29', 'web', 'shipped', 15000.00, null, '2024-01-01 23:18:29'),
       (112298, 645, '2025-10-31 23:05:00', 'web', 'processing', 12000.00, null, '2025-10-31 23:20:33');`;

// Mart harian dan pola 2: delete-insert satu bulan.
export const MART_TABLE = `create table mart.orders_daily (
  order_date_key     integer not null,
  status             text not null,
  order_count        integer not null,
  shipping_fee_total numeric(14,2) not null,
  primary key (order_date_key, status)
);
insert into mart.orders_daily (order_date_key, status, order_count, shipping_fee_total)
select order_date_key, status, count(*), sum(shipping_fee)
from dw.fact_order
group by order_date_key, status;`;

// mart dibuat sebelum batch2 dimuat ke fakta: laporan Oktober masih versi lama
export const MART_STALE = `${BASE}\n${MART_TABLE}\n${LOAD_WM}`;

export const REFRESH_OCT = `delete from mart.orders_daily
where order_date_key between 20251001 and 20251031;

insert into mart.orders_daily (order_date_key, status, order_count, shipping_fee_total)
select order_date_key, status, count(*), sum(shipping_fee)
from dw.fact_order
where order_date_key between 20251001 and 20251031
group by order_date_key, status;`;

// Kiriman ketiga buatan bab ini: dua versi untuk 12 pesanan, 15 salinan lama, dan 5 pesanan baru.
export const BATCH3 = `create table raw.orders_batch3 as
select b.order_id, b.customer_id, b.order_ts, b.channel, 'completed' as status, b.shipping_fee, b.voucher_code,
       b.updated_at + interval '1 day' as updated_at
from raw.orders_batch2 as b
join app.orders as o on o.order_id = b.order_id and o.status = 'processing'
union all
select b.order_id, b.customer_id, b.order_ts, b.channel, 'returned', b.shipping_fee, b.voucher_code,
       b.updated_at + interval '3 days'
from raw.orders_batch2 as b
join app.orders as o on o.order_id = b.order_id and o.status = 'processing'
union all
select o.order_id, o.customer_id, o.order_ts, o.channel, o.status, o.shipping_fee, o.voucher_code, o.updated_at
from app.orders as o
join raw.orders_batch2 as b on b.order_id = o.order_id and b.status = 'returned'
union all
select b.order_id + 5, b.customer_id, b.order_ts + interval '1 day', b.channel, 'processing', b.shipping_fee, b.voucher_code,
       b.updated_at + interval '1 day'
from raw.orders_batch2 as b
where b.order_id between 112293 and 112297;`;

export const BATCH3_SETUP = `${AFTER_BATCH2}\n${BATCH3}`;

// Pola 3: MERGE dengan satu versi terbaru per pesanan dan pemeriksaan versi.
export const MERGE_SOURCE = `(
  select v.order_id, coalesce(d.customer_sk, -1) as customer_sk,
         to_char(v.order_ts, 'YYYYMMDD')::integer as order_date_key,
         v.channel, v.status, v.shipping_fee, v.updated_at
  from (
    select b.*, row_number() over (partition by b.order_id order by b.updated_at desc) as urutan
    from raw.orders_batch3 as b
  ) as v
  left join dw.dim_customer as d
    on d.customer_id = v.customer_id
   and v.order_ts::date between d.valid_from and d.valid_to
  where v.urutan = 1
) as s`;

export const MERGE_B3 = `merge into dw.fact_order as t
using ${MERGE_SOURCE}
on t.order_id = s.order_id
when matched and s.updated_at > t.source_updated_at then
  update set customer_sk = s.customer_sk, order_date_key = s.order_date_key, channel = s.channel,
             status = s.status, shipping_fee = s.shipping_fee, source_updated_at = s.updated_at
when not matched then
  insert (order_id, customer_sk, order_date_key, channel, status, shipping_fee, source_updated_at)
  values (s.order_id, s.customer_sk, s.order_date_key, s.channel, s.status, s.shipping_fee, s.updated_at);`;

// Pola 4: backfill Oktober 2025 dari gabungan app.orders dan batch2, versi terbaru per pesanan.
export const BACKFILL_OCT = `delete from dw.fact_order
where order_date_key between 20251001 and 20251031;

insert into dw.fact_order (order_id, customer_sk, order_date_key, channel, status, shipping_fee, source_updated_at)
with semua_versi as (
  select order_id, customer_id, order_ts, channel, status, shipping_fee, updated_at from app.orders
  union all
  select order_id, customer_id, order_ts, channel, status, shipping_fee, updated_at from raw.orders_batch2
),
terbaru as (
  select *, row_number() over (partition by order_id order by updated_at desc) as urutan
  from semua_versi
  where order_ts >= '2025-10-01' and order_ts < '2025-11-01'
)
select v.order_id, coalesce(d.customer_sk, -1), to_char(v.order_ts, 'YYYYMMDD')::integer,
       v.channel, v.status, v.shipping_fee, v.updated_at
from terbaru as v
left join dw.dim_customer as d
  on d.customer_id = v.customer_id
 and v.order_ts::date between d.valid_from and d.valid_to
where v.urutan = 1;`;

// Daftar perubahan tiruan CDC: I = tambah, U = ubah, D = hapus.
export const CDC_SETUP = `create schema latihan;
create table latihan.pesanan as
select order_id, status from app.orders where order_id between 104487 and 104494;
alter table latihan.pesanan add primary key (order_id);
create table latihan.perubahan (urutan integer primary key, operasi text not null, order_id integer not null, status text);
insert into latihan.perubahan values
  (1, 'U', 104489, 'returned'),
  (2, 'I', 200001, 'processing'),
  (3, 'U', 200001, 'shipped'),
  (4, 'D', 104492, null),
  (5, 'I', 200002, 'processing'),
  (6, 'D', 200002, null);`;
export const CDC_MERGE = `merge into latihan.pesanan as t
using (
  select order_id, operasi, status
  from (
    select p.*, row_number() over (partition by order_id order by urutan desc) as nomor
    from latihan.perubahan as p
  ) as x
  where nomor = 1
) as s
on t.order_id = s.order_id
when matched and s.operasi = 'D' then delete
when matched then update set status = s.status
when not matched and s.operasi <> 'D' then insert (order_id, status) values (s.order_id, s.status);`;

// Tabel kontrol dan catatan jalan.
export const KONTROL_SETUP = `${BASE}
create table etl.job_control (
  job_name         text primary key,
  load_type        text not null check (load_type in ('full', 'incremental')),
  watermark_column text,
  last_loaded_at   timestamp,
  last_status      text not null
);
insert into etl.job_control values
  ('fact_order', 'incremental', 'updated_at', '2025-10-31 23:20:33', 'success'),
  ('dim_product', 'full', null, null, 'success');
create table etl.load_log (
  run_no      integer generated always as identity primary key,
  job_name    text not null,
  rows_loaded integer not null
);`;

const UPSERT_WM = LOAD_WM.split("\n\nupdate etl.load_watermark")[0].replace(/;$/, "");
const GESER_WM = "update etl.load_watermark" + LOAD_WM.split("\n\nupdate etl.load_watermark")[1];
const PUTARAN = `with muat as (
  ${UPSERT_WM.replace(/\n/g, "\n  ")}
  returning order_id
)
insert into etl.load_log (job_name, rows_loaded)
select 'fact_order', count(*) from muat;
${GESER_WM}`;
export const KONTROL_LOAD = `-- putaran 1\n${PUTARAN}\n\n-- putaran 2\n${PUTARAN}`;

// Verify: hanya dibaca mesin, tidak ditampilkan ke pengguna.
const VERIFY_FACT = `select status, count(*) as pesanan, sum(shipping_fee) as ongkir,
       sum(customer_sk) as total_sk, sum(order_date_key) as total_tanggal,
       count(*) filter (where customer_sk = -1) as tanpa_pelanggan,
       max(source_updated_at) as versi_terakhir,
       (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order') as watermark
from dw.fact_order
group by status`;

const VERIFY_MART = `select order_date_key / 100 as bulan, status, count(*) as baris,
       sum(order_count) as pesanan, sum(shipping_fee_total) as ongkir
from mart.orders_daily
group by order_date_key / 100, status`;

const LOOKUP = `left join dw.dim_customer as d
  on d.customer_id = b.customer_id
 and b.order_ts::date between d.valid_from and d.valid_to`;

export const drills = [
    { id: "model-05-01", kind: "choice", prompt: "Proses muat mana yang idempoten?",
      options: ["<code>insert into mart.orders_daily select … where order_date_key between 20251001 and 20251031 group by …</code>, dijalankan setiap malam tanpa menghapus apa pun lebih dulu", "Hapus semua baris Oktober di <code>mart.orders_daily</code>, lalu isi lagi baris Oktober dari fakta, dalam satu transaksi", "<code>insert into dw.fact_order select … from raw.orders_batch2</code> pada tabel tanpa primary key", "Geser watermark lebih dulu, baru muat datanya, tanpa transaksi"], answer: 1,
      why: "Delete-insert per periode menghapus persis apa yang akan diisi ulang, jadi menjalankannya dua kali memberi isi yang sama. INSERT biasa menggandakan baris atau ditolak primary key, dan watermark yang digeser lebih dulu membuat data hilang kalau pemuatannya gagal.", hint: "Bayangkan setiap pilihan dijalankan dua kali berturut-turut." },
    { id: "model-05-02", kind: "choice", prompt: "Watermark terakhir 2025-11-01 05:00:00. Di sumber, ada baris dengan <code>updated_at</code> tepat 05:00:00 yang baru tersimpan setelah ekstrak sebelumnya diambil. Syarat mana yang memastikan baris itu terambil, dan apa syarat tambahannya?",
      options: ["<code>updated_at &gt; watermark</code>; tidak ada syarat tambahan", "<code>updated_at &gt;= watermark</code>; pemuatannya harus upsert, karena beberapa baris akan terbaca ulang", "<code>order_ts &gt;= watermark</code>; pemuatannya boleh INSERT biasa", "<code>updated_at &lt; watermark</code>; pemuatannya harus delete-insert"], answer: 1,
      why: "Dengan >, baris yang waktunya sama dengan watermark tidak pernah lolos. Dengan >=, baris itu terambil, tetapi baris lain di waktu yang sama ikut terbaca ulang, jadi pemuatannya harus upsert supaya tidak dobel.", hint: "Baris pada waktu yang sama persis dengan watermark: lolos di > atau di >=?" },
    { id: "model-05-03", kind: "choice", prompt: "Pipeline malam ini memuat <code>dw.fact_order</code> lebih dulu, baru <code>dw.dim_customer</code>. Hari ini ada pelanggan baru yang langsung memesan. Apa akibatnya pada pesanan itu, kalau pencarian kuncinya memakai LEFT JOIN dan <code>coalesce(d.customer_sk, -1)</code>?",
      options: ["Pesanannya ditolak oleh primary key di tabel fakta, sehingga tidak masuk sama sekali sampai dimensi selesai dimuat", "Pesanannya mendapat customer_sk -1, karena versi pelanggan belum ada di dimensi saat fakta dimuat", "Pesanannya otomatis diperbaiki saat dimensi dimuat", "Tidak ada akibat, urutan langkah tidak penting"], answer: 1,
      why: "Saat fakta dimuat, dimensi belum punya baris untuk pelanggan baru, jadi LEFT JOIN tidak menemukan pasangan dan COALESCE memberi -1. Kunci itu tidak berubah sendiri; perlu dimuat ulang. Jadwalkan dimensi sebelum fakta.", hint: "Apa isi dimensi pada saat fakta mencari kuncinya?" },
    { id: "model-05-04", kind: "sql", prompt: "Untuk setiap baris <code>raw.orders_batch2</code>, periksa apakah nomornya sudah ada di <code>app.orders</code>. Tampilkan dua kolom: penanda sudah ada (true atau false) dan jumlah baris.",
      solution: "select o.order_id is not null as sudah_ada, count(*) as baris from raw.orders_batch2 as b left join app.orders as o on o.order_id = b.order_id group by o.order_id is not null",
      why: "LEFT JOIN menjaga semua baris batch2; order_id dari app.orders bernilai NULL untuk pesanan baru. Hasilnya 75 sudah ada (koreksi) dan 290 baru.", hint: "left join app.orders, lalu group by o.order_id is not null." },
    { id: "model-05-05", kind: "sql", prompt: "Tampilkan data terlambat di <code>raw.orders_batch2</code>: pesanan yang nomornya belum ada di <code>app.orders</code> tetapi dipesan sebelum 1 November 2025. Kolomnya <code>order_id</code>, <code>order_ts</code>, dan <code>updated_at</code>.",
      solution: "select b.order_id, b.order_ts, b.updated_at from raw.orders_batch2 as b where not exists (select 1 from app.orders as o where o.order_id = b.order_id) and b.order_ts < '2025-11-01'",
      why: "NOT EXISTS memilih pesanan baru, dan syarat order_ts memilih yang bertanggal Oktober. Hasilnya 40 pesanan bertanggal 25 sampai 29 Oktober 2025, semuanya dengan updated_at di November.", hint: "Dua syarat: tidak ada di app.orders (NOT EXISTS), dan order_ts < '2025-11-01'." },
    { id: "model-05-06", kind: "sql", prompt: "Untuk semua pesanan di <code>raw.orders_batch2</code> yang nomornya sudah ada di <code>app.orders</code>, tampilkan <code>order_id</code>, status lama (dari <code>app.orders</code>), dan status baru (dari batch2).",
      solution: "select b.order_id, o.status as status_lama, b.status as status_baru from raw.orders_batch2 as b join app.orders as o on o.order_id = b.order_id",
      why: "JOIN biasa hanya menyisakan nomor yang ada di kedua tabel: 75 koreksi. Semuanya berbeda status, dan kolom lain selain updated_at tidak berubah.", hint: "join app.orders as o on o.order_id = b.order_id" },
    { id: "model-05-07", kind: "sql", prompt: "Tampilkan setiap nilai <code>updated_at</code> di <code>raw.orders_batch2</code> yang dipakai lebih dari satu baris, beserta jumlah barisnya.",
      solution: "select updated_at, count(*) as baris from raw.orders_batch2 group by updated_at having count(*) > 1",
      why: "GROUP BY updated_at dengan HAVING count(*) > 1 menemukan 37 nilai yang dipakai 98 baris. Nilai-nilai inilah yang membuat pilihan > atau >= di watermark menjadi penting.", hint: "group by updated_at having count(*) > 1" },
    { id: "model-05-08", kind: "sql", level: "menengah", prompt: "Gabungkan semua versi pesanan dari <code>app.orders</code> dan <code>raw.orders_batch2</code> (kolom <code>order_id</code>, <code>order_ts</code>, <code>status</code>, <code>updated_at</code>). Untuk setiap pesanan yang dipesan di Oktober 2025, ambil satu versi dengan <code>updated_at</code> terbesar. Tampilkan jumlah pesanan per <code>status</code>.",
      solution: "with semua_versi as (select order_id, order_ts, status, updated_at from app.orders union all select order_id, order_ts, status, updated_at from raw.orders_batch2), terbaru as (select order_id, status, row_number() over (partition by order_id order by updated_at desc) as urutan from semua_versi where order_ts >= '2025-10-01' and order_ts < '2025-11-01') select status, count(*) as pesanan from terbaru where urutan = 1 group by status",
      why: "UNION ALL menjaga kedua versi setiap koreksi, lalu ROW_NUMBER per order_id yang diurutkan dari updated_at terbesar memilih versi terbaru. Totalnya 630 pesanan Oktober. Inilah sumber untuk backfill Oktober.", hint: "CTE semua_versi dengan UNION ALL, CTE terbaru dengan row_number() over (partition by order_id order by updated_at desc), lalu ambil urutan = 1." },
    { id: "model-05-09", kind: "build", setup: `${BASE}\n${WM_EDGE}`,
      prompt: `Tabel <code>dw.fact_order</code> (kunci utama <code>order_id</code>; kolom <code>customer_sk</code>, <code>order_date_key</code>, <code>channel</code>, <code>status</code>, <code>shipping_fee</code>, <code>source_updated_at</code>), <code>dw.dim_customer</code>, dan <code>etl.load_watermark</code> (baris <code>table_name = 'dw.fact_order'</code>) sudah dibuat otomatis dan berisi muatan pertama dari <code>app.orders</code>. Untuk soal ini, <code>raw.orders_batch2</code> mendapat dua baris tambahan: satu versi lama dari pesanan yang sudah dimuat, dengan <code>updated_at</code> jauh sebelum watermark, dan satu pesanan baru yang <code>updated_at</code>-nya tepat sama dengan watermark. Tulis load bertahap dengan watermark:
<ol><li>Ambil baris <code>raw.orders_batch2</code> yang <code>updated_at</code>-nya lebih besar dari atau sama dengan watermark.</li>
<li>Upsert ke <code>dw.fact_order</code>: <code>customer_sk</code> dari versi <code>dw.dim_customer</code> yang berlaku pada tanggal pesanan (-1 kalau tidak ada), <code>order_date_key</code> berbentuk YYYYMMDD, <code>source_updated_at</code> dari <code>updated_at</code>, dan kolom lain disalin.</li>
<li>Geser watermark ke <code>source_updated_at</code> terbesar di <code>dw.fact_order</code>.</li></ol>
Tulis semuanya <b>dua kali</b> berturut-turut. Hasil akhirnya harus sama dengan kalau dijalankan sekali.`,
      solution: `${LOAD_WM}\n\n${LOAD_WM}`, verify: VERIFY_FACT,
      why: "Syarat watermark membaca 366 dari 367 baris. Versi lama pesanan 100001 (updated_at 1 Januari 2024) dilewati, sehingga status completed yang sudah dimuat tidak tertimpa shipped; tanpa syarat ini, salinan itu menimpanya. Pesanan 112298 berubah tepat pada watermark (31 Oktober 2025 pukul 23:20:33), jadi ikut terbaca karena syaratnya >=; dengan >, pesanan itu terlewat. INSERT … SELECT … ON CONFLICT (order_id) DO UPDATE menambah 291 pesanan dan menimpa 75 koreksi, sehingga fakta berisi 12.298 pesanan. Watermark bergeser ke 2025-11-08 00:02:00. Di putaran kedua hanya baris pada waktu itu yang terbaca ulang, dan upsert menimpanya dengan nilai yang sama. Pemeriksa membandingkan jumlah pesanan, ongkos kirim, kunci, dan watermark per status.",
      hint: `insert into dw.fact_order (…) select … from raw.orders_batch2 as b ${LOOKUP.replace(/\n\s*/g, " ")} where b.updated_at >= (select last_loaded_at from etl.load_watermark where …) on conflict (order_id) do update set …; lalu update etl.load_watermark set last_loaded_at = (select max(source_updated_at) from dw.fact_order) where …;` },
    { id: "model-05-10", kind: "build", level: "menengah", setup: BATCH3_SETUP,
      prompt: "Tabel <code>dw.fact_order</code> (kolom sama dengan soal sebelumnya) sudah berisi <code>app.orders</code> dan batch2. Tabel <code>raw.orders_batch3</code> (kolom sama dengan <code>raw.orders_batch2</code>, dibuat otomatis untuk soal ini) berisi 44 baris: sebagian pesanan muncul dua kali dengan versi berbeda, sebagian adalah salinan versi lama, dan ada 5 pesanan baru. Dengan satu MERGE ke <code>dw.fact_order</code>: pakai hanya versi dengan <code>updated_at</code> terbesar per <code>order_id</code>; ubah baris yang sudah ada hanya kalau <code>updated_at</code> sumber lebih baru dari <code>source_updated_at</code>; tambahkan pesanan yang belum ada. Cari <code>customer_sk</code> seperti soal sebelumnya. Tulis MERGE-nya <b>dua kali</b> berturut-turut.",
      solution: `${MERGE_B3}\n\n${MERGE_B3}`, verify: VERIFY_FACT,
      why: "ROW_NUMBER di sumber MERGE membuang versi lama, sehingga tidak ada baris tujuan yang cocok dengan dua baris sumber. Syarat AND s.updated_at > t.source_updated_at melewatkan 15 salinan lama, sehingga status returned tidak tertimpa completed. Di putaran kedua semua baris sudah cocok dan tidak ada yang lebih baru, jadi tidak ada yang berubah.",
      hint: "merge into dw.fact_order as t using (select … from (select b.*, row_number() over (partition by b.order_id order by b.updated_at desc) as urutan from raw.orders_batch3 as b) as v left join dw.dim_customer … where v.urutan = 1) as s on t.order_id = s.order_id when matched and s.updated_at > t.source_updated_at then update set … when not matched then insert (…) values (…);" },
    { id: "model-05-11", kind: "build", setup: MART_STALE,
      prompt: "Tabel <code>mart.orders_daily</code> (kolom <code>order_date_key</code>, <code>status</code>, <code>order_count</code> = jumlah pesanan, <code>shipping_fee_total</code> = total ongkos kirim; kunci utama <code>order_date_key</code> dan <code>status</code>) dibuat dari <code>dw.fact_order</code> sebelum batch2 masuk. Sekarang <code>dw.fact_order</code> sudah berisi batch2. Perbarui baris Oktober 2025 saja (<code>order_date_key</code> 20251001 sampai 20251031) dengan delete-insert dari <code>dw.fact_order</code>. Baris di luar Oktober tidak boleh berubah. Tulis kedua perintahnya <b>dua kali</b> berturut-turut.",
      solution: `${REFRESH_OCT}\n\n${REFRESH_OCT}`, verify: VERIFY_MART,
      why: "DELETE menghapus semua baris Oktober, termasuk kombinasi tanggal dan status yang sekarang sudah tidak ada, lalu INSERT … SELECT … GROUP BY mengisinya dari fakta terbaru. Putaran kedua menghapus dan mengisi ulang baris yang sama. Pesanan November tidak dimasukkan, karena tidak diminta.",
      hint: "delete from mart.orders_daily where order_date_key between 20251001 and 20251031; lalu insert into mart.orders_daily (…) select order_date_key, status, count(*), sum(shipping_fee) from dw.fact_order where … group by …;" },
    { id: "model-05-12", kind: "build", level: "menengah", setup: BASE,
      prompt: "Tabel <code>dw.fact_order</code> baru berisi muatan pertama dari <code>app.orders</code>. Lakukan backfill Oktober 2025: untuk setiap pesanan yang <code>order_ts</code>-nya di Oktober 2025, ambil versi dengan <code>updated_at</code> terbesar dari gabungan <code>app.orders</code> dan <code>raw.orders_batch2</code>, lalu ganti semua baris Oktober di <code>dw.fact_order</code> dengan versi-versi itu (kolom diisi seperti soal watermark). Jangan ubah <code>etl.load_watermark</code>, dan jangan muat pesanan November. Tulis backfill-nya <b>dua kali</b> berturut-turut.",
      solution: `${BACKFILL_OCT}\n\n${BACKFILL_OCT}`, verify: VERIFY_FACT,
      why: "DELETE rentang Oktober lalu INSERT versi terbaru per pesanan membuat 630 pesanan Oktober tanpa baris dobel; putaran kedua menghapus dan mengisi ulang baris yang sama. Watermark tetap 2025-10-31 23:20:33, karena backfill ditentukan dengan rentang tanggal, bukan dengan watermark. Upsert dari sumber yang sama juga benar.",
      hint: "delete from dw.fact_order where order_date_key between 20251001 and 20251031; lalu insert into dw.fact_order (…) with semua_versi as (… union all …), terbaru as (… row_number() …) select … from terbaru as v left join dw.dim_customer … where v.urutan = 1;" },
    { id: "model-05-13", kind: "fix", setup: BASE,
      prompt: "Load bertahap ini seharusnya memuat semua baris baru dan berubah dari <code>raw.orders_batch2</code> ke <code>dw.fact_order</code>, lalu menampilkan jumlah pesanan Oktober 2025 per status. Ternyata koreksi status dan data terlambat bulan Oktober tidak masuk. Perbaiki.",
      start: `insert into dw.fact_order (order_id, customer_sk, order_date_key, channel, status, shipping_fee, source_updated_at)\nselect b.order_id, coalesce(d.customer_sk, -1), to_char(b.order_ts, 'YYYYMMDD')::integer,\n       b.channel, b.status, b.shipping_fee, b.updated_at\nfrom raw.orders_batch2 as b\n${LOOKUP}\nwhere b.order_ts >= (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order')\non conflict (order_id) do update\nset status = excluded.status, source_updated_at = excluded.source_updated_at;\n\nselect status, count(*) as pesanan\nfrom dw.fact_order\nwhere order_date_key between 20251001 and 20251031\ngroup by status\norder by status;`,
      solution: `insert into dw.fact_order (order_id, customer_sk, order_date_key, channel, status, shipping_fee, source_updated_at)\nselect b.order_id, coalesce(d.customer_sk, -1), to_char(b.order_ts, 'YYYYMMDD')::integer,\n       b.channel, b.status, b.shipping_fee, b.updated_at\nfrom raw.orders_batch2 as b\n${LOOKUP}\nwhere b.updated_at >= (select last_loaded_at from etl.load_watermark where table_name = 'dw.fact_order')\non conflict (order_id) do update\nset status = excluded.status, source_updated_at = excluded.source_updated_at;\n\nselect status, count(*) as pesanan\nfrom dw.fact_order\nwhere order_date_key between 20251001 and 20251031\ngroup by status\norder by status;`,
      why: "Watermark diisi dari updated_at, tetapi syaratnya membandingkannya dengan order_ts. Tanggal pesanan 75 koreksi dan 40 data terlambat semuanya sebelum watermark, jadi 115 baris itu terlewat. Bandingkan updated_at dengan watermark.", hint: "Kolom sumber mana yang berisi waktu perubahan, dan kolom mana yang berisi tanggal pesanan?" },
    { id: "model-05-14", kind: "number", prompt: "Setelah data terlambat dari <code>raw.orders_batch2</code> ikut dihitung, berapa pesanan berbeda lewat channel <code>web</code> yang dipesan di bulan Oktober 2025 (dari <code>app.orders</code> dan <code>raw.orders_batch2</code>)?",
      answerSql: "select count(*) from (select order_id from app.orders where channel = 'web' and order_ts >= '2025-10-01' and order_ts < '2025-11-01' union select order_id from raw.orders_batch2 where channel = 'web' and order_ts >= '2025-10-01' and order_ts < '2025-11-01') as x",
      why: "UNION membuang nomor yang muncul di kedua tabel, jadi setiap pesanan dihitung sekali: select count(*) from (select order_id from app.orders where channel = 'web' and order_ts >= '2025-10-01' and order_ts < '2025-11-01' union select order_id from raw.orders_batch2 where channel = 'web' and order_ts >= '2025-10-01' and order_ts < '2025-11-01') as x. Hasilnya 225: 214 pesanan yang sudah ada ditambah 11 yang datang terlambat.", hint: "Ambil nomor pesanan web bulan Oktober dari kedua tabel, gabungkan dengan UNION (bukan UNION ALL), lalu hitung." },
    { id: "model-05-15", kind: "explain", level: "wawancara", prompt: "Pertanyaan wawancara: bagaimana kamu memastikan pipeline load bertahap aman diulang? Bahas watermark, koreksi, data terlambat, dan apa yang terjadi kalau proses gagal di tengah jalan.",
      model: "Saya menguji setiap langkah dengan menjalankannya dua kali dan membandingkan hasilnya. Watermark saya simpan di tabel sendiri, berisi waktu perubahan terbesar yang sudah dimuat, bukan tanggal kejadian, karena tanggal kejadian melewatkan koreksi dan data terlambat. Syaratnya >= supaya baris dengan waktu yang sama tidak terlewat, dan karena itu pemuatannya upsert (MERGE atau ON CONFLICT DO UPDATE) dengan kunci yang dijaga primary key, supaya baris yang terbaca ulang tidak dobel. Koreksi hanya menimpa kalau versinya lebih baru, dan sebelum MERGE saya ambil satu versi terbaru per kunci. Muat data dan geser watermark terjadi dalam satu transaksi, jadi kalau gagal di tengah, semuanya batal dan watermark tidak maju. Mart per periode saya isi ulang dengan delete-insert dalam satu transaksi, sehingga data terlambat yang jatuh ke bulan lalu ikut memperbarui laporannya. Untuk memperbaiki rentang lama, saya backfill berdasarkan rentang tanggal tanpa menyentuh watermark. Terakhir, dimensi dimuat sebelum fakta supaya fakta tidak menunjuk ke kunci -1.",
      hint: "Sebut kolom watermark, > atau >=, upsert dengan pemeriksaan versi, transaksi, delete-insert, backfill, dan urutan dimensi-fakta." },
    { id: "model-05-16", kind: "number", prompt: "Watermark berisi 2025-11-03 00:00:00 dan jarak mundurnya 1 hari. Berapa baris <code>raw.orders_batch2</code> yang terbaca?",
      answerSql: "select count(*) from raw.orders_batch2 where updated_at >= timestamp '2025-11-03 00:00:00' - interval '1 day'",
      why: "Syaratnya updated_at >= timestamp '2025-11-03 00:00:00' - interval '1 day', yaitu sejak 2 November pukul 00:00. Watermark yang tersimpan tidak berubah, hanya batas bacanya yang mundur.", hint: "Kurangi watermark dengan interval '1 day' di dalam WHERE." },
    { id: "model-05-17", kind: "sql", setup: `${BASE}\ncreate schema latihan;\ncreate table latihan.kunci_sumber as select order_id from app.orders where order_id not in (104490, 104492, 111111);`,
      prompt: "<code>latihan.kunci_sumber</code> berisi daftar lengkap nomor pesanan yang masih ada di aplikasi. Tampilkan <code>order_id</code> di <code>dw.fact_order</code> yang sudah tidak ada di daftar itu.",
      solution: "select f.order_id from dw.fact_order as f where not exists (select 1 from latihan.kunci_sumber as k where k.order_id = f.order_id)",
      why: "NOT EXISTS menyisakan nomor fakta tanpa pasangan di daftar kunci: tiga pesanan. Cara ini benar hanya karena daftarnya lengkap.", hint: "Cari yang tidak punya pasangan." },
    { id: "model-05-18", kind: "choice", prompt: "Tabel tujuan memakai soft delete lewat kolom <code>is_deleted</code>. Laporan jumlah pesanan tiba-tiba lebih besar daripada di aplikasi. Apa dugaan pertama yang paling masuk akal?",
      options: ["Query laporannya tidak menyaring <code>where not is_deleted</code>", "Watermark-nya memakai <code>&gt;=</code> sehingga baris terhitung dua kali", "Primary key di tabel fakta tidak berlaku untuk baris bertanda", "Jarak mundur watermark membuat pesanan lama dibuat ulang"], answer: 0,
      why: "Baris bertanda terhapus tetap ada di tabel, jadi harus disaring. Pembacaan ulang karena >= atau jarak mundur ditimpa oleh upsert, dan primary key berlaku untuk semua baris.", hint: "Apa yang berbeda antara isi tabel dan isi aplikasi?" },
    { id: "model-05-19", kind: "build", level: "menengah", setup: CDC_SETUP,
      prompt: "<code>latihan.pesanan</code> (<code>order_id</code> kunci utama, <code>status</code>) berisi delapan pesanan. <code>latihan.perubahan</code> berisi <code>urutan</code>, <code>operasi</code> (I, U, D), <code>order_id</code>, <code>status</code>. Terapkan perubahan <b>terakhir</b> per <code>order_id</code> ke <code>latihan.pesanan</code> dengan satu MERGE. Tulis MERGE-nya <b>dua kali</b>.",
      solution: `${CDC_MERGE}\n\n${CDC_MERGE}`, verify: "select order_id, status from latihan.pesanan",
      why: "ROW_NUMBER yang diurutkan dari urutan terbesar menyisakan satu perubahan per nomor. D menghapus, selain itu ubah atau tambah, dan D untuk nomor yang belum pernah dimuat tidak menambah apa pun.", hint: "row_number() over (partition by order_id order by urutan desc), lalu tiga cabang WHEN." },
    { id: "model-05-20", kind: "sql", setup: `${KONTROL_SETUP}\n${KONTROL_LOAD}`,
      prompt: "Tabel <code>etl.load_log</code> (<code>run_no</code>, <code>job_name</code>, <code>rows_loaded</code>) berisi catatan jalan. Tampilkan <code>job_name</code>, jumlah jalannya, dan total baris yang dimuat.",
      solution: "select job_name, count(*) as jalan, sum(rows_loaded) as baris from etl.load_log group by job_name",
      why: "Satu baris catatan per jalan, jadi COUNT menghitung jalan dan SUM menjumlahkan barisnya. Angka seperti ini dipantau untuk menemukan malam yang janggal.", hint: "group by job_name" },
  ];
