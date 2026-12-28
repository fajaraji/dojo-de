// Soal bab model-09 (Data Vault). Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
// Perintah pembuat dan pemuat tabel vault juga diekspor dari sini, supaya contoh di bab dan soal memakai SQL yang sama.

export const HK = (k) => `md5(upper(trim(${k}::text)))`;
export const HK_LINK = (a, b) => `md5(upper(trim(${a}::text)) || '||' || upper(trim(${b}::text)))`;
export const DIFF_CRM = `md5(concat_ws('||',
         coalesce(trim(full_name), '^^'), coalesce(trim(email), '^^'),
         coalesce(city_id::text, '^^'), coalesce(segment, '^^')))`;
export const DIFF_ORDER = `md5(concat_ws('||',
         coalesce(order_ts::text, '^^'), coalesce(channel, '^^'),
         coalesce(status, '^^'), coalesce(shipping_fee::text, '^^')))`;

export const DDL_HUB = `create schema dv;
create table dv.hub_customer (
  customer_hk   text primary key,
  customer_id   integer not null unique,
  load_date     timestamp not null,
  record_source text not null
);
create table dv.hub_order (
  order_hk      text primary key,
  order_id      integer not null unique,
  load_date     timestamp not null,
  record_source text not null
);`;

// potret bulanan CRM: pelanggan masuk hub pada potret pertama yang memuatnya
export const LOAD_HUB_CUSTOMER = `insert into dv.hub_customer (customer_hk, customer_id, load_date, record_source)
select ${HK("customer_id")}, customer_id, min(snapshot_date), 'raw.customer_snapshot'
from raw.customer_snapshot
where not exists (
  select 1 from dv.hub_customer as h where h.customer_id = customer_snapshot.customer_id
)
group by customer_id;`;

export const LOAD_HUB_CUSTOMER_APP = `insert into dv.hub_customer (customer_hk, customer_id, load_date, record_source)
select ${HK("c.customer_id")}, c.customer_id, timestamp '2025-10-31 23:00', 'app.customers'
from app.customers as c
where not exists (
  select 1 from dv.hub_customer as h where h.customer_id = c.customer_id
);`;

export const LOAD_HUB_ORDER = `insert into dv.hub_order (order_hk, order_id, load_date, record_source)
select ${HK("o.order_id")}, o.order_id, timestamp '2025-10-31 23:00', 'app.orders'
from app.orders as o
where not exists (
  select 1 from dv.hub_order as h where h.order_id = o.order_id
);`;

export const HUBS = `${DDL_HUB}\n${LOAD_HUB_CUSTOMER}\n${LOAD_HUB_CUSTOMER_APP}\n${LOAD_HUB_ORDER}`;

export const DDL_LINK = `create table dv.link_order_customer (
  order_customer_hk text primary key,
  order_hk          text not null references dv.hub_order,
  customer_hk       text not null references dv.hub_customer,
  load_date         timestamp not null,
  record_source     text not null
);`;

export const LOAD_LINK = `insert into dv.link_order_customer
select ${HK_LINK("o.order_id", "o.customer_id")},
       ${HK("o.order_id")},
       ${HK("o.customer_id")},
       timestamp '2025-10-31 23:00', 'app.orders'
from app.orders as o
where not exists (
  select 1 from dv.link_order_customer as l
  where l.order_customer_hk = ${HK_LINK("o.order_id", "o.customer_id")}
);`;

export const LINKS = `${HUBS}\n${DDL_LINK}\n${LOAD_LINK}`;

export const DDL_SAT_CRM = `create table dv.sat_customer_crm (
  customer_hk   text not null references dv.hub_customer,
  load_date     timestamp not null,
  hashdiff      text not null,
  full_name     text,
  email         text,
  city_id       integer,
  segment       text,
  record_source text not null,
  primary key (customer_hk, load_date)
);`;

