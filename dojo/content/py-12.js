// Bab 12 Python (urutan menu: sesudah py-06): pandas 3. Padanan window function dan pivot SQL, lalu pekerjaan bentuk tabel.
// Klaim tentang pandas dibuktikan dengan menjalankannya (pandas 3.0 di Pyodide) atau dibaca di dokumentasi 3.0.
// Daftar klaim dan URL: docs/riset/2026-12-28-sumber-py-12.md.
// Kasus: laporan penjualan direktur yang dulu dibuat dengan SQL dipindahkan ke pipeline Python.
import { drills } from "./soal/py-12.js";

const SIAP = `import pandas as pd

orders = pd.read_csv("/data/app/orders.csv")
items = pd.read_csv("/data/app/order_items.csv")
items["nilai"] = items["qty"] * items["unit_price"] - items["discount"]
per_pesanan = items.groupby("order_id", as_index=False)["nilai"].sum()
pesanan = orders.merge(per_pesanan, on="order_id", validate="one_to_one")
sabtu = pesanan[pesanan["order_id"].between(104487, 104494)]
`;

const CTE = `with p as (
  select o.order_id, o.channel, o.status, o.order_ts, o.shipping_fee,
         sum(i.qty * i.unit_price - i.discount) as nilai
  from app.orders o
  join app.order_items i on i.order_id = o.order_id
  where o.order_id between 104487 and 104494
  group by o.order_id, o.channel, o.status, o.order_ts, o.shipping_fee
)`;

const HARIAN = `${SIAP}
pesanan["tanggal"] = pd.to_datetime(pesanan["order_ts"]).dt.normalize()
rentang = pesanan[pesanan["tanggal"].between("2024-09-14", "2024-09-22")]
harian = rentang.groupby("tanggal")["nilai"].sum()
`;

const SQL_HARIAN = `with h as (
  select o.order_ts::date as tanggal,
         sum(i.qty * i.unit_price - i.discount) as omzet
  from app.orders o
  join app.order_items i on i.order_id = o.order_id
  where o.order_ts >= '2024-09-14' and o.order_ts < '2024-09-23'
  group by o.order_ts::date
)`;

// Persiapan yang sudah ditampilkan di halaman pertama. Di contoh berikutnya dilipat, supaya yang tampak hanya baris yang diajarkan.
const SUDAH = "<code>pesanan</code> (semua pesanan dengan kolom <code>nilai</code>) dan <code>sabtu</code> (delapan pesanan 104487 sampai 104494), kode yang sama dengan contoh pertama bab ini";
const SUDAH_HARIAN = "<code>pesanan</code>, <code>sabtu</code>, dan <code>harian</code> (omzet per tanggal, 14 sampai 22 September 2024)";
const VIEW_P = CTE.replace("with p as", "create temp view p as") + ";";
const SUDAH_P = "view <code>p</code>, delapan pesanan yang sama dengan kolom <code>nilai</code>";
const VIEW_H = SQL_HARIAN.replace("with h as", "create temp view h as") + ";";
const SUDAH_H = "view <code>h</code>, omzet per tanggal yang sama";

export default {
  id: "py-12",
  part: "python",
  title: "pandas 3: peringkat, nilai sebelumnya, dan mengubah bentuk tabel",
  topik: "transform, rank, nlargest, idxmax, cumsum, shift, diff, pct_change, rolling, expanding, pivot_table, pivot, melt, stack, unstack, crosstab, cut, qcut, clip, apply, assign, pipe, explode, json_normalize, merge_asof",
  lead: "Laporan penjualan untuk direktur yang dulu kamu buat dengan window function dan pivot di SQL sekarang harus dibuat di dalam pipeline Python. Di bab ini kamu menulis padanan setiap bagiannya dengan pandas, lalu membuktikan angkanya sama.",
  minutes: 230,
  goals: [
    "Menaruh angka kelompok di setiap baris dengan <code>transform</code>, memberi peringkat dengan <code>rank</code>, dan mengambil juara per kelompok.",
    "Menghitung total berjalan, selisih dengan baris sebelumnya, dan rata-rata bergerak dengan <code>cumsum</code>, <code>shift</code>, <code>pct_change</code>, <code>rolling</code>, dan <code>expanding</code>.",
    "Mengubah bentuk tabel dengan <code>pivot_table</code>, <code>pivot</code>, <code>melt</code>, <code>stack</code>, <code>unstack</code>, dan <code>crosstab</code>, serta meratakan index bertingkat.",
    "Membuat kelompok nilai dengan <code>cut</code> dan <code>qcut</code>, meringkas sebaran dengan <code>quantile</code>, dan membatasi nilai ekstrem dengan <code>clip</code>.",
    "Memilih antara operasi kolom, <code>map</code>, dan <code>apply</code>, lalu merangkai langkah dengan <code>assign</code> dan <code>pipe</code>.",
    "Memecah data bersarang dengan <code>explode</code> dan <code>json_normalize</code>, mencari harga yang berlaku dengan <code>merge_asof</code>, dan mencocokkan dua sumber dengan <code>indicator</code> dan <code>validate</code>.",
  ],
  terms: [
    { term: "transform", def: "Cara menghitung per kelompok di pandas yang hasilnya sepanjang tabel asal, sehingga setiap baris mendapat angka kelompoknya. Mirip <code>SUM(...) OVER (PARTITION BY ...)</code>." },
    { term: "format lebar", def: "Bentuk tabel dengan satu kolom untuk setiap nilai, misalnya kolom android, ios, dan web. Enak dibaca orang." },
    { term: "format panjang", def: "Bentuk tabel dengan satu baris untuk setiap pengamatan, misalnya kolom channel dan omzet. Enak disaring, dikelompokkan, dan dimuat ke database." },
    { term: "index bertingkat", def: "Label baris atau kolom yang terdiri dari dua tingkat atau lebih, di pandas bernama <code>MultiIndex</code>." },
    { term: "method chaining", def: "Menulis beberapa langkah sebagai satu rangkaian metode, setiap langkah menerima tabel hasil langkah sebelumnya." },
    { term: "asof join", def: "Menggabung dua tabel dengan mencari baris terdekat menurut waktu, misalnya harga terakhir yang berlaku sebelum pesanan dibuat. Di pandas: <code>pd.merge_asof</code>." },
  ],
  introduces: ["py:import time"],
  sections: [
    {
      title: "Total channelnya diminta di setiap baris pesanan",
      topik: "groupby, transform",
      isi: [
        `<p>Direktur minta daftar pesanan hari Sabtu, 21 September 2024, dan di samping setiap pesanan ditulis berapa persen sumbangannya terhadap channelnya. Di SQL kamu menulis <code>sum(nilai) over (partition by channel)</code>. Skrip laporan yang baru membaca CSV, jadi hitungan itu harus ditulis di pandas.</p>
<p>Nilai satu pesanan tidak tersimpan di <code>orders</code>. Delapan baris kode pertama di contoh ini menghitungnya dulu dari <code>order_items</code> (<code>qty * unit_price - discount</code>), menempelkannya ke pesanan, lalu mengambil delapan pesanan hari itu (104487 sampai 104494) ke <code>sabtu</code> supaya hasilnya muat di layar. Di contoh berikutnya bagian ini sudah disiapkan, dan bisa kamu buka kalau lupa. <code>as_index=False</code> menyuruh <code>groupby</code> mempertahankan <code>order_id</code> sebagai kolom biasa, bukan label baris.</p>
<p><code>groupby(...)["nilai"].sum()</code> yang kamu kenal memberi <b>satu baris per kelompok</b>. Yang diminta sekarang adalah satu angka untuk <b>setiap baris</b>. Itu tugas <b>transform</b>.</p>`,
        { lang: "py", code: `${SIAP}
ringkas = sabtu.groupby("channel")["nilai"].sum()
per_baris = sabtu.groupby("channel")["nilai"].transform("sum")
print(len(ringkas), len(per_baris))

hasil = sabtu[["order_id", "channel", "nilai"]].copy()
hasil["total_channel"] = per_baris
hasil["persen"] = (hasil["nilai"] / hasil["total_channel"] * 100).round(1)
print(hasil.to_string(index=False))`, note: "Ringkasannya 3 baris, hasil transform 8 baris. Tiga pesanan android berbagi total 426600, dan persennya 26,2, 39,1, dan 34,7." },
        { judul: "Angka yang sama di SQL dan pandas", banding: [
          { nama: "SQL", sql: `${CTE}
select order_id, channel, nilai,
       sum(nilai) over (partition by channel) as total_channel,
       round(100.0 * nilai / sum(nilai) over (partition by channel), 1) as persen
from p
order by order_id`, t: "<p><code>OVER (PARTITION BY channel)</code> menghitung tanpa melipat baris.</p>" },
          { nama: "pandas", lang: "py", setup: SIAP, siap: SUDAH, code: `total = sabtu.groupby("channel")["nilai"].transform("sum")
persen = (sabtu["nilai"] / total * 100).round(1)
for nomor, p in zip(sabtu["order_id"], persen):
    print(nomor, p)`, t: "<p><code>transform(\"sum\")</code> adalah padanannya.</p>" },
        ] },
        `<p>Label baris hasil transform sama dengan label tabel asal, sehingga bisa langsung dijadikan kolom baru. Selain <code>"sum"</code>, nama yang sama dengan di <code>agg</code> bisa dipakai: <code>"mean"</code>, <code>"max"</code>, <code>"count"</code>, <code>"nunique"</code>.</p>
<aside class="jebak"><p>Menulis <code>sabtu["total"] = sabtu.groupby("channel")["nilai"].sum()</code> tidak error. Hasil ringkas berlabel android, ios, web, sedangkan baris <code>sabtu</code> berlabel angka. Tidak ada label yang cocok, jadi seluruh kolom berisi NaN.</p></aside>`,
      ],
      cek: {
        q: "Kamu ingin membuang pesanan yang nilainya di bawah rata-rata channelnya sendiri. Apa yang dipakai untuk mendapat rata-rata di setiap baris?",
        opsi: [
          { t: "<code>groupby(\"channel\")[\"nilai\"].transform(\"mean\")</code>", benar: true, kenapa: "Hasilnya sepanjang tabel, jadi bisa langsung dibandingkan baris per baris." },
          { t: "<code>groupby(\"channel\")[\"nilai\"].agg(\"mean\")</code>", kenapa: "Itu memberi satu angka per channel dengan label nama channel, tidak sejajar dengan barisnya." },
          { t: "<code>pesanan[\"nilai\"].mean()</code> saja", kenapa: "Itu rata-rata seluruh pesanan, bukan rata-rata channel masing-masing." },
        ],
      },
      latihan: ["py-12-01"],
    },
    {
      title: "Ongkirnya sama, siapa peringkat tiga?",
      topik: "rank, method, ascending, pct",
      isi: [
        `<p>Tim gudang minta peringkat ongkir delapan pesanan itu, dari yang termahal. Masalahnya, dua pesanan berongkir 12000 dan tiga berongkir 9000. Di SQL pilihannya <code>RANK</code>, <code>DENSE_RANK</code>, atau <code>ROW_NUMBER</code>. Di pandas semuanya satu metode, <code>rank</code>, dengan pilihan <code>method</code>.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `t = sabtu[["order_id", "shipping_fee"]].copy()
for m in ["min", "dense", "first", "average"]:
    t[m] = t["shipping_fee"].rank(method=m, ascending=False)
print(t.sort_values(["shipping_fee", "order_id"], ascending=[False, True]).to_string(index=False))`, note: "Lihat tiga baris 9000: <code>min</code> memberi 5, 5, 5; <code>dense</code> memberi 4, 4, 4; <code>first</code> memberi 5, 6, 7; <code>average</code> memberi 6, rata-rata dari posisi 5, 6, 7." },
        `<div class="tw"><table class="t"><tr><th>pandas</th><th>SQL</th><th>Nilai seri</th></tr>
<tr><td><code>method="min"</code></td><td><code>RANK()</code></td><td>Nomor sama, nomor berikutnya melompat</td></tr>
<tr><td><code>method="dense"</code></td><td><code>DENSE_RANK()</code></td><td>Nomor sama, tanpa lompatan</td></tr>
<tr><td><code>method="first"</code></td><td><code>ROW_NUMBER()</code></td><td>Nomor berbeda, menurut urutan baris di tabel</td></tr>
<tr><td><code>method="average"</code> (bawaan)</td><td>tidak ada padanan langsung</td><td>Rata-rata posisi, bisa berkoma</td></tr></table></div>
<p>Tiga hal yang sering keliru. Bawaannya <code>"average"</code>, bukan seperti <code>RANK</code>. Bawaannya juga <code>ascending=True</code>, jadi nilai terkecil mendapat 1. Hasilnya bertipe desimal. Ubah dengan <code>astype(int)</code> kalau memang harus bulat.</p>
<p>Peringkat per kelompok ditulis lewat <code>groupby</code>, padanan <code>PARTITION BY</code>:</p>`,
        { judul: "Peringkat nilai di dalam channel", banding: [
          { nama: "SQL", setup: VIEW_P, siap: SUDAH_P, sql: `select order_id, channel, nilai,
       rank() over (partition by channel order by nilai desc) as peringkat
from p
order by channel, peringkat`, t: "<p>Urutan ditulis di dalam <code>OVER</code>.</p>" },
          { nama: "pandas", lang: "py", setup: SIAP, siap: SUDAH, code: `t = sabtu[["order_id", "channel", "nilai"]].copy()
t["peringkat"] = t.groupby("channel")["nilai"].rank(method="min", ascending=False).astype(int)
print(t.sort_values(["channel", "peringkat"]).to_string(index=False))`, t: "<p>Urutan untuk peringkat ditentukan <code>ascending</code>. <code>sort_values</code> hanya mengatur tampilan.</p>" },
        ] },
        `<p><code>pct=True</code> mengubah peringkat menjadi pecahan antara 0 dan 1 (peringkat dibagi banyak baris). Dengan <code>method="max"</code>, hasilnya sama dengan <code>CUME_DIST</code>: bagian baris yang nilainya sama atau lebih kecil.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `print((sabtu["shipping_fee"].rank(method="max", pct=True)).tolist())`, note: "Pesanan berongkir 9000 mendapat 0,5: empat dari delapan pesanan berongkir 9000 atau kurang." },
      ],
      cek: {
        q: "Kamu butuh tiga nilai pesanan yang <b>berbeda</b> tertinggi, dan beberapa pesanan boleh berbagi nilai yang sama. <code>method</code> mana yang dipakai sebelum menyaring <code>peringkat &lt;= 3</code>?",
        opsi: [
          { t: "<code>\"dense\"</code>", benar: true, kenapa: "Nomor tidak melompat, jadi 1, 2, 3 selalu mewakili tiga nilai berbeda." },
          { t: "<code>\"min\"</code>", kenapa: "Nomor melompat setelah seri. Dua juara satu membuat tiga besar hanya berisi dua nilai." },
          { t: "<code>\"first\"</code>", kenapa: "Setiap baris mendapat nomor sendiri, jadi yang tersaring tiga baris, bukan tiga nilai." },
        ],
      },
      latihan: ["py-12-02", "py-12-03"],
    },
    {
      title: "Kirim juaranya saja",
      topik: "nlargest, nsmallest, idxmax, idxmin, groupby head",
      isi: [
        `<p>Tim pemasaran hanya mau pesanan terbesar: tiga teratas secara keseluruhan, dan satu juara untuk setiap channel. Peringkat lengkap tidak diperlukan.</p>
<p><code>nlargest(n, "kolom")</code> mengambil n baris dengan nilai terbesar, seperti <code>ORDER BY kolom DESC LIMIT n</code>. Kebalikannya <code>nsmallest</code>.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `kolom = ["order_id", "channel", "nilai"]
print(sabtu.nlargest(3, "nilai")[kolom].to_string(index=False))
print(sabtu.nsmallest(1, "shipping_fee")["order_id"].tolist())
print(sabtu.nlargest(3, "shipping_fee")["order_id"].tolist())
print(sabtu.nlargest(3, "shipping_fee", keep="all")["order_id"].tolist())`, note: "Peringkat tiga ongkir diperebutkan dua pesanan 12000. Bawaannya <code>keep=\"first\"</code> mengambil yang muncul lebih dulu (104487). <code>keep=\"all\"</code> mengambil keduanya, sehingga hasilnya 4 baris." },
        `<h3>Juara per kelompok</h3>
<p><code>idxmax()</code> memberi <b>label baris</b> tempat nilai terbesar berada, bukan nilainya dan bukan nomor pesanannya. Label itu lalu dipakai di <code>loc</code>. <code>idxmin()</code> untuk yang terkecil.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `label = sabtu.groupby("channel")["nilai"].idxmax()
print(label.tolist())
print(sabtu.loc[label, ["channel", "order_id", "nilai"]].to_string(index=False))`, note: "Angka pertama adalah label baris di tabel <code>pesanan</code>, bukan nomor pesanan. Juaranya 104489 (android), 104490 (ios), dan 104493 (web)." },
        `<p>Untuk dua atau tiga terbaik per kelompok, urutkan dulu, lalu ambil kepala setiap kelompok dengan <code>groupby(...).head(n)</code>. Ini padanan <code>row_number() ... &lt;= n</code>.</p>`,
        { judul: "Dua terbesar per channel", banding: [
          { nama: "SQL", setup: VIEW_P, siap: SUDAH_P, sql: `select channel, order_id, nilai
from (
  select p.*, row_number() over (partition by channel order by nilai desc, order_id) as rn
  from p
) x
where rn <= 2
order by channel, rn`, t: "<p>Nomori di subquery, saring di luar.</p>" },
          { nama: "pandas", lang: "py", setup: SIAP, siap: SUDAH, code: `urut = sabtu.sort_values(["channel", "nilai", "order_id"], ascending=[True, False, True])
print(urut.groupby("channel").head(2)[["channel", "order_id", "nilai"]].to_string(index=False))`, t: "<p>Urutkan, lalu <code>head(2)</code> per kelompok. ios hanya punya satu pesanan.</p>" },
        ] },
      ],
      cek: {
        q: "<code>pesanan[\"nilai\"].idxmax()</code> mencetak <code>8123</code>. Apa arti angka itu?",
        opsi: [
          { t: "Label baris tempat nilai terbesar berada", benar: true, kenapa: "Barisnya lalu diambil dengan pesanan.loc[8123]." },
          { t: "Nilai pesanan yang paling besar", kenapa: "Nilainya didapat dengan max(). idxmax memberi tempatnya." },
          { t: "Nomor pesanan yang paling besar", kenapa: "order_id adalah kolom biasa. Yang keluar label baris, yang bisa saja berbeda." },
        ],
      },
      latihan: ["py-12-04"],
    },
    {
      title: "Sudah berapa nilai pesanan sampai jam tiga sore?",
      topik: "cumsum, groupby cumsum",
      isi: [
        `<p>Tim penjualan memantau hari Sabtu dan ingin total yang bertambah setiap ada pesanan baru. Yang dijumlahkan nilai pesanan yang dibuat, termasuk yang kemudian batal atau diretur, jadi bukan uang yang diterima. Di SQL: <code>sum(nilai) over (order by order_ts)</code>. Di pandas: urutkan, lalu <code>cumsum()</code>, singkatan dari <i>cumulative sum</i> (jumlah yang menumpuk).</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `t = sabtu.sort_values(["order_ts", "order_id"])[["order_ts", "channel", "nilai"]].copy()
t["berjalan"] = t["nilai"].cumsum()
t["berjalan_channel"] = t.groupby("channel")["nilai"].cumsum()
print(t.to_string(index=False))`, note: "Sampai pesanan pukul 14.57 nilainya sudah 1827700. Baris terakhir 3061200, total kedelapan pesanan ini. Kolom kedua mulai dari nol lagi untuk setiap channel, seperti <code>PARTITION BY channel</code>." },
        `<p><code>cumsum</code> menjumlah menurut <b>urutan baris yang sekarang</b>. Ia tidak punya <code>ORDER BY</code> sendiri. Kalau lupa <code>sort_values</code>, angka akhirnya tetap benar tetapi angka di tengah mengikuti urutan berkas. Kerabatnya: <code>cummax</code> (terbesar sejauh ini), <code>cummin</code>, dan <code>cumcount</code> di <code>groupby</code> (nomor urut di dalam kelompok, mulai 0).</p>`,
        { judul: "Total berjalan per channel", banding: [
          { nama: "SQL", setup: VIEW_P, siap: SUDAH_P, sql: `select order_id, channel,
       sum(nilai) over (partition by channel order by order_ts, order_id) as berjalan
from p
order by order_ts, order_id`, t: "<p>Urutan menjadi bagian dari jendela.</p>" },
          { nama: "pandas", lang: "py", setup: SIAP, siap: SUDAH, code: `t = sabtu.sort_values(["order_ts", "order_id"])
berjalan = t.groupby("channel")["nilai"].cumsum()
urutan = t.groupby("channel").cumcount() + 1
for nomor, c, total, ke in zip(t["order_id"], t["channel"], berjalan, urutan):
    print(nomor, c, total, ke)`, t: "<p>Urutkan dulu, baru <code>cumsum</code>. Angka terakhir tiap baris adalah pesanan ke berapa di channel itu.</p>" },
        ] },
      ],
      cek: {
        q: "Total berjalanmu di baris terakhir cocok dengan total keuangan, tetapi angka di tengah tidak cocok dengan laporan SQL. Apa yang paling mungkin terlewat?",
        opsi: [
          { t: "Mengurutkan baris menurut waktu sebelum <code>cumsum</code>", benar: true, kenapa: "Jumlah seluruhnya tidak bergantung urutan, tetapi jumlah sebagian bergantung." },
          { t: "Menulis <code>cumsum</code> dua kali berturut-turut", kenapa: "Itu menumpuk tumpukan, sehingga baris terakhir pun ikut salah." },
          { t: "Mengubah kolom nilai menjadi teks dulu", kenapa: "Teks akan disambung, bukan dijumlahkan." },
        ],
      },
      latihan: ["py-12-05"],
    },
    {
      title: "Naik atau turun dibanding hari sebelumnya?",
      topik: "shift, diff, pct_change",
      isi: [
        `<p>Direktur melihat omzet Sabtu 7218400 dan bertanya, "Turun berapa dari Jumat?" Di SQL kamu memakai <code>LAG</code>. Di pandas ada tiga metode yang berkerabat.</p>
<p><code>shift(1)</code> menggeser nilai satu baris ke bawah, sehingga setiap baris melihat nilai baris sebelumnya (<code>LAG</code>). <code>shift(-1)</code> melihat baris sesudahnya (<code>LEAD</code>). <code>diff()</code> adalah nilai sekarang dikurangi yang sebelumnya. <code>pct_change()</code> adalah selisih itu dibagi nilai sebelumnya.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `pesanan["tanggal"] = pd.to_datetime(pesanan["order_ts"]).dt.normalize()
rentang = pesanan[pesanan["tanggal"].between("2024-09-14", "2024-09-22")]
harian = rentang.groupby("tanggal")["nilai"].sum()

t = pd.DataFrame({"omzet": harian})
t["kemarin"] = t["omzet"].shift(1)
t["selisih"] = t["omzet"].diff()
t["persen"] = (t["omzet"].pct_change() * 100).round(1)
print(t)`, note: "Sabtu 21 turun 1456600 dari Jumat, atau 16,8 persen. Baris pertama NaN karena tidak punya pendahulu, dan karena itu kolomnya menjadi desimal. <code>dt.normalize()</code> membuang jam, menyisakan tanggalnya." },
        { judul: "LAG dan shift", banding: [
          { nama: "SQL", sql: `${SQL_HARIAN}
select tanggal, omzet,
       lag(omzet) over (order by tanggal) as kemarin,
       omzet - lag(omzet) over (order by tanggal) as selisih
from h
order by tanggal`, t: "<p>Baris pertama NULL.</p>" },
          { nama: "pandas", lang: "py", setup: HARIAN, siap: SUDAH_HARIAN, code: `print(harian.shift(1))`, t: "<p>Baris pertama NaN, padanan NULL.</p>" },
        ] },
        `<p>Per kelompok, tulis lewat <code>groupby</code>. Contoh berikut mencari jeda antar pesanan di channel yang sama.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `t = sabtu.sort_values("order_ts")[["order_id", "channel"]].copy()
waktu = pd.to_datetime(sabtu.sort_values("order_ts")["order_ts"])
t["menit"] = (waktu.groupby(t["channel"]).diff().dt.total_seconds() / 60).round()
print(t.sort_values(["channel", "order_id"]).to_string(index=False))`, note: "Pesanan pertama setiap channel tidak punya jeda. Android: 104489 datang 120 menit sesudah 104487. <code>dt.total_seconds()</code> mengubah lama waktu menjadi detik." },
        `<aside class="jebak"><p><code>shift</code> menghitung <b>baris</b>, bukan hari. Kalau satu tanggal tidak ada di tabel, "kemarin" sebenarnya dua hari lalu. Periksa bahwa tanggalnya lengkap, atau lengkapi dulu dengan <code>harian.asfreq("D", fill_value=0)</code>, yang menambah baris untuk setiap tanggal yang hilang dan mengisinya dengan 0 ("D" berarti harian).</p></aside>
<p>Sejak pandas 3.0, <code>pct_change</code> tidak lagi mengisi nilai kosong diam-diam sebelum menghitung. Kalau data berlubang, hasil di sekitar lubang adalah NaN. Isi sendiri dengan <code>ffill()</code> (isi dengan nilai terakhir) kalau memang itu yang kamu maksud.</p>`,
      ],
      cek: {
        q: "Tabel omzet harian melompat dari 3 Mei ke 5 Mei karena 4 Mei tidak ada penjualan. Apa yang dihitung <code>diff()</code> di baris 5 Mei?",
        opsi: [
          { t: "Selisih dengan 3 Mei, baris sebelumnya", benar: true, kenapa: "diff hanya mengenal urutan baris. Lengkapi tanggalnya dulu kalau yang diminta selisih dengan hari sebelumnya." },
          { t: "Selisih dengan 4 Mei yang dianggap nol", kenapa: "pandas tidak menambah baris untuk tanggal yang tidak ada." },
          { t: "NaN, karena tanggalnya tidak berurutan", kenapa: "Tidak ada pemeriksaan tanggal. Angkanya keluar tanpa peringatan." },
        ],
      },
      latihan: ["py-12-06", "py-12-07"],
    },
    {
      title: "Grafiknya seperti gergaji",
      topik: "rolling, min_periods, expanding",
      isi: [
        `<p>Grafik omzet harian naik turun tajam, dan direktur minta garis yang lebih halus: rata-rata tiga hari terakhir. <code>rolling(3)</code> membuat jendela berisi baris sekarang dan dua baris sebelumnya, lalu <code>mean()</code> merata-ratakannya.</p>`,
        { judul: "Rata-rata bergerak tiga hari", banding: [
          { nama: "SQL", setup: VIEW_H, siap: SUDAH_H, sql: `select tanggal, omzet,
       round(avg(omzet) over (order by tanggal rows between 2 preceding and current row), 2) as rata3
from h
order by tanggal`, t: "<p>SQL merata-ratakan baris yang ada, juga di dua hari pertama.</p>" },
          { nama: "pandas", lang: "py", setup: HARIAN, siap: SUDAH_HARIAN, code: `t = pd.DataFrame({"omzet": harian})
t["rata3"] = t["omzet"].rolling(3).mean().round(2)
t["seperti_sql"] = t["omzet"].rolling(3, min_periods=1).mean().round(2)
print(t)`, t: "<p>Dua hari pertama kosong, kecuali <code>min_periods=1</code>.</p>" },
        ] },
        `<p>Untuk jendela berupa jumlah baris, <code>min_periods</code> (paling sedikit berapa nilai supaya hasil dihitung) bawaannya sama dengan lebar jendela. SQL tidak begitu, sehingga dua angka pertama berbeda. Selain <code>mean</code>, ada <code>sum</code>, <code>max</code>, <code>min</code>, <code>median</code>, dan <code>std</code>.</p>
<p>Jendela juga bisa selebar <b>waktu</b>: <code>rolling("3D")</code> berarti semua baris dalam 3 hari terakhir, berapa pun jumlahnya. Index harus bertipe tanggal dan terurut. Pada bentuk ini <code>min_periods</code> bawaannya 1.</p>`,
        { lang: "py", code: `import pandas as pd

s = pd.Series([10, 20, 60], index=pd.to_datetime(["2024-09-01", "2024-09-02", "2024-09-10"]))
print(s.rolling(2).sum())
print(s.rolling("3D").sum())`, note: "Pada 10 September, jendela 2 baris masih mengambil angka 2 September (80), sedangkan jendela 3 hari hanya berisi 60." },
        `<h3>Dari awal sampai baris ini</h3>
<p><code>expanding()</code> adalah jendela yang awalnya tetap di baris pertama dan ujungnya bergeser: padanan <code>ROWS UNBOUNDED PRECEDING</code>. <code>expanding().sum()</code> sama dengan <code>cumsum</code>. Gunanya terasa untuk hitungan yang tidak punya versi <code>cum</code>, misalnya rata-rata sejauh ini.</p>`,
        { lang: "py", setup: HARIAN, siap: SUDAH_HARIAN, code: `t = pd.DataFrame({"omzet": harian})
t["total"] = t["omzet"].expanding().sum()
t["rata_sejauh_ini"] = t["omzet"].expanding().mean().round()
print(t)`, note: "Total di 22 September adalah jumlah sembilan hari. <code>expanding</code> memberi angka desimal walau isinya bulat." },
      ],
      cek: {
        q: "Rata-rata bergerak 7 baris dibuat dengan <code>rolling(7).mean()</code>. Berapa baris di awal yang kosong kalau datanya tidak punya NaN?",
        opsi: [
          { t: "6 baris", benar: true, kenapa: "Baris ke-7 adalah yang pertama punya tujuh nilai." },
          { t: "7 baris", kenapa: "Baris ke-7 sudah lengkap, karena dirinya sendiri ikut dalam jendela." },
          { t: "Tidak ada", kenapa: "Itu terjadi kalau min_periods=1, atau seperti frame bawaan di SQL." },
        ],
      },
      latihan: ["py-12-08"],
    },
    {
      title: "Rapat minta satu kolom untuk setiap status",
      topik: "pivot_table, aggfunc, fill_value, margins",
      isi: [
        `<p>Untuk rapat, direktur mau tabel dengan channel di baris, status di kolom, dan total nilai di selnya. Di SQL kamu menulis <code>sum(nilai) filter (where status = '...')</code> satu per satu. <code>pivot_table</code> membuatnya sekaligus: <code>index</code> menjadi baris, <code>columns</code> menjadi kolom, <code>values</code> yang dihitung, <code>aggfunc</code> cara menghitungnya.</p>`,
        { judul: "Channel kali status", banding: [
          { nama: "SQL", setup: VIEW_P, siap: SUDAH_P, sql: `select channel,
       coalesce(sum(nilai) filter (where status = 'cancelled'), 0) as cancelled,
       coalesce(sum(nilai) filter (where status = 'completed'), 0) as completed,
       coalesce(sum(nilai) filter (where status = 'returned'), 0) as returned,
       sum(nilai) as total
from p
group by channel
order by channel`, t: "<p>Setiap kolom ditulis sendiri.</p>" },
          { nama: "pandas", lang: "py", setup: SIAP, siap: SUDAH, code: `tabel = sabtu.pivot_table(index="channel", columns="status", values="nilai",
                          aggfunc="sum", fill_value=0, margins=True, margins_name="total")
print(tabel)`, t: "<p>Kolom mengikuti isi data. <code>margins=True</code> menambah baris dan kolom total.</p>" },
        ] },
        `<p>Hasilnya berbentuk <b>format lebar</b>. <code>fill_value=0</code> mengisi pasangan yang tidak ada datanya, misalnya ios yang dibatalkan. Tanpa itu selnya NaN dan seluruh kolom menjadi desimal.</p>
<aside class="jebak"><p>Bawaan <code>aggfunc</code> adalah <code>"mean"</code>, rata-rata. Kalau lupa menulisnya, tabel tetap tampil rapi tetapi berisi rata-rata.</p></aside>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `print(sabtu.pivot_table(index="channel", columns="status", values="nilai"))`, note: "android completed 139350, yaitu rata-rata dari 111800 dan 166900, bukan totalnya 278700." },
        `<p><code>aggfunc</code> juga menerima list, misalnya <code>["sum", "count"]</code>, dan <code>index</code> atau <code>columns</code> menerima list nama kolom. Keduanya menghasilkan label bertingkat, yang dibahas beberapa halaman lagi. Kategori yang tidak muncul di data tidak mendapat kolom: minggu tanpa retur menghasilkan tabel tanpa kolom <code>returned</code>, dan kode yang membaca kolom itu gagal. <code>reindex(columns=[...], fill_value=0)</code> memaksa daftar kolomnya tetap.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `tabel = sabtu.pivot_table(index="channel", columns="status", values="nilai", aggfunc="sum")