// memuat banyak potret sekaligus: hanya baris pertama dan baris yang berbeda dari potret sebelumnya
export const HISTORY_CRM = (batas) => `insert into dv.sat_customer_crm
with potret as (
  select ${HK("customer_id")} as customer_hk,
         snapshot_date::timestamp as load_date,
         ${DIFF_CRM} as hashdiff,
         full_name, email, city_id, segment
  from raw.customer_snapshot
  where snapshot_date <= date '${batas}'
),
banding as (
  select *, lag(hashdiff) over (partition by customer_hk order by load_date) as hashdiff_lama
  from potret
)
select customer_hk, load_date, hashdiff, full_name, email, city_id, segment, 'raw.customer_snapshot'
from banding
where hashdiff_lama is distinct from hashdiff;`;

// memuat satu potret: dibandingkan dengan baris terakhir sampai tanggal potret itu
export const BATCH_CRM = (tgl) => `insert into dv.sat_customer_crm
with masuk as (
  select ${HK("customer_id")} as customer_hk,
         snapshot_date::timestamp as load_date,
         ${DIFF_CRM} as hashdiff,
         full_name, email, city_id, segment
  from raw.customer_snapshot
  where snapshot_date = date '${tgl}'
),
terakhir as (
  select distinct on (customer_hk) customer_hk, hashdiff
  from dv.sat_customer_crm
  where load_date <= date '${tgl}'
  order by customer_hk, load_date desc
)
select m.customer_hk, m.load_date, m.hashdiff, m.full_name, m.email, m.city_id, m.segment,
       'raw.customer_snapshot'
from masuk as m
left join terakhir as t on t.customer_hk = m.customer_hk
where t.hashdiff is distinct from m.hashdiff;`;

export const DDL_SAT_APP = `create table dv.sat_customer_app (
  customer_hk   text not null references dv.hub_customer,
  load_date     timestamp not null,
  hashdiff      text not null,
  phone         text,
  signup_date   date,
  record_source text not null,
  primary key (customer_hk, load_date)
);
create table dv.sat_order_app (
  order_hk      text not null references dv.hub_order,
  load_date     timestamp not null,
  hashdiff      text not null,
  order_ts      timestamp,
  channel       text,
  status        text,
  shipping_fee  numeric,
  record_source text not null,
  primary key (order_hk, load_date)
);`;

export const LOAD_SAT_APP = `insert into dv.sat_customer_app
select ${HK("customer_id")}, timestamp '2025-10-31 23:00',
       md5(concat_ws('||', coalesce(trim(phone), '^^'), coalesce(signup_date::text, '^^'))),
       phone, signup_date, 'app.customers'
from app.customers;
insert into dv.sat_order_app
select ${HK("order_id")}, timestamp '2025-10-31 23:00',
       ${DIFF_ORDER},
       order_ts, channel, status, shipping_fee, 'app.orders'
from app.orders;`;

export const SATS = `${LINKS}\n${DDL_SAT_CRM}\n${HISTORY_CRM("2025-10-31")}\n${DDL_SAT_APP}\n${LOAD_SAT_APP}`;

// kiriman susulan: hub, link, satellite
export const BATCH2_HUB = `insert into dv.hub_order (order_hk, order_id, load_date, record_source)
select ${HK("b.order_id")}, b.order_id, timestamp '2025-11-08 06:00', 'raw.orders_batch2'
from raw.orders_batch2 as b
where not exists (
  select 1 from dv.hub_order as h where h.order_id = b.order_id
);`;
export const BATCH2_LINK = `insert into dv.link_order_customer
select ${HK_LINK("b.order_id", "b.customer_id")},
       ${HK("b.order_id")},
       ${HK("b.customer_id")},
       timestamp '2025-11-08 06:00', 'raw.orders_batch2'
from raw.orders_batch2 as b
where not exists (
  select 1 from dv.link_order_customer as l
  where l.order_customer_hk = ${HK_LINK("b.order_id", "b.customer_id")}
);`;
export const BATCH2_SAT = `insert into dv.sat_order_app
with masuk as (
  select ${HK("order_id")} as order_hk,
         ${DIFF_ORDER} as hashdiff,
         order_ts, channel, status, shipping_fee
  from raw.orders_batch2
),
terakhir as (
  select distinct on (order_hk) order_hk, hashdiff
  from dv.sat_order_app
  where load_date <= timestamp '2025-11-08 06:00'
  order by order_hk, load_date desc
)
select m.order_hk, timestamp '2025-11-08 06:00', m.hashdiff,
       m.order_ts, m.channel, m.status, m.shipping_fee, 'raw.orders_batch2'
from masuk as m
left join terakhir as t on t.order_hk = m.order_hk
where t.hashdiff is distinct from m.hashdiff;`;
export const BATCH2 = `${BATCH2_HUB}\n${BATCH2_LINK}\n${BATCH2_SAT}`;
export const VAULT = `${SATS}\n${BATCH2}`;

export const DDL_VOUCHER = `create table dv.sat_order_voucher (
  order_hk      text not null references dv.hub_order,
  load_date     timestamp not null,
  hashdiff      text not null,
  voucher_code  text,
  record_source text not null,
  primary key (order_hk, load_date)
);`;
export const LOAD_VOUCHER = `insert into dv.sat_order_voucher
select ${HK("order_id")}, timestamp '2025-10-31 23:00', md5(upper(trim(voucher_code))),
       voucher_code, 'app.orders'
from app.orders
where voucher_code is not null;`;

// baris pesanan: hub produk, link pesanan-produk, satellite di link
export const LINES = `create table dv.hub_product (
  product_hk    text primary key,
  product_id    integer not null unique,
  load_date     timestamp not null,
  record_source text not null
);
insert into dv.hub_product
select ${HK("product_id")}, product_id, timestamp '2025-10-31 23:00', 'app.products'
from app.products;
create table dv.link_order_product (
  order_product_hk text primary key,
  order_hk         text not null references dv.hub_order,
  product_hk       text not null references dv.hub_product,
  load_date        timestamp not null,
  record_source    text not null
);
insert into dv.link_order_product
select ${HK_LINK("order_id", "product_id")}, ${HK("order_id")}, ${HK("product_id")},
       timestamp '2025-10-31 23:00', 'app.order_items'
from app.order_items;
create table dv.sat_order_line (
  order_product_hk text not null references dv.link_order_product,
  load_date        timestamp not null,
  hashdiff         text not null,
  line_no          integer,
  qty              integer,
  unit_price       numeric,
  discount         numeric,
  record_source    text not null,
  primary key (order_product_hk, load_date)
);
insert into dv.sat_order_line
select ${HK_LINK("order_id", "product_id")}, timestamp '2025-10-31 23:00',
       md5(concat_ws('||', line_no::text, qty::text, unit_price::text, discount::text)),
       line_no, qty, unit_price, discount, 'app.order_items'
from app.order_items;`;

export const PIT = `create table dv.pit_customer as
with tanggal (as_of_date) as (
  values (timestamp '2025-08-31'), (timestamp '2025-09-30'), (timestamp '2025-10-31 23:59')
)
select h.customer_hk, t.as_of_date,
       (select max(s.load_date) from dv.sat_customer_crm as s
        where s.customer_hk = h.customer_hk and s.load_date <= t.as_of_date) as crm_load_date,
       (select max(a.load_date) from dv.sat_customer_app as a
        where a.customer_hk = h.customer_hk and a.load_date <= t.as_of_date) as app_load_date
from dv.hub_customer as h
cross join tanggal as t
where h.load_date <= t.as_of_date;`;

export const BRIDGE = `create table dv.bridge_customer_product as
select timestamp '2025-10-31 23:59' as as_of_date,
       loc.customer_hk, loc.order_customer_hk, loc.order_hk,
       lop.order_product_hk, lop.product_hk
from dv.link_order_customer as loc
join dv.link_order_product as lop on lop.order_hk = loc.order_hk
where loc.load_date <= timestamp '2025-10-31 23:59'
  and lop.load_date <= timestamp '2025-10-31 23:59';`;

export const DIM_VIEW = `create schema mart;
create view mart.dim_customer as
select s.customer_hk || '-' || to_char(s.load_date, 'YYYYMMDD') as customer_key,
       h.customer_id, s.full_name, s.city_id, s.segment,
       case when lag(s.load_date) over w is null then date '1900-01-01'
            else s.load_date::date end as valid_from,
       coalesce(lead(s.load_date) over w, timestamp '9999-12-31')::date as valid_to
from dv.sat_customer_crm as s
join dv.hub_customer as h on h.customer_hk = s.customer_hk
window w as (partition by s.customer_hk order by s.load_date);`;