tetap = tabel.reindex(columns=["completed", "returned", "shipped"], fill_value=0)
print(tetap.fillna(0).astype(int))`, note: "Kolom <code>shipped</code> tidak ada di data hari itu, tetapi tetap muncul berisi 0. <code>cancelled</code> tidak diminta, jadi hilang." },
      ],
      cek: {
        q: "Laporan pivot menunjukkan angka yang jauh lebih kecil daripada total keuangan, padahal tidak ada error. Apa yang pertama kamu periksa?",
        opsi: [
          { t: "Apakah <code>aggfunc=\"sum\"</code> sudah ditulis", benar: true, kenapa: "Tanpa itu pandas merata-ratakan, dan angkanya memang jauh lebih kecil." },
          { t: "Apakah <code>fill_value=0</code> sudah ditulis", kenapa: "fill_value hanya mengisi sel yang tidak punya data, tidak mengubah angka yang ada." },
          { t: "Apakah kolomnya sudah diurutkan abjad", kenapa: "Urutan kolom tidak mengubah isi sel." },
        ],
      },
      latihan: ["py-12-09"],
    },
    {
      title: "Satu baris sudah satu angka, tinggal dipindah",
      topik: "pivot, reset_index, rename_axis",
      isi: [
        `<p>Omzet per bulan dan channel sudah diringkas. Atasan hanya ingin bentuknya diputar: bulan di baris, channel di kolom. Tidak ada yang perlu dihitung lagi. Untuk itu ada <code>pivot</code>, saudara <code>pivot_table</code> yang hanya memindahkan.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `selesai = pesanan[(pesanan["status"] == "completed") & (pesanan["order_ts"] >= "2025-07-01")].copy()
selesai["bulan"] = selesai["order_ts"].str[:7]
panjang = selesai.groupby(["bulan", "channel"], as_index=False)["nilai"].sum()
print(panjang.head(4).to_string(index=False))

lebar = panjang.pivot(index="bulan", columns="channel", values="nilai")
print(lebar)`, note: "12 baris menjadi 4 baris kali 3 kolom. Tulisan <code>channel</code> di atas kolom adalah nama kumpulan kolom, dan <code>bulan</code> di bawahnya adalah nama index." },
        `<p><code>pivot</code> menuntut setiap pasangan baris dan kolom muncul paling banyak sekali. Kalau ada dua, ia berhenti, karena tidak tahu harus menjumlah, merata-ratakan, atau memilih:</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `sabtu.pivot(index="channel", columns="status", values="nilai")`, galat: "ValueError" },
        `<p>Pesannya <code>Index contains duplicate entries</code>: android punya dua pesanan completed. Error ini berguna. Kalau kamu yakin data sudah satu baris per pasangan, <code>pivot</code> sekaligus memeriksa keyakinan itu, sedangkan <code>pivot_table</code> akan diam-diam meringkas baris kembar.</p>