export const FACT_VIEW = `create view mart.fact_order_line as
with pesanan as (
  select distinct on (order_hk) order_hk, order_ts, status
  from dv.sat_order_app
  order by order_hk, load_date desc
)
select ho.order_id, sl.line_no, hp.product_id, d.customer_key, p.order_ts::date as order_date,
       p.status, sl.qty, sl.qty * sl.unit_price - sl.discount as net_amount
from dv.link_order_product as lop
join dv.sat_order_line as sl on sl.order_product_hk = lop.order_product_hk
join dv.hub_order as ho on ho.order_hk = lop.order_hk
join dv.hub_product as hp on hp.product_hk = lop.product_hk
join pesanan as p on p.order_hk = lop.order_hk
join dv.link_order_customer as loc on loc.order_hk = lop.order_hk
join dv.hub_customer as hc on hc.customer_hk = loc.customer_hk
join mart.dim_customer as d
  on d.customer_id = hc.customer_id
 and p.order_ts::date >= d.valid_from
 and p.order_ts::date < d.valid_to;`;

// Tanpa statistik, perencana salah menebak dan soal di atas view fakta berjalan puluhan detik.
export const STATISTIK = `analyze dv.hub_customer, dv.hub_order, dv.hub_product,
        dv.link_order_customer, dv.link_order_product,
        dv.sat_customer_crm, dv.sat_order_app, dv.sat_order_line;`;
export const STAR = `${VAULT}\n${LINES}\n${STATISTIK}\n${DIM_VIEW}\n${FACT_VIEW}`;