<div class="tw"><table class="t"><tr><th>Keadaan data</th><th>Pakai</th></tr>
<tr><td>Sudah satu baris per pasangan</td><td><code>pivot</code></td></tr>
<tr><td>Masih banyak baris per pasangan, perlu dihitung</td><td><code>pivot_table</code> dengan <code>aggfunc</code></td></tr></table></div>
<h3>Kembali menjadi tabel biasa</h3>
<p>Sebelum disimpan ke berkas atau database, jadikan index sebagai kolom dengan <code>reset_index()</code>, dan buang nama kumpulan kolom dengan <code>rename_axis(columns=None)</code>.</p>`,
        { lang: "py", code: `import pandas as pd

panjang = pd.DataFrame({"bulan": ["2025-09", "2025-09"], "channel": ["ios", "web"], "nilai": [39830100, 84646500]})
lebar = panjang.pivot(index="bulan", columns="channel", values="nilai")
rata = lebar.reset_index().rename_axis(columns=None)
print(list(lebar.columns), list(rata.columns))
print(rata.to_string(index=False))`, note: "Sebelum diratakan, <code>bulan</code> bukan kolom. Sesudahnya ia kolom ketiga yang bisa disaring dan ditulis ke CSV." },
      ],
      cek: {
        q: "Kamu memakai <code>pivot</code> untuk data stok yang seharusnya satu baris per produk per tanggal, dan muncul <code>ValueError</code> tentang entri ganda. Langkah terbaik?",
        opsi: [
          { t: "Cari baris kembarnya dan pastikan kenapa ada", benar: true, kenapa: "Error ini menemukan data yang tidak sesuai dugaan. Pakai duplicated() untuk melihatnya." },
          { t: "Ganti ke <code>pivot_table</code> supaya errornya hilang", kenapa: "Baris kembar akan dirata-ratakan tanpa tanda, dan masalahnya pindah ke laporan." },
          { t: "Panggil <code>reset_index</code> sebelum <code>pivot</code>", kenapa: "Itu tidak mengurangi baris kembar pada pasangan produk dan tanggal." },
        ],
      },
      latihan: ["py-12-10"],
    },
    {
      title: "Tim BI minta bentuk panjang lagi",
      topik: "melt, id_vars, value_vars",
      isi: [
        `<p>Berkas target penjualan dari tim pemasaran datang dengan satu kolom per channel. Tim BI (<i>business intelligence</i>, pembuat dashboard) minta satu baris per bulan dan channel, supaya bisa digabung dengan penjualan. Kebalikan pivot ini bernama <code>melt</code>. Di SQL kamu menyusunnya dengan <code>UNION ALL</code>.</p>`,
        { lang: "py", code: `import pandas as pd

lebar = pd.DataFrame({"bulan": ["2025-09", "2025-10"],
                      "android": [113679500, 98511800],
                      "ios": [39830100, 43476500],
                      "web": [84646500, 80444200]})
panjang = lebar.melt(id_vars="bulan", var_name="channel", value_name="omzet")
print(panjang.to_string(index=False))`, note: "2 baris kali 3 kolom angka menjadi 6 baris. Angkanya penjualan selesai September dan Oktober 2025 dari halaman sebelumnya." },
        `<p><code>id_vars</code> adalah kolom yang tetap dan diulang di setiap baris. Kolom lainnya dilebur: <b>namanya</b> masuk ke kolom <code>var_name</code>, <b>isinya</b> ke <code>value_name</code>. Hasilnya disebut <b>format panjang</b>. <code>value_vars</code> memilih kolom mana saja yang dilebur.</p>`,
        { lang: "py", code: `import pandas as pd

lebar = pd.DataFrame({"bulan": ["2025-10"], "android": [98511800], "web": [80444200], "catatan": ["sementara"]})
print(lebar.melt(id_vars="bulan").to_string(index=False))
print(lebar.melt(id_vars="bulan", value_vars=["android", "web"]).to_string(index=False))`, note: "Pada hasil pertama kolom <code>catatan</code> ikut dilebur dan teksnya tercampur dengan angka. Bawaan nama kolomnya <code>variable</code> dan <code>value</code>." },
        `<aside class="kerja"><p>Sesudah melt, periksa jumlahnya: baris hasil = baris asal kali banyak kolom yang dilebur, dan total <code>omzet</code> sama dengan total semua kolom asal.</p></aside>`,
      ],
      cek: {
        q: "Tabel punya 10 baris dan kolom <code>toko</code>, <code>jan</code>, <code>feb</code>, <code>mar</code>. Berapa baris hasil <code>melt(id_vars=\"toko\")</code>?",
        opsi: [
          { t: "30", benar: true, kenapa: "Setiap dari 10 toko mendapat satu baris untuk tiap dari 3 kolom bulan." },
          { t: "10", kenapa: "Jumlah baris bertambah, karena kolom bulan diubah menjadi baris." },
          { t: "40", kenapa: "Kolom toko adalah id_vars, jadi tidak ikut dilebur." },
        ],
      },
      latihan: ["py-12-11"],
    },
    {
      title: "Labelnya bertingkat dan kolomnya tidak bisa dipanggil",
      topik: "MultiIndex, unstack, stack, concat keys",
      isi: [
        `<p>Kamu mengelompokkan menurut dua kolom, lalu mencoba mengambil <code>hasil["completed"]</code> dan bertemu <code>KeyError</code>. Hasil <code>groupby</code> dua kunci berlabel <b>index bertingkat</b> (<code>MultiIndex</code>): setiap baris punya pasangan label.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `hasil = sabtu.groupby(["channel", "status"])["nilai"].sum()
print(hasil)
print(type(hasil.index).__name__)
print(hasil.loc["web"])
print(hasil.loc[("web", "returned")])`, note: "<code>loc[\"web\"]</code> mengambil semua baris di bawah web. Satu sel dipanggil dengan pasangan dalam kurung, yang disebut tuple." },
        `<p><code>unstack()</code> menaikkan tingkat label paling dalam menjadi kolom (panjang ke lebar). <code>stack()</code> kebalikannya, menurunkan kolom menjadi tingkat label.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `hasil = sabtu.groupby(["channel", "status"])["nilai"].sum()
lebar = hasil.unstack(fill_value=0)
print(lebar)
print(lebar.stack())
print(hasil.unstack("channel", fill_value=0))`, note: "Sesudah <code>stack</code> ada 9 baris, bukan 5: pasangan yang tadinya tidak ada sekarang ada dan berisi 0. <code>unstack(\"channel\")</code> memilih tingkat mana yang naik." },
        `<p>Cara paling mudah kembali ke tabel biasa adalah <code>reset_index()</code>: semua tingkat label menjadi kolom. Label bertingkat di <b>kolom</b> muncul kalau <code>agg</code> diberi beberapa fungsi. Gabungkan kedua tingkat menjadi satu nama.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `t = sabtu.groupby("channel").agg({"nilai": ["sum", "max"]})
print(t.columns.tolist())
t.columns = ["_".join(pasangan) for pasangan in t.columns]
print(t.reset_index().to_string(index=False))`, note: "Nama kolom yang semula pasangan <code>('nilai', 'sum')</code> menjadi <code>nilai_sum</code>. Named aggregation <code>total=(\"nilai\", \"sum\")</code> menghindari ini sejak awal." },
        `<p><code>pd.concat</code> dengan <code>keys=</code> juga membuat tingkat baru, berguna supaya asal setiap potongan tidak hilang:</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `sep = pesanan[pesanan["order_ts"].str.startswith("2025-09")].groupby("channel")["nilai"].sum()
okt = pesanan[pesanan["order_ts"].str.startswith("2025-10")].groupby("channel")["nilai"].sum()
tumpuk = pd.concat([sep, okt], keys=["sep", "okt"], names=["bulan"])
print(tumpuk)
print(pd.concat([sep, okt], keys=["sep", "okt"], axis=1))`, note: "Tanpa <code>axis</code>, potongan ditumpuk dan <code>keys</code> menjadi tingkat label. Dengan <code>axis=1</code>, keduanya berdampingan dan <code>keys</code> menjadi nama kolom." },
      ],
      cek: {
        q: "Hasil <code>groupby([\"kota\", \"bulan\"])[\"omzet\"].sum()</code> mau dimuat ke database dengan kolom kota, bulan, omzet. Apa yang dipanggil?",
        opsi: [
          { t: "<code>reset_index()</code>", benar: true, kenapa: "Kedua tingkat label menjadi kolom biasa di samping omzet." },
          { t: "<code>unstack()</code>", kenapa: "Itu menjadikan setiap bulan satu kolom, bukan bentuk yang diminta." },
          { t: "<code>stack()</code>", kenapa: "stack menurunkan kolom menjadi label, sedangkan hasil ini sudah berbentuk panjang." },
        ],
      },
      latihan: ["py-12-12"],
    },
    {
      title: "Status mana yang paling sering per channel?",
      topik: "crosstab, normalize, value_counts",
      isi: [
        `<p>Layanan pelanggan curiga pesanan lewat salah satu channel lebih sering batal. Yang dibutuhkan bukan rupiah, melainkan <b>jumlah baris</b> per pasangan channel dan status. <code>pd.crosstab(baris, kolom)</code> menghitungnya langsung dari dua Series.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `print(pd.crosstab(pesanan["channel"], pesanan["status"], margins=True))
persen = pd.crosstab(pesanan["channel"], pesanan["status"], normalize="index") * 100
print(persen.round(1))`, note: "Tabel kedua dibaca per baris: setiap baris berjumlah sekitar 100 persen (bisa 99,9 atau 100,1 karena pembulatan). Bandingkan persen <code>cancelled</code> antar channel, bukan jumlahnya, karena banyak pesanan tiap channel berbeda jauh." },
        `<p><code>normalize</code> bisa <code>"index"</code> (bagi per baris), <code>"columns"</code> (per kolom), atau <code>"all"</code> (terhadap seluruh tabel). Pilih sesuai pertanyaannya: "berapa persen pesanan android yang batal" memakai <code>"index"</code>, sedangkan "berapa persen pembatalan datang dari android" memakai <code>"columns"</code>. <code>crosstab</code> juga menerima <code>values=</code> dan <code>aggfunc=</code>, tetapi untuk menjumlah nilai, <code>pivot_table</code> lebih jelas.</p>
<p>Kalau hanya satu kolom, <code>value_counts</code> cukup. <code>normalize=True</code> memberi bagian, bukan jumlah. Diberi list kolom pada DataFrame, ia menghitung gabungan nilai dalam <b>format panjang</b>.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `print(pesanan["channel"].value_counts(normalize=True).round(3))
print(pesanan[["channel", "status"]].value_counts().head(4))`, note: "Bagian 0,45 berarti 45 persen. Hasil kedua diurutkan dari pasangan terbanyak." },
        { judul: "Hitungan yang sama", banding: [
          { nama: "SQL", sql: `select channel,
       count(*) filter (where status = 'cancelled') as cancelled,
       count(*) as semua,
       round(100.0 * count(*) filter (where status = 'cancelled') / count(*), 1) as persen
from app.orders
group by channel
order by channel`, t: "<p>Satu <code>FILTER</code> per status.</p>" },
          { nama: "pandas", lang: "py", setup: SIAP, siap: SUDAH, code: `jumlah = pd.crosstab(pesanan["channel"], pesanan["status"])
persen = (100 * jumlah["cancelled"] / jumlah.sum(axis=1)).round(1)
print(pd.DataFrame({"cancelled": jumlah["cancelled"], "semua": jumlah.sum(axis=1), "persen": persen}))`, t: "<p><code>sum(axis=1)</code> menjumlah ke samping, satu angka per baris.</p>" },
        ] },
      ],
      cek: {
        q: "Pertanyaannya: dari semua retur, berapa persen yang berasal dari tiap channel? Dengan baris channel dan kolom status, <code>normalize</code> mana?",
        opsi: [
          { t: "<code>\"columns\"</code>", benar: true, kenapa: "Setiap kolom status dijadikan 100 persen, lalu dibagi antar channel." },
          { t: "<code>\"index\"</code>", kenapa: "Itu menjawab berapa persen pesanan suatu channel yang diretur." },
          { t: "<code>\"all\"</code>", kenapa: "Itu membagi dengan seluruh pesanan, termasuk yang tidak diretur." },
        ],
      },
      latihan: ["py-12-13"],
    },
    {
      title: "Kecil, sedang, atau besar?",
      topik: "cut, qcut, labels, bins",
      isi: [
        `<p>Tim pemasaran ingin mengelompokkan pesanan menurut nilainya. Aturannya sudah ditentukan: sampai 150000 kecil, di atas itu sampai 500000 sedang, sisanya besar. Di SQL ini <code>CASE</code>. Di pandas, <code>cut</code> menerima daftar batas.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `batas = [0, 150000, 500000, float("inf")]
kelas = pd.cut(sabtu["nilai"], bins=batas, labels=["kecil", "sedang", "besar"])
for nomor, v, k in zip(sabtu["order_id"], sabtu["nilai"], kelas):
    print(nomor, v, k)
print(kelas.value_counts(sort=False))`, note: "3 kecil, 3 sedang, 2 besar. <code>float(\"inf\")</code> berarti tak terhingga, supaya tidak ada nilai yang jatuh di luar batas atas. Jenis hasilnya <code>category</code>: teks dengan daftar pilihan yang tetap dan berurutan." },
        `<p>Dengan bawaan <code>right=True</code>, setiap kelompok <b>memasukkan batas kanannya</b>: nilai tepat 150000 masih kecil, dan batas paling kiri tidak ikut. Nilai di luar semua batas menjadi NaN tanpa error. <code>right=False</code> membaliknya, dan <code>include_lowest=True</code> memasukkan batas paling kiri.</p>`,
        { lang: "py", code: `import pandas as pd

v = pd.Series([0, 150000, 150001])
print(pd.cut(v, [0, 150000, 500000]).tolist())
print(pd.cut(v, [0, 150000, 500000], include_lowest=True, labels=False).tolist())`, note: "Nilai 0 menjadi NaN pada baris pertama. Pada baris kedua ia masuk kelompok pertama. <code>labels=False</code> memberi nomor kelompok mulai 0." },
        `<h3>qcut: kelompok berisi sama banyak</h3>
<p><code>cut</code> membagi menurut <b>nilai</b> yang kamu tentukan. <code>qcut</code> membagi menurut <b>jumlah baris</b>: <code>qcut(v, 4)</code> membuat empat kelompok yang isinya kurang lebih sama banyak, mirip <code>NTILE(4)</code> di SQL (<a href="#sql-10">bab bingkai jendela</a>).</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `empat = pd.qcut(pesanan["nilai"], 4, labels=["Q1", "Q2", "Q3", "Q4"])
print(empat.value_counts(sort=False))
print(pesanan.groupby(empat, observed=True)["nilai"].agg(["min", "max"]))`, note: "Setiap kelompok sekitar 3000 pesanan. Batasnya mengikuti data, jadi bulan depan bisa berubah." },
        `<p>Bedanya dengan <code>NTILE</code>: <code>qcut</code> tidak pernah memisahkan nilai yang sama ke dua kelompok. Akibatnya, kalau banyak nilai kembar, dua batas bisa sama dan <code>qcut</code> berhenti dengan <code>ValueError</code>. <code>duplicates="drop"</code> membuang batas kembar, sehingga kelompoknya berkurang.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `v = pd.Series([0, 0, 0, 0, 0, 0, 5, 9])
try:
    pd.qcut(v, 4)
except ValueError as e:
    print("ValueError:", str(e).splitlines()[0])
print(pd.qcut(v, 4, duplicates="drop").value_counts(sort=False))`, note: "Tiga dari lima batas bernilai 0. Dengan <code>duplicates=\"drop\"</code>, tersisa dua kelompok, berisi 6 dan 2 nilai." },
      ],
      cek: {
        q: "Aturan bisnis menyebut \"ongkir 10000 ke atas dianggap mahal\". Fungsi dan pengaturan mana yang membuat 10000 tepat masuk kelompok mahal?",
        opsi: [
          { t: "<code>cut</code> dengan batas 10000 dan <code>right=False</code>", benar: true, kenapa: "Kelompok menjadi tertutup di kiri, sehingga 10000 memulai kelompok atas." },
          { t: "<code>cut</code> dengan batas 10000 dan bawaannya", kenapa: "Bawaannya memasukkan batas kanan, jadi 10000 jatuh di kelompok bawah." },
          { t: "<code>qcut</code> dengan dua kelompok", kenapa: "qcut menentukan batas dari sebaran data, bukan dari angka aturan." },
        ],
      },
      latihan: ["py-12-14"],
    },
    {
      title: "Satu pesanan raksasa merusak rata-rata",
      topik: "describe, quantile, clip",
      isi: [
        `<p>Data engineer senior bilang rata-rata nilai pesanan "ketarik" oleh beberapa pesanan sangat besar. Lihat dulu sebarannya. <code>describe()</code> memberi ringkasan, dan <code>quantile(q)</code> memberi nilai yang membatasi bagian q terbawah: <code>quantile(0.5)</code> adalah median, <code>quantile(0.95)</code> batas yang di bawahnya ada 95 persen data.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `v = pesanan["nilai"]
print(v.describe().round())
print(v.quantile([0.5, 0.95, 0.99]))
print(pesanan.groupby("channel")["nilai"].quantile(0.5))`, note: "<code>mean</code> lebih besar daripada <code>50%</code>: tanda ada ekor panjang di atas. <code>quantile</code> menerima satu angka atau list." },
        `<p>pandas menghitung persentil dengan <b>menaksir di antara dua nilai</b> (interpolasi linear), sama dengan <code>percentile_cont</code> di SQL. <code>interpolation="lower"</code> atau <code>"nearest"</code> memaksa hasilnya berupa nilai yang benar-benar ada.</p>`,
        { judul: "Median per channel", banding: [
          { nama: "SQL", setup: VIEW_P, siap: SUDAH_P, sql: `select channel, percentile_cont(0.5) within group (order by nilai) as median
from p
group by channel
order by channel`, t: "<p>Delapan pesanan hari Sabtu.</p>" },
          { nama: "pandas", lang: "py", setup: SIAP, siap: SUDAH, code: `print(sabtu.groupby("channel")["nilai"].quantile(0.5))`, t: "<p>Angka yang sama.</p>" },
        ] },
        `<h3>Membatasi tanpa membuang</h3>
<p><code>clip(lower=, upper=)</code> mengganti nilai di luar batas dengan batasnya. Barisnya tetap ada. Di SQL ini <code>LEAST</code> dan <code>GREATEST</code>.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `v = pesanan["nilai"]
dibatasi = v.clip(upper=1000000)
print(len(dibatasi), int((v > 1000000).sum()))
print(v.sum(), dibatasi.sum())
print(round(v.mean()), round(dibatasi.mean()), v.median())`, note: "1279 pesanan di atas satu juta dipangkas menjadi satu juta. Jumlah baris tetap, total dan rata-rata turun, median tidak berubah." },
        `<aside class="jebak"><p>Angka yang sudah di-<code>clip</code> bukan lagi penjualan sebenarnya. Simpan di kolom baru untuk analisis, jangan menimpa kolom asli yang dipakai keuangan.</p></aside>`,
      ],
      cek: {
        q: "Lama pengiriman kadang tercatat 900 hari karena salah input. Kamu mau rata-rata yang tidak terlalu terpengaruh, tanpa mengurangi jumlah baris. Mana yang cocok?",
        opsi: [
          { t: "Salin ke kolom baru dengan <code>clip(upper=batas)</code>", benar: true, kenapa: "Baris tetap ada, nilai ekstrem dipangkas, dan data asli utuh." },
          { t: "Timpa kolom asli dengan hasil <code>quantile</code>", kenapa: "quantile memberi satu angka batas, bukan versi kolom yang dipangkas." },
          { t: "Saring baris di atas batas lalu hapus", kenapa: "Itu mengurangi jumlah baris, dan pengirimannya hilang dari hitungan." },
        ],
      },
      latihan: ["py-12-15"],
    },
    {
      title: "Satu kolom dari satu syarat",
      topik: "np.where, map",
      isi: [
        `<p>Laporan butuh dua kolom tambahan: label "besar" atau "biasa", dan nama status dalam bahasa Indonesia. Untuk dua pilihan menurut satu syarat, <code>np.where(syarat, kalau_benar, kalau_salah)</code> mengisi seluruh kolom sekaligus, padanan <code>CASE WHEN</code> dengan satu cabang.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `import numpy as np

label = np.where(sabtu["nilai"] >= 500000, "besar", "biasa")
print(label.tolist())
ongkir = np.where(sabtu["channel"] == "ios", 0, sabtu["shipping_fee"])
print(ongkir.tolist())
print(int((np.where(pesanan["nilai"] >= 500000, 1, 0)).sum()))`, note: "Argumen kedua dan ketiga boleh angka tetap atau kolom. Di seluruh data ada 4391 pesanan bernilai 500000 atau lebih." },
        `<p>Untuk mengganti nilai menurut daftar padanan, beri <code>map</code> sebuah dict.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `arti = {"completed": "selesai", "cancelled": "batal", "returned": "diretur"}
baru = pesanan["status"].map(arti)
print(baru.value_counts(dropna=False))
print(pesanan["status"].map(arti).fillna(pesanan["status"]).value_counts())`, note: "Status yang tidak ada di dict (<code>processing</code> dan <code>shipped</code>, 62 pesanan) menjadi NaN tanpa peringatan. <code>fillna</code> mengembalikan nilai aslinya." },
        `<p>Beda dengan <code>replace(arti)</code>: <code>replace</code> membiarkan nilai yang tidak terdaftar, sedangkan <code>map</code> mengosongkannya. Pilih <code>map</code> kalau nilai tak dikenal memang harus ketahuan, lalu periksa dengan <code>isna().sum()</code>.</p>
<p>Untuk lebih dari dua cabang menurut rentang angka, pakai <code>cut</code>. Untuk beberapa syarat bebas, isi bertahap dengan <code>loc</code>, atau pakai <code>np.select(daftar_syarat, daftar_hasil, default=...)</code>, yang mengambil syarat pertama yang benar, seperti urutan <code>WHEN</code>.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `import numpy as np

syarat = [sabtu["status"] != "completed", sabtu["nilai"] >= 500000]
kelas = np.select(syarat, ["bermasalah", "besar"], default="biasa")
print(kelas.tolist())`, note: "Pesanan yang batal atau diretur disebut bermasalah walaupun nilainya besar, karena syarat itu ditulis lebih dulu." },
      ],
      cek: {
        q: "Kamu memetakan kode kurir ke nama dengan <code>map(dict)</code>. Minggu depan muncul kurir baru yang belum ada di dict. Apa yang terjadi?",
        opsi: [
          { t: "Barisnya berisi NaN tanpa pesan apa pun", benar: true, kenapa: "Karena itu jumlah NaN perlu diperiksa sesudah map." },
          { t: "Kode aslinya tetap tertulis di situ", kenapa: "Itu perilaku replace. map mengosongkan yang tidak terdaftar." },
          { t: "Skrip berhenti dengan KeyError", kenapa: "map pada Series tidak memunculkan error untuk nilai yang tidak ada di dict." },
        ],
      },
      latihan: ["py-12-16"],
    },
    {
      title: "Skripnya benar, tetapi lambat",
      topik: "apply, operasi vektor, DataFrame.map, time.perf_counter",
      isi: [
        `<p>Rekanmu menulis fungsi Python untuk satu baris, lalu menjalankannya dengan <code>apply</code>. Hasilnya benar. <code>Series.apply(fungsi)</code> memanggil fungsi untuk setiap nilai, dan <code>df.apply(fungsi, axis=1)</code> untuk setiap baris (tanpa <code>axis=1</code>, fungsi menerima satu kolom penuh).</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `def total_tagihan(baris):
    return baris["nilai"] + baris["shipping_fee"]

lewat_apply = sabtu.apply(total_tagihan, axis=1)
lewat_kolom = sabtu["nilai"] + sabtu["shipping_fee"]
print(lewat_apply.tolist())
print(lewat_apply.equals(lewat_kolom))`, note: "Dua cara, hasil identik. <code>equals</code> membandingkan seluruh isi dua Series." },
        `<p>Sekarang ukur waktunya pada seluruh 12007 pesanan. <code>time.perf_counter()</code> membaca jam berketelitian tinggi dalam detik; selisih dua pembacaan adalah lama kerjanya.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `import time