export const drills = [
  { id: "model-09-01", kind: "match", prompt: "Pasangkan setiap isi dengan jenis tabel Data Vault.",
    rows: ["Daftar semua nomor produk yang pernah terlihat", "Harga satuan dan potongan di satu baris pesanan, beserta riwayatnya", "Catatan bahwa pesanan 104490 memuat produk tertentu"],
    choices: ["Hub", "Link", "Satellite"], answer: [0, 2, 1],
    why: "Daftar kunci adalah hub, keterangan beserta riwayat adalah satellite, dan hubungan antar kunci adalah link.", hint: "Tanyakan: daftar benda, hubungan, atau keterangan?" },
  { id: "model-09-02", kind: "choice", prompt: "Kolom mana yang paling lemah sebagai business key pelanggan di TokoKita?",
    options: ["customer_id", "email", "Gabungan penanda sumber dan customer_id", "Nomor anggota yang tidak pernah berganti"], answer: 1,
    why: "Email bisa berganti (46 perubahan di potret bulanan). Kunci harus stabil.", hint: "Mana yang boleh diganti pemiliknya?" },
  { id: "model-09-03", kind: "number", prompt: "Dengan <code>upper(trim(...))</code> sebelum di-hash, berapa nilai hash berbeda yang dihasilkan tiga teks <code>'tk-1'</code>, <code>' TK-1 '</code>, dan <code>'TK-1'</code>?",
    answerSql: "select count(distinct md5(upper(trim(x)))) from (values ('tk-1'), (' TK-1 '), ('TK-1')) as t(x)",
    why: "Ketiganya dirapikan menjadi TK-1, jadi satu hash.", hint: "Rapikan dulu masing-masing, lalu bandingkan." },
  { id: "model-09-04", kind: "multi", prompt: "Mana saja yang harus sama di semua pemuat supaya hash key cocok?",
    options: ["Fungsi hash, misalnya md5", "Cara merapikan teks (spasi dan huruf besar)", "Pemisah antar kolom kunci gabungan", "Jam pemuatan dijalankan", "Nama skema tempat tabel berada"], answer: [0, 1, 2],
    why: "Hash bergantung pada fungsi dan teks masukan. Jam dan nama skema tidak ikut di-hash.", hint: "Apa saja yang mengubah teks masukan atau hitungannya?" },
  { id: "model-09-05", kind: "sql", level: "menengah", setup: HUBS, prompt: "Vault sudah berisi hub. Tampilkan <code>record_source</code> dan jumlah barisnya di <code>dv.hub_order</code>.",
    solution: "select record_source, count(*) as jumlah from dv.hub_order group by record_source", why: "Semua pesanan di hub datang dari app.orders, karena kiriman susulan belum dimuat.", hint: "group by record_source." },
  { id: "model-09-06", kind: "build", setup: `${DDL_HUB}\ncreate table dv.hub_product (product_hk text primary key, product_id integer not null unique, load_date timestamp not null, record_source text not null);`,
    prompt: "Tabel <code>dv.hub_product</code> (kosong) sudah dibuat. Muat dari <code>app.products</code> dengan satu INSERT yang aman diulang: hash key <code>md5(upper(trim(product_id::text)))</code>, load date <code>timestamp '2025-10-31 23:00'</code>, record source <code>'app.products'</code>.",
    start: "insert into dv.hub_product\nselect …\nfrom app.products as p\nwhere not exists (…);",
    solution: `insert into dv.hub_product\nselect ${HK("p.product_id")}, p.product_id, timestamp '2025-10-31 23:00', 'app.products'\nfrom app.products as p\nwhere not exists (select 1 from dv.hub_product as h where h.product_id = p.product_id);`,
    verify: "select product_hk, product_id, load_date, record_source from dv.hub_product",
    why: "NOT EXISTS membuat perintah bisa diulang tanpa gagal di PRIMARY KEY.", hint: "Sama seperti pemuat hub pesanan: hitung hash, lalu saring yang belum ada." },
  { id: "model-09-07", kind: "sql", level: "menengah", setup: LINKS, prompt: "Vault berisi hub dan link. Tampilkan <code>order_id</code> dan <code>customer_id</code> untuk pesanan 104487 sampai 104494, hanya lewat tabel <code>dv</code>.",
    solution: "select o.order_id, c.customer_id from dv.link_order_customer as l join dv.hub_order as o on o.order_hk = l.order_hk join dv.hub_customer as c on c.customer_hk = l.customer_hk where o.order_id between 104487 and 104494",
    why: "Link di tengah, dua hub di sisinya.", hint: "Dua JOIN dari dv.link_order_customer." },
  { id: "model-09-08", kind: "yesno", prompt: "Tentang satellite pelanggan.", statements: ["Kunci utamanya gabungan hash key induk dan load date.", "Perubahan email menimpa baris lama.", "Satu hub boleh punya beberapa satellite."], answer: [true, false, true],
    why: "Satellite insert-only, jadi perubahan menjadi baris baru.", hint: "Ingat insert-only." },
  { id: "model-09-09", kind: "number", setup: SATS, prompt: "Vault berisi satellite pelanggan. Berapa pelanggan yang punya <b>lebih dari satu</b> baris di <code>dv.sat_customer_crm</code>?",
    answerSql: "select count(*) from (select customer_hk from dv.sat_customer_crm group by customer_hk having count(*) > 1) as t",
    why: "Kelompokkan per customer_hk, saring HAVING count(*) > 1, lalu hitung.", hint: "GROUP BY customer_hk, HAVING, lalu count dari hasilnya." },
  { id: "model-09-10", kind: "order", prompt: "Susun langkah pemuat satellite untuk satu potret bulanan. Tidak semua dipakai.",
    options: ["Ambil baris terakhir per kunci sampai tanggal potret", "Hitung hash key dan hashdiff dari potret baru", "Sisipkan yang hashdiff-nya beda atau belum ada", "Hapus baris satellite yang lama"], answer: [1, 0, 2],
    why: "Hitung dulu nilai barunya, ambil pembanding, sisipkan yang berbeda. Tidak ada penghapusan.", hint: "Apa yang dibandingkan dengan apa?" },
  { id: "model-09-11", kind: "sql", level: "menengah", setup: VAULT, prompt: "Vault sudah memuat kiriman susulan. Tampilkan <code>order_id</code> pesanan yang punya lebih dari satu baris di <code>dv.sat_order_app</code> (status berubah), urutkan menurut <code>order_id</code>, 5 pertama.",
    ordered: true,
    solution: "select h.order_id from dv.sat_order_app as s join dv.hub_order as h on h.order_hk = s.order_hk group by h.order_id having count(*) > 1 order by h.order_id limit 5",
    why: "Lebih dari satu baris satellite berarti ada perubahan yang tercatat.", hint: "group by h.order_id, having count(*) > 1, order by, limit 5." },
  { id: "model-09-12", kind: "build", level: "menengah",
    setup: `${VAULT}\ncreate table dv.sat_product (product_hk text not null, load_date timestamp not null, product_name text, brand text, record_source text not null, primary key (product_hk, load_date));\n${LINES}`,
    prompt: "Sumber menambah keterangan produk. Muat satellite <code>dv.sat_product</code> (sudah dibuat) dari <code>app.products</code>: hash key seperti hub produk, load date <code>timestamp '2025-10-31 23:00'</code>, record source <code>'app.products'</code>.",
    start: "insert into dv.sat_product\nselect …\nfrom app.products;",
    solution: `insert into dv.sat_product\nselect ${HK("product_id")}, timestamp '2025-10-31 23:00', product_name, brand, 'app.products'\nfrom app.products;`,
    verify: "select product_hk, load_date, product_name, brand, record_source from dv.sat_product",
    why: "Keterangan baru masuk tabel baru yang menempel ke hub lewat hash key. Hub tidak berubah.", hint: "Hash key dihitung dari product_id dengan cara yang sama." },
  { id: "model-09-13", kind: "sql", level: "menengah", setup: VAULT, prompt: "Tampilkan <code>email</code> dan <code>segment</code> pelanggan 1305 seperti keadaannya pada 31 Maret 2025, dari <code>dv.sat_customer_crm</code> (gabungkan dengan hub).",
    solution: "select s.email, s.segment from dv.sat_customer_crm as s join dv.hub_customer as h on h.customer_hk = s.customer_hk where h.customer_id = 1305 and s.load_date <= date '2025-03-31' order by s.load_date desc limit 1",
    why: "Ambil baris terakhir yang load date-nya tidak melewati tanggal itu.", hint: "where load_date <= ..., order by load_date desc, limit 1." },
  { id: "model-09-14", kind: "match", prompt: "Raw vault atau business vault?",
    rows: ["Status pesanan persis seperti dikirim sumber", "Penanda 'pelanggan bernilai tinggi' dari total belanja", "Tabel PIT untuk laporan akhir bulan"],
    choices: ["Raw vault", "Business vault"], answer: [0, 1, 1],
    why: "Raw vault hanya data menurut sumber. Aturan bisnis dan tabel bantu ada di business vault.", hint: "Ada keputusan bisnis atau tidak?" },
  { id: "model-09-15", kind: "choice", prompt: "Kapan tabel PIT paling berguna?",
    options: ["Hub dengan beberapa satellite yang berubah dengan laju berbeda", "Hub dengan satu satellite yang tidak pernah berubah", "Tabel fakta yang sudah berisi surrogate key", "Link yang tidak punya keterangan sama sekali"], answer: 0,
    why: "PIT menghemat pencarian baris berlaku di banyak satellite.", hint: "Kapan mencari baris yang berlaku menjadi mahal?" },
  { id: "model-09-16", kind: "yesno", prompt: "Tentang bridge di Data Vault.", statements: ["Menyimpan kunci sepanjang jalur hub dan link.", "Menyimpan salinan semua kolom satellite.", "Bisa dibangun ulang dari raw vault."], answer: [true, false, true],
    why: "Bridge tabel bantu berisi kunci; ia bisa dibuat ulang kapan saja.", hint: "Apa beda bridge dan PIT?" },
  { id: "model-09-17", kind: "sql", level: "wawancara", setup: STAR, prompt: "Star schema sudah dibuat dari vault. Tampilkan <code>segment</code> (dari <code>mart.dim_customer</code>) dan jumlah <code>net_amount</code> hanya untuk baris <code>status = 'completed'</code> dari <code>mart.fact_order_line</code>.",
    solution: "select d.segment, sum(f.net_amount) as penjualan from mart.fact_order_line as f join mart.dim_customer as d on d.customer_key = f.customer_key where f.status = 'completed' group by d.segment",
    why: "Versi pelanggan yang dipakai adalah segmen saat memesan, lewat customer_key.", hint: "join lewat customer_key, where status = 'completed', group by segment." },
  { id: "model-09-18", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"Di Data Vault, bagaimana laporan mendapat angkanya, dan bagaimana kamu memastikan hasilnya benar?\"",
    model: "Laporan tidak membaca raw vault. Saya menurunkan information mart, biasanya star schema: dimensi SCD tipe 2 dari satellite (load date baris berikutnya menjadi akhir berlaku), dan tabel fakta dari link serta satellite link. Aturan bisnis ditaruh di business vault atau di mart, bukan di raw vault. PIT dan bridge dipakai kalau query terlalu berat. Untuk membuktikan benar, saya rekonsiliasi jumlah baris dan total nilai mart dengan sumber, seperti 28.495 baris dan total nilai barang yang sama, dan menelusuri beberapa angka ke record source dan load date-nya.",
    hint: "Sebut mart, PIT atau bridge, dan cara mencocokkan dengan sumber." },
  { id: "model-09-19", kind: "match", prompt: "Pasangkan kalimat dengan pendekatannya.",
    rows: ["Star schema per proses bisnis, berbagi dimensi", "Gudang pusat ternormalisasi, lalu data mart", "Kunci, hubungan, dan keterangan dipisah per tabel"],
    choices: ["Inmon", "Kimball", "Data Vault"], answer: [1, 0, 2],
    why: "Kimball langsung dimensional, Inmon lewat gudang ternormalisasi, Data Vault memakai hub, link, satellite.", hint: "Di mana bentuk dimensional muncul pertama kali?" },
  { id: "model-09-20", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"Kapan kamu tidak akan memakai Data Vault?\"",
    model: "Kalau sumbernya sedikit dan rapi, strukturnya jarang berubah, tim kecil, dan yang diminta laporan cepat. Data Vault menambah banyak tabel dan JOIN, dan tetap perlu mart dimensional untuk laporan, jadi biayanya tidak terbayar. Saya akan mempertimbangkannya kalau ada banyak sumber yang membawa konsep yang sama, kolomnya sering berubah, ada kebutuhan audit riwayat dan asal data, beberapa tim memuat bersamaan, dan ada otomatisasi pemuat. Untuk toko dengan satu aplikasi, saya mulai dengan star schema dan SCD.",
    hint: "Sebut kondisi yang membuatnya mahal dan kondisi yang akan mengubah keputusanmu." },
  { id: "model-09-21", kind: "choice", level: "wawancara", prompt: "Pemuat hub dan satellite dijalankan ulang setelah gagal di tengah jalan. Pemuatnya insert-only dengan pemeriksaan yang benar. Apa yang terjadi?",
    options: ["Baris yang sudah masuk dilewati, sisanya masuk", "Semua baris masuk sekali lagi", "Baris lama diperbarui dengan load date baru", "Pemuat gagal karena kunci sudah ada"], answer: 0,
    why: "NOT EXISTS dan perbandingan hashdiff melewati yang sudah ada, sehingga mengulang aman.", hint: "Apa yang diperiksa sebelum menyisipkan?" },
  { id: "model-09-22", kind: "choice", level: "wawancara", prompt: "Pemuat malam mengisi satellite dengan 5 juta baris di PostgreSQL. Jam 6 laporan yang biasanya 3 detik berjalan 20 menit. Jam 8 normal lagi, tanpa ada yang mengubah query, index, atau data. Apa yang diperiksa dulu?",
    options: ["Kapan statistik tabel itu terakhir diperbarui", "Apakah hash key pelanggan bertabrakan", "Apakah record source terisi di semua baris", "Apakah link-nya punya satellite"], answer: 0,
    why: "Sesudah pemuatan besar, statistik lama (atau belum ada) membuat perencana salah menebak jumlah baris. Autovacuum menjalankan ANALYZE belakangan, dan sesudah itu rencananya kembali baik. Obatnya: ANALYZE sebagai langkah terakhir pemuat.", hint: "Apa yang berubah dengan sendirinya antara jam 6 dan jam 8?" },
];