mulai = time.perf_counter()
a = pesanan.apply(lambda b: b["nilai"] + b["shipping_fee"], axis=1)
lama_apply = time.perf_counter() - mulai

mulai = time.perf_counter()
b = pesanan["nilai"] + pesanan["shipping_fee"]
lama_kolom = time.perf_counter() - mulai

print(a.equals(b))
print("apply lebih dari 20 kali lebih lama:", lama_apply > 20 * lama_kolom)`, note: "Saat ditulis, di mesin penulis <code>apply</code> memakan sekitar 0,2 detik dan operasi kolom di bawah 0,001 detik. Tambahkan <code>print(lama_apply, lama_kolom)</code> untuk melihat angkamu sendiri; angkanya berbeda di setiap komputer dan setiap kali dijalankan." },
        `<p>Operasi kolom dikerjakan di dalam pustaka yang sudah dikompilasi, sekali jalan untuk seluruh deretan angka. <code>apply</code> dengan <code>axis=1</code> membuat objek Series untuk setiap baris lalu memanggil kode Python-mu satu per satu. Pada dua belas ribu baris bedanya belum terasa, pada dua belas juta baris terasa sekali.</p>
<div class="tw"><table class="t"><tr><th>Kebutuhan</th><th>Pakai</th></tr>
<tr><td>Hitungan antar kolom</td><td><code>a + b</code>, <code>a * b</code></td></tr>
<tr><td>Syarat</td><td><code>np.where</code>, <code>cut</code>, <code>loc</code></td></tr>
<tr><td>Teks dan tanggal</td><td><code>.str</code>, <code>.dt</code></td></tr>
<tr><td>Ganti menurut daftar</td><td><code>map(dict)</code></td></tr>
<tr><td>Aturan rumit yang tidak punya padanan kolom</td><td><code>apply</code></td></tr></table></div>
<p><code>map(fungsi)</code> pada Series juga memanggil fungsi per nilai. Untuk seluruh sel DataFrame ada <code>df.map(fungsi)</code> (dulu bernama <code>applymap</code>). Di pandas 3.0, <code>groupby(...).apply(fungsi)</code> tidak lagi menyerahkan kolom kunci ke fungsimu.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `print(sabtu[["nilai", "shipping_fee"]].head(2).map(lambda x: f"Rp {x:,}"))
print(sabtu.groupby("channel").apply(lambda g: "channel" in g.columns))`, note: "Kolom <code>channel</code> tidak ada di potongan yang diterima fungsi. Kalau butuh, namanya ada di label hasil." },
      ],
      cek: {
        q: "Pipeline menghitung <code>df.apply(lambda b: b[\"qty\"] * b[\"harga\"], axis=1)</code> untuk 5 juta baris. Perbaikan paling tepat?",
        opsi: [
          { t: "<code>df[\"qty\"] * df[\"harga\"]</code>", benar: true, kenapa: "Hasilnya sama dan dikerjakan sekali jalan, tanpa memanggil fungsi per baris." },
          { t: "<code>df.map(lambda x: x)</code> sebelum apply", kenapa: "Itu menambah satu putaran per sel, jadi makin lambat." },
          { t: "Ganti lambda dengan fungsi <code>def</code> biasa", kenapa: "Yang mahal adalah memanggil per baris, bukan cara menulis fungsinya." },
        ],
      },
      latihan: ["py-12-17"],
    },
    {
      title: "Sepuluh variabel sementara bernama df2, df3, df4",
      topik: "assign, pipe, pd.col, method chaining",
      isi: [
        `<p>Skrip laporanmu penuh <code>df2 = ...</code>, <code>df3 = ...</code>, dan suatu hari <code>df3</code> yang lama terpakai lagi tanpa sengaja. Langkah-langkah itu bisa ditulis sebagai satu rangkaian. Gaya ini bernama <b>method chaining</b>. Seluruh rangkaian dibungkus kurung supaya boleh pindah baris.</p>
<p><code>assign(nama=...)</code> menambah kolom dan mengembalikan tabel baru. Nilainya bisa fungsi: <code>lambda d:</code> menerima tabel <b>sebagaimana adanya di langkah itu</b>. pandas 3.0 juga punya <code>pd.col("nama")</code>, cara menyebut kolom tanpa lambda.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `laporan = (
    sabtu
    .query("status == 'completed'")
    .assign(tagihan=pd.col("nilai") + pd.col("shipping_fee"))
    .assign(persen=lambda d: (d["tagihan"] / d["tagihan"].sum() * 100).round(1))
    .sort_values("tagihan", ascending=False)
    [["order_id", "tagihan", "persen"]]
)
print(laporan.to_string(index=False))
print("tagihan" in sabtu.columns)`, note: "Persen dihitung terhadap pesanan yang selesai saja, karena <code>d</code> sudah tersaring. <code>sabtu</code> tidak berubah." },
        `<p>Kalau satu langkah terlalu panjang untuk ditulis di tengah rangkaian, jadikan fungsi yang menerima dan mengembalikan DataFrame, lalu sambungkan dengan <code>pipe</code>. <code>df.pipe(f, x)</code> sama dengan <code>f(df, x)</code>, hanya urutan bacanya tetap dari atas ke bawah.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `def hanya_status(df, status):
    return df[df["status"] == status]

def ringkas(df):
    return df.groupby("channel", as_index=False).agg(
        jumlah=("order_id", "size"), omzet=("nilai", "sum"))

print(sabtu.pipe(hanya_status, "completed").pipe(ringkas).to_string(index=False))
assert ringkas(sabtu)["omzet"].sum() == sabtu["nilai"].sum()`, note: "Fungsi kecil seperti ini bisa diuji sendiri, contohnya baris <code>assert</code> yang memastikan total tidak berubah sesudah diringkas." },
        `<p>Rangkaian punya kelemahan: saat angkanya aneh, sulit melihat keadaan di tengah. Sisipkan <code>.pipe(cetak_bentuk)</code>, fungsi yang mencetak <code>df.shape</code> lalu mengembalikan <code>df</code>, atau potong rangkaiannya sementara.</p>`,
      ],
      cek: {
        q: "Di tengah rangkaian, kamu menulis <code>.assign(rasio=sabtu[\"nilai\"] / sabtu[\"nilai\"].sum())</code> sesudah langkah penyaringan. Apa masalahnya?",
        opsi: [
          { t: "Pembaginya total tabel asal, bukan tabel tersaring", benar: true, kenapa: "Nama sabtu menunjuk tabel sebelum disaring. Pakai lambda d: atau pd.col." },
          { t: "assign tidak menerima Series sebagai nilai", kenapa: "Series diterima dan disejajarkan menurut label baris." },
          { t: "Kolom rasio akan menimpa isi kolom nilai", kenapa: "Nama barunya rasio, jadi kolom nilai tidak tersentuh." },
        ],
      },
      latihan: ["py-12-18"],
    },
    {
      title: "Fungsinya berjalan, datanya tidak berubah",
      topik: "Copy-on-Write, ChainedAssignmentError, loc",
      isi: [
        `<p>Seorang rekan memindahkan skrip lama ke pandas 3.0. Tidak ada error, tetapi status <code>returned</code> tidak pernah berganti menjadi <code>diretur</code>. Kodenya mengambil satu kolom, lalu mengubahnya "di tempat".</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `t = sabtu.copy()
kolom = t["status"]
kolom.iloc[1] = "diretur"
print(kolom.iloc[1], t["status"].iloc[1])

t["status"].replace("returned", "diretur", inplace=True)
print(t["status"].value_counts())`, note: "<code>kolom</code> berubah, <code>t</code> tidak. Perintah <code>inplace=True</code> pada kolom yang diambil juga tidak sampai ke tabel, dan pandas mengeluarkan peringatan bernama <code>ChainedAssignmentError</code>. Tekan Jalankan untuk membaca peringatannya, termasuk saran bentuk yang benar." },
        `<p>Di bab <a href="#py-05">pandas 1</a> kamu sudah bertemu aturan <b>Copy-on-Write</b>: setiap hasil pengambilan dari tabel berperilaku sebagai salinan. Akibatnya untuk pekerjaan sehari-hari: <b>mengubah tabel hanya bisa lewat nama tabel itu sendiri, dalam satu langkah</b>. Ada tiga bentuk yang benar.</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `t = sabtu.copy()
t["status"] = t["status"].replace("returned", "diretur")
t.loc[t["status"] == "cancelled", "status"] = "batal"
u = sabtu.assign(status=sabtu["status"].replace({"returned": "diretur"}))
print(t["status"].value_counts())
print((u["status"] == "diretur").sum(), (sabtu["status"] == "diretur").sum())`, note: "Menimpa kolom, <code>loc</code>, dan <code>assign</code> semuanya bekerja. <code>sabtu</code> tetap seperti semula." },
        `<p>Aturan ini juga berlaku pada fungsi yang dipakai di <code>pipe</code>. Fungsi menerima tabel yang sama, jadi mengubahnya langsung (<code>df["x"] = ...</code>) ikut mengubah tabel pemanggil. Kembalikan hasil <code>assign</code> supaya aman. Kabar baiknya, <code>copy()</code> yang dulu dipasang hanya untuk menghindari peringatan setelah menyaring tidak diperlukan lagi.</p>`,
      ],
      cek: {
        q: "Mana yang benar-benar mengubah <code>df</code> di pandas 3.0?",
        opsi: [
          { t: "<code>df.loc[df[\"qty\"] &lt; 0, \"qty\"] = 0</code>", benar: true, kenapa: "Satu langkah lewat nama tabelnya sendiri." },
          { t: "<code>df[df[\"qty\"] &lt; 0][\"qty\"] = 0</code>", kenapa: "Dua langkah: yang diubah salinan hasil saringan, lalu salinan itu hilang." },
          { t: "<code>df[\"qty\"].clip(lower=0, inplace=True)</code>", kenapa: "Yang diubah kolom yang diambil dari df, sehingga perubahan tidak sampai." },
        ],
      },
      latihan: ["py-12-19"],
    },
    {
      title: "Satu sel berisi tiga barang",
      topik: "explode, agg(list), json_normalize, record_path, meta",
      isi: [
        `<p>Lewat API (pintu yang dipakai program lain untuk meminta data), toko mengirim pesanan sebagai JSON: satu pesanan memuat daftar barang di dalamnya. Gudang butuh satu baris per barang. Ada dua alat, tergantung bentuk data yang sudah ada di tanganmu.</p>
<p>Kalau datanya sudah DataFrame dengan sel berisi list, <code>explode("kolom")</code> membuat satu baris untuk setiap isi list, dan kolom lain diulang. Di SQL padanannya <code>UNNEST</code>.</p>`,
        { lang: "py", code: `import pandas as pd

t = pd.DataFrame({"order_id": [104487, 104490, 999999],
                  "produk": [[38], [1, 55, 71], []]})
pecah = t.explode("produk")
print(pecah.to_string())
print(len(pecah))`, note: "Label baris ikut terulang (1, 1, 1). List kosong tidak hilang: ia menjadi satu baris berisi NaN. Tambahkan <code>ignore_index=True</code> untuk menomori ulang." },
        `<p>Kebalikannya, mengumpulkan baris menjadi list, memakai <code>agg(list)</code>:</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `milik = items[items["order_id"].between(104487, 104494)]
daftar = milik.groupby("order_id")["product_id"].agg(list)
print(daftar)
print(len(daftar.explode()), len(milik))`, note: "Delapan pesanan menjadi delapan list, dan dipecah kembali menjadi 14 baris, sama dengan jumlah baris aslinya." },
        `<h3>json_normalize: dict bersarang</h3>
<p>Data mentah dari API berupa list dan dict, seperti hasil <code>json.loads</code>. <code>pd.json_normalize</code> meratakannya. Dict di dalam dict menjadi kolom bernama gabungan, misalnya <code>pelanggan.kota</code>.</p>`,
        { lang: "py", code: `import pandas as pd

respons = [
    {"order_id": 104487, "pelanggan": {"nama": "Eko", "kota": "Banjarmasin"},
     "items": [{"product_id": 38, "qty": 2}]},
    {"order_id": 104488, "pelanggan": {"nama": "Putri", "kota": "Depok"},
     "items": [{"product_id": 118, "qty": 3}, {"product_id": 129, "qty": 2}]},
]
kepala = pd.json_normalize(respons)
print(list(kepala.columns))
baris = pd.json_normalize(respons, record_path="items",
                          meta=["order_id", ["pelanggan", "kota"]])
print(baris.to_string(index=False))`, note: "Tanpa <code>record_path</code>, <code>items</code> tetap satu sel berisi list. <code>record_path</code> menunjuk list yang dijadikan baris, dan <code>meta</code> menyebut isian induk yang ikut ditempel (jalur bersarang ditulis sebagai list)." },
        `<p>Pemisah nama gabungan bisa diganti dengan <code>sep="_"</code>, dan <code>max_level</code> membatasi kedalaman yang diratakan. Secara bawaan, kunci <code>meta</code> yang tidak ada memunculkan error; <code>errors="ignore"</code> mengisinya dengan NaN.</p>`,
      ],
      cek: {
        q: "Sesudah <code>explode</code> pada daftar barang, kamu menjumlah kolom <code>ongkir</code> pesanan. Apa yang terjadi?",
        opsi: [
          { t: "Ongkir terhitung sekali untuk setiap barang", benar: true, kenapa: "Kolom lain diulang di setiap baris baru, sama seperti baris berlipat sesudah JOIN." },
          { t: "Ongkir dibagi rata ke semua barangnya", kenapa: "explode tidak menghitung apa pun, hanya mengulang nilai." },
          { t: "Ongkir hanya terisi di barang pertama", kenapa: "Setiap baris hasil membawa salinan nilai yang sama." },
        ],
      },
      latihan: ["py-12-20"],
    },
    {
      title: "Berapa harga yang berlaku saat dipesan?",
      topik: "merge_asof, by, direction, tolerance",
      isi: [
        `<p>Tim keuangan curiga ada barang yang dijual dengan harga salah. Daftar harga sekarang tidak bisa dipakai membandingkan, karena harga berubah dari waktu ke waktu. Riwayatnya ada di <code>product_price_history</code>: setiap baris berarti "mulai tanggal <code>valid_from</code>, harganya <code>price</code>".</p>`,
        { tabel: `select product_id, valid_from, price::int as price from app.product_price_history where product_id in (118, 121) order by product_id, valid_from`, judul: "Riwayat harga dua produk" },
        `<p>Pesanan 21 September 2024 untuk produk 118 harus mencari baris riwayat <b>terakhir yang tanggalnya tidak melewati</b> tanggal pesanan. <code>merge</code> biasa hanya mencocokkan nilai yang persis sama. <code>pd.merge_asof</code> mencari yang terdekat, dan cara ini disebut <b>asof join</b> (<i>as of</i>, "per tanggal").</p>`,
        { lang: "py", code: `import pandas as pd

pesan = pd.DataFrame({"tanggal": pd.to_datetime(["2024-09-21", "2024-09-21", "2025-03-01"]),
                      "product_id": [118, 121, 121]})
harga = pd.read_csv("/data/app/product_price_history.csv", parse_dates=["valid_from"])
hasil = pd.merge_asof(pesan.sort_values("tanggal"), harga.sort_values("valid_from"),
                      left_on="tanggal", right_on="valid_from", by="product_id")
print(hasil.to_string(index=False))`, note: "Produk 118 mendapat 64900, produk 121 mendapat 68900 pada September 2024 dan 59900 pada Maret 2025." },
        `<div class="tw"><table class="t"><tr><th>Bagian</th><th>Artinya</th></tr>
<tr><td><code>left_on</code>, <code>right_on</code> (atau <code>on</code>)</td><td>Kolom waktu. <b>Kedua tabel wajib terurut menaik</b> menurut kolom ini, dan tipenya sama</td></tr>
<tr><td><code>by</code></td><td>Kolom yang harus persis sama, di sini produk</td></tr>
<tr><td><code>direction</code></td><td><code>"backward"</code> (bawaan): yang terakhir sebelum atau sama. <code>"forward"</code>: yang pertama sesudah atau sama. <code>"nearest"</code>: yang paling dekat</td></tr>
<tr><td><code>tolerance</code></td><td>Jarak paling jauh yang boleh, misalnya <code>pd.Timedelta("90D")</code> untuk 90 hari. Di luar itu NaN</td></tr>
<tr><td><code>allow_exact_matches</code></td><td>Bawaan <code>True</code>: tanggal yang sama persis ikut</td></tr></table></div>
<p>Setiap baris kiri selalu muncul, seperti left join, dan yang tidak punya pasangan berisi NaN. Sekarang periksa seluruh baris barang:</p>`,
        { lang: "py", setup: SIAP, siap: SUDAH, code: `harga = pd.read_csv("/data/app/product_price_history.csv", parse_dates=["valid_from"])
products = pd.read_csv("/data/app/products.csv")
baris = items.merge(orders[["order_id", "order_ts"]], on="order_id", validate="many_to_one")
baris["waktu"] = pd.to_datetime(baris["order_ts"]).astype("datetime64[us]")
harga["valid_from"] = harga["valid_from"].astype("datetime64[us]")
cek = pd.merge_asof(baris.sort_values("waktu"), harga.sort_values("valid_from"),
                    left_on="waktu", right_on="valid_from", by="product_id")
print(len(cek), int((cek["unit_price"] == cek["price"]).sum()))
daftar = baris.merge(products[["product_id", "list_price"]], on="product_id")
print(int((daftar["unit_price"] == daftar["list_price"]).sum()))`, note: "Semua 28495 baris cocok dengan harga yang berlaku saat itu, jadi tidak ada salah harga. Kalau dibandingkan dengan <code>list_price</code> sekarang, hanya 25274 yang cocok: 3221 baris akan dituduh salah. <code>astype(\"datetime64[us]\")</code> menyamakan tipe kedua kolom waktu (ketelitian sampai mikrodetik)." },
        `<p>Di SQL, pekerjaan ini ditulis dengan subquery berkorelasi: <code>ORDER BY valid_from DESC LIMIT 1</code> di antara baris yang <code>valid_from &lt;= tanggal pesanan</code>.</p>`,
        { judul: "Harga yang berlaku untuk pesanan hari Sabtu", banding: [
          { nama: "SQL", sql: `select i.order_id, i.product_id,
       (select h.price::int from app.product_price_history h
        where h.product_id = i.product_id and h.valid_from <= o.order_ts::date
        order by h.valid_from desc limit 1) as berlaku
from app.order_items i
join app.orders o on o.order_id = i.order_id
where i.order_id in (104488, 104493)
order by i.order_id, i.line_no`, t: "<p>Satu subquery per baris.</p>" },
          { nama: "pandas", lang: "py", setup: SIAP, siap: SUDAH, code: `harga = pd.read_csv("/data/app/product_price_history.csv", parse_dates=["valid_from"])
milik = items[items["order_id"].isin([104488, 104493])].copy()
milik["tanggal"] = pd.Timestamp("2024-09-21")
milik["tanggal"] = milik["tanggal"].astype(harga["valid_from"].dtype)
h = pd.merge_asof(milik.sort_values("tanggal"), harga.sort_values("valid_from"),
                  left_on="tanggal", right_on="valid_from", by="product_id")
print(h.sort_values(["order_id", "line_no"])[["order_id", "product_id", "price"]].to_string(index=False))`, t: "<p>Kedua pesanan dibuat tanggal 21, jadi tanggalnya ditulis langsung.</p>" },
        ] },
      ],
      cek: {
        q: "Kamu menggabung transaksi dengan kurs harian memakai <code>merge_asof</code> dan muncul error <code>left keys must be sorted</code>. Apa yang kurang?",
        opsi: [
          { t: "<code>sort_values</code> pada kolom waktu tabel kiri", benar: true, kenapa: "merge_asof menuntut kedua tabel terurut menaik menurut kolom waktunya." },
          { t: "<code>by=</code> untuk kolom mata uang transaksi", kenapa: "by dipakai untuk mencocokkan persis, bukan untuk mengurutkan." },
          { t: "<code>tolerance=</code> yang lebih lebar", kenapa: "tolerance membatasi jarak pasangan dan tidak berkaitan dengan urutan." },
        ],
      },
      latihan: ["py-12-21"],
    },
    {
      title: "Apakah angkamu sama dengan angka keuangan?",
      topik: "merge how=\"outer\", indicator, validate",
      isi: [
        `<p>Laporan hampir dikirim. Tim keuangan punya berkas sendiri, <code>finance_monthly.csv</code>. Menurut kamus data TokoKita, <code>gross_sales</code> di situ adalah total pembayaran berstatus <code>success</code> per bulan <b>tanggal bayar</b>. Hitung angka yang sama dari <code>payments</code>, lalu cocokkan bulan demi bulan.</p>
<p><code>how="outer"</code> menyimpan baris dari kedua sisi (FULL OUTER JOIN), <code>indicator=True</code> menulis asal setiap baris, dan <code>validate="one_to_one"</code> memastikan tiap bulan hanya sekali di kedua tabel.</p>`,
        { lang: "py", code: `import pandas as pd

payments = pd.read_csv("/data/app/payments.csv")
sukses = payments[payments["status"] == "success"]
kami = (sukses.assign(bln=sukses["paid_ts"].str[:7] + "-01")
        .groupby("bln", as_index=False)["amount"].sum())
keuangan = pd.read_csv("/data/raw/finance_monthly.csv")

cocok = keuangan.merge(kami, on="bln", how="outer", indicator=True, validate="one_to_one")
cocok["beda"] = cocok["gross_sales"] - cocok["amount"]
print(cocok["_merge"].value_counts())
print(cocok["beda"].abs().max())`, note: "22 bulan ada di kedua sisi, dan selisih terbesar 0. Tanpa <code>abs()</code>, selisih plus dan minus bisa saling menutupi saat dijumlah." },
        `<p>Cocok sempurna tidak selalu terjadi. Lihat bagaimana dua pemeriksaan itu bereaksi pada berkas yang rusak: satu bulan hilang, satu bulan tertulis dua kali.</p>`,
        { lang: "py", code: `import pandas as pd

kami = pd.DataFrame({"bln": ["2025-08-01", "2025-09-01", "2025-10-01"], "amount": [100, 200, 300]})
kurang = pd.DataFrame({"bln": ["2025-08-01", "2025-10-01"], "gross_sales": [100, 300]})
m = kurang.merge(kami, on="bln", how="outer", indicator=True)
print(m.to_string(index=False))

kembar = pd.concat([kurang, kurang.tail(1)])
try:
    kembar.merge(kami, on="bln", validate="one_to_one")
except pd.errors.MergeError as e:
    print("MergeError:", e)`, note: "Baris September bertanda <code>right_only</code>: hanya ada di hitunganmu. Bulan kembar menghentikan merge sebelum angkanya terhitung dua kali." },
        `<aside class="kerja"><p>Di pipeline, ubah pemeriksaan ini menjadi <code>assert</code> atau <code>raise</code>: kalau ada baris yang bukan <code>both</code> atau selisih melewati batas yang disepakati, hentikan pengiriman laporan.</p></aside>
<blockquote class="tiket" lang="en"><b>Head of finance, email</b><p>Before you send the monthly sales pack, reconcile it against our ledger month by month and list any month that doesn't tie out.</p></blockquote>
<p><i>Reconcile</i> berarti mencocokkan dua sumber, <i>ledger</i> buku catatan keuangan, dan <i>tie out</i> berarti angkanya sama. Kata penentunya <i>month by month</i> dan <i>list</i>: total yang sama belum cukup, dan bulan yang bermasalah harus disebut.</p>`,
      ],
      cek: {
        q: "Total 22 bulan milikmu sama persis dengan total keuangan. Kenapa masih perlu dicocokkan per bulan?",
        opsi: [
          { t: "Selisih antar bulan bisa saling menutupi", benar: true, kenapa: "Satu bulan lebih dan bulan lain kurang dengan jumlah sama tidak terlihat di total." },
          { t: "Total di pandas sering salah karena pembulatan", kenapa: "Angka di sini bilangan bulat rupiah. Masalahnya bukan di penjumlahan." },
          { t: "merge baru bisa dijalankan kalau dipecah per bulan", kenapa: "merge bisa dipakai di kunci apa pun. Alasannya ada pada arti angkanya." },
        ],
      },
      latihan: ["py-12-22"],
    },
  ],
  perintah: [
    { kelompok: "Hitungan per kelompok", bentuk: "df.groupby(\"k\")[\"v\"].transform(\"sum\")", arti: "Angka kelompok di setiap baris, seperti SUM OVER PARTITION BY." },
    { bentuk: "s.rank(method=\"min\", ascending=False)\ns.rank(method=\"max\", pct=True)", arti: "Peringkat. Bawaannya average dan menaik." },
    { bentuk: "df.nlargest(n, \"v\", keep=\"all\")\ndf.nsmallest(n, \"v\")", arti: "n baris terbesar atau terkecil." },
    { bentuk: "df.loc[df.groupby(\"k\")[\"v\"].idxmax()]", arti: "Baris juara tiap kelompok. idxmax memberi label, bukan nilai." },
    { bentuk: "df.sort_values(\"v\").groupby(\"k\").head(n)", arti: "n baris pertama tiap kelompok." },
    { kelompok: "Urutan dan jendela", bentuk: "s.cumsum()\ndf.groupby(\"k\").cumcount()", arti: "Total berjalan dan nomor urut. Urutkan dulu." },
    { bentuk: "s.shift(1)\ns.diff()\ns.pct_change()", arti: "Nilai sebelumnya, selisih, dan perubahan. Dihitung per baris, bukan per hari." },
    { bentuk: "s.rolling(3, min_periods=1).mean()\ns.rolling(\"3D\").sum()", arti: "Jendela baris atau jendela waktu." },
    { bentuk: "s.expanding().mean()", arti: "Dari baris pertama sampai baris ini." },
    { kelompok: "Mengubah bentuk", bentuk: "df.pivot_table(index=\"a\", columns=\"b\", values=\"v\", aggfunc=\"sum\", fill_value=0, margins=True)", arti: "Ringkas dan putar. Bawaan aggfunc adalah rata-rata." },
    { bentuk: "df.pivot(index=\"a\", columns=\"b\", values=\"v\")", arti: "Putar tanpa menghitung. Gagal kalau ada pasangan kembar." },
    { bentuk: "df.melt(id_vars=\"a\", var_name=\"nama\", value_name=\"isi\")", arti: "Lebar menjadi panjang." },
    { bentuk: "s.unstack()\ndf.stack()", arti: "Memindahkan tingkat label ke kolom, dan sebaliknya." },
    { bentuk: "df.reset_index()\ndf.rename_axis(columns=None)", arti: "Label menjadi kolom biasa, dan membuang nama kumpulan kolom." },
    { bentuk: "df.reindex(columns=[\"a\", \"b\"], fill_value=0)", arti: "Memaksa daftar kolom yang tetap." },
    { bentuk: "pd.concat([a, b], keys=[\"x\", \"y\"])", arti: "Menumpuk sambil mencatat asal potongan." },
    { bentuk: "pd.crosstab(df[\"a\"], df[\"b\"], normalize=\"index\")", arti: "Jumlah atau bagian baris per pasangan nilai." },
    { bentuk: "s.value_counts(normalize=True)", arti: "Bagian setiap nilai." },
    { kelompok: "Nilai dan sebaran", bentuk: "pd.cut(s, bins=[0, 10, 20], labels=[\"a\", \"b\"], right=True)", arti: "Kelompok menurut batas yang kamu tentukan." },
    { bentuk: "pd.qcut(s, 4)", arti: "Kelompok berisi kurang lebih sama banyak." },
    { bentuk: "s.describe()\ns.quantile(0.95)", arti: "Ringkasan dan persentil." },
    { bentuk: "s.clip(lower=0, upper=100)", arti: "Memangkas nilai ke dalam batas." },
    { bentuk: "np.where(syarat, a, b)\nnp.select(syarat_list, hasil_list, default=x)", arti: "CASE WHEN untuk seluruh kolom." },
    { bentuk: "s.map({\"lama\": \"baru\"})", arti: "Ganti menurut daftar. Yang tidak terdaftar menjadi NaN." },
    { bentuk: "df.apply(fungsi, axis=1)\ndf.map(fungsi)", arti: "Memanggil fungsi per baris atau per sel. Lambat; pakai kalau tidak ada cara kolom." },
    { bentuk: "import time\ntime.perf_counter()", arti: "Jam untuk mengukur lama kerja, dalam detik." },
    { bentuk: "df.assign(x=pd.col(\"a\") + 1).pipe(fungsi)", arti: "Merangkai langkah tanpa variabel sementara." },
    { kelompok: "Data bersarang dan penggabungan", bentuk: "df.explode(\"kolom\", ignore_index=True)", arti: "Satu baris untuk setiap isi list." },
    { bentuk: "pd.json_normalize(data, record_path=\"items\", meta=[\"id\"])", arti: "Meratakan dict dan list bersarang." },
    { bentuk: "pd.merge_asof(kiri, kanan, on=\"waktu\", by=\"k\", direction=\"backward\")", arti: "Pasangan terdekat menurut waktu. Kedua tabel harus terurut." },
    { bentuk: "a.merge(b, on=\"k\", how=\"outer\", indicator=True, validate=\"one_to_one\")", arti: "Mencocokkan dua sumber dan memeriksa asal serta keunikan." },
  ],
  tsql: [],
  summary: [
    "<code>transform</code> memberi angka kelompok di setiap baris; <code>agg</code> satu baris per kelompok.",
    "<code>rank</code>: <code>min</code> = RANK, <code>dense</code> = DENSE_RANK, <code>first</code> = ROW_NUMBER. Bawaannya <code>average</code> dan menaik.",
    "<code>cumsum</code>, <code>shift</code>, dan <code>rolling</code> mengikuti urutan baris, jadi urutkan dulu. <code>rolling(n)</code> kosong sampai ada n nilai.",
    "<code>pivot</code> hanya memindahkan, <code>pivot_table</code> menghitung (bawaan rata-rata). <code>melt</code> kebalikannya.",
    "Ratakan index bertingkat dengan <code>reset_index()</code> sebelum menyimpan hasil.",
    "<code>cut</code> memakai batas yang kamu tentukan, <code>qcut</code> membagi menurut jumlah baris.",
    "Operasi kolom dulu, <code>apply</code> paling akhir.",
    "Di pandas 3.0, ubah tabel lewat namanya sendiri dalam satu langkah.",
    "<code>merge_asof</code> mencari harga atau kurs yang berlaku saat kejadian.",
    "Cocokkan dengan sumber lain per kunci, dengan <code>indicator</code> dan <code>validate</code>.",
  ],
  drills,
};
