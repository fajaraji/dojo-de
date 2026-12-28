// Bab dbt lanjutan. Fakta dbt dibaca di docs.getdbt.com (28 Des 2026); sumber per klaim: docs/riset/2026-12-28-sumber-pipe-06.md.
// Kode Jinja dan YAML tidak bisa dijalankan di sini, jadi SQL hasil kompilasinya ditulis dan dijalankan di PostgreSQL latihan.
import { drills } from "./soal/pipe-06.js";

const STG = `create schema dbt_dev;
create view dbt_dev.stg_app__orders as
select order_id, customer_id, order_ts::date as order_date,
       lower(trim(channel)) as channel, lower(trim(status)) as status, updated_at
from app.orders;
create view dbt_dev.stg_app__order_items as
select order_id, line_no, product_id, qty, unit_price, discount
from app.order_items;`;

const MART = `${STG}
create view dbt_dev.fct_penjualan_bersih as
select i.order_id, o.order_date, o.channel,
       sum(i.qty * i.unit_price - i.discount) as penjualan_bersih
from dbt_dev.stg_app__order_items i
join dbt_dev.stg_app__orders o on o.order_id = i.order_id
where o.status = 'completed'
group by i.order_id, o.order_date, o.channel;`;

export default {
  id: "pipe-06",
  part: "pipeline",
  title: "dbt lanjutan: macro, snapshot, seed, dan kontrak",
  topik: "macro dan Jinja, dbt_utils, unit test, contract, versi model, snapshot, incremental, Slim CI, semantic layer",
  lead: "Proyek dbt TokoKita kini dipakai empat orang, dan tiga tim melaporkan penjualan bersih dengan tiga angka. Di akhir bab kamu bisa mengunci definisinya di kode, mengujinya, mengubahnya tanpa mengagetkan pemakai, dan memeriksa hanya bagian yang berubah di setiap pull request.",
  minutes: 150,
  goals: [
    "Menulis macro Jinja yang berparameter dan membaca SQL hasil kompilasinya.",
    "Memakai paket dbt_utils lewat <code>packages.yml</code> dan <code>dbt deps</code>.",
    "Menulis uji generic berparameter, mengatur tingkat keparahan, dan menulis unit test.",
    "Mengunci bentuk tabel dengan model contract dan merilis versi baru sebuah model.",
    "Mendaftarkan exposure, lalu memilih semua model yang memasoknya.",
    "Memilih strategi snapshot dan strategi incremental dari bentuk datanya.",
    "Memakai hook, grants, tag, dan source_status.",
    "Menjelaskan Slim CI dengan <code>state:modified+</code> dan <code>--defer</code> lewat satu pull request.",
    "Mendefinisikan satu metrik di semantic layer.",
  ],
  terms: [
    { term: "hasil kompilasi", def: "SQL biasa yang dihasilkan dbt setelah semua Jinja di sebuah model diganti. Bisa dilihat dengan <code>dbt compile</code> di folder <code>target/compiled</code>." },
    { term: "paket dbt", def: "Proyek dbt milik orang lain yang dipasang ke proyekmu supaya macro dan ujinya bisa dipakai. Didaftarkan di <code>packages.yml</code> dan dipasang dengan <code>dbt deps</code>." },
    { term: "unit test dbt", def: "Uji yang memberi model baris masukan buatan, lalu membandingkan hasilnya dengan baris yang diharapkan. Yang diuji logika SQL-nya, bukan data asli." },
    { term: "model contract", def: "Janji bentuk sebuah model: nama dan tipe setiap kolom. Kalau hasil SELECT tidak cocok, dbt tidak membangun model itu." },
    { term: "versi model", def: "Beberapa bentuk dari model yang sama yang hidup berdampingan, misalnya v1 dan v2, supaya pemakai punya waktu berpindah." },
    { term: "exposure", def: "Catatan di proyek dbt tentang sesuatu di luar dbt yang memakai model, misalnya dashboard, beserta pemiliknya." },
    { term: "hook", def: "SQL yang dijalankan dbt pada saat tertentu, misalnya sesudah sebuah model dibangun atau di awal satu run." },
    { term: "grants", def: "Pengaturan dbt yang memberi hak baca atas tabel atau view hasil model, dan mencabut hak yang tidak lagi terdaftar." },
    { term: "tag", def: "Label yang ditempel pada model atau sumber daya lain, supaya bisa dipilih bersama dengan <code>--select tag:nama</code>." },
    { term: "slim ci", def: "Pemeriksaan pull request yang hanya membangun dan menguji model yang berubah beserta hilirnya, dengan meminjam model lain dari produksi." },
    { term: "defer", def: "Opsi dbt: model yang tidak dipilih dan belum ada di skemamu dibaca dari lingkungan yang dicatat di berkas manifest lama, biasanya produksi." },
    { term: "semantic model", def: "Keterangan di YAML yang memberi tahu dbt arti kolom sebuah model: kunci, dimensi, dan metrik yang dihitung darinya." },
    { term: "metrik", def: "Angka bisnis yang definisinya ditulis satu kali, misalnya penjualan bersih, lalu diminta dengan nama itu dari mana saja." },
  ],
  introduces: [],
  sections: [
    {
      title: "Tiga angka untuk satu nama",
      topik: "definisi metrik, dbt",
      isi: [
        `<p>Rapat Senin macet di angka pertama. Tim keuangan, pemasaran, dan operasional sama-sama membawa "penjualan bersih", dan ketiganya berbeda. Data sumbernya sama. Yang berbeda hanya syarat yang ditulis masing-masing.</p>
<blockquote class="tiket" lang="en"><b>Head of analytics, ticket</b><p>Pick one definition of net sales and make sure nobody can silently change it.</p></blockquote>
<p><i>One definition</i> berarti satu rumus yang dipakai semua orang. <i>Silently change</i> berarti mengubah tanpa diketahui: perubahan harus lewat pemeriksaan yang bisa gagal.</p>`,
        { sql: "select sum(i.qty * i.unit_price - i.discount) as semua_pesanan,\n       sum(i.qty * i.unit_price - i.discount)\n         filter (where o.status <> 'cancelled') as tanpa_batal,\n       sum(i.qty * i.unit_price - i.discount)\n         filter (where o.status = 'completed') as hanya_selesai\nfrom app.orders o\njoin app.order_items i on i.order_id = o.order_id;",
          note: "Tiga angka di atas berasal dari baris yang sama. Selisih angka pertama dan ketiga adalah nilai pesanan yang batal, dikembalikan, masih diproses, atau masih dikirim." },
        `<p>Direktur memutuskan: <b>penjualan bersih</b> adalah nilai barang sesudah potongan, tanpa ongkir, dari pesanan berstatus <code>completed</code>. Untuk delapan pesanan 104487 sampai 104494 hasilnya 2.381.000, dari nilai barang 3.061.200.</p>
<p>Proyek dbt dari <a href="#pipe-04">bab 27</a> sudah punya <code>ref()</code>, uji bawaan, seed, snapshot, dan macro sederhana. Di bab ini setiap alat itu diperdalam, ditambah contract, versi, dan Slim CI. Jinja (template yang menghasilkan SQL) dan YAML (berkas pengaturan) tidak bisa dijalankan di browser. Jadi setiap potongan Jinja disertai SQL hasil kompilasinya, ditulis mengikuti aturan Jinja, dan SQL itu yang kamu jalankan di sini. Untuk mencoba dbt sungguhan, pakai dbt Core di laptop seperti di bab dbt.</p>`,
      ],
      cek: {
        q: "Laporan keuangan menyebut penjualan bersih 5.429.031.900. Syarat apa yang hampir pasti dipakai?",
        opsi: [
          { t: "Semua pesanan kecuali yang batal", benar: true, kenapa: "Angkanya persis kolom tanpa_batal. Pesanan yang dikembalikan masih ikut, padahal definisi baru membuangnya." },
          { t: "Semua pesanan, apa pun statusnya", kenapa: "Itu kolom semua_pesanan, 5.782.717.000, yang lebih besar karena pesanan batal ikut." },
          { t: "Hanya pesanan berstatus completed", kenapa: "Itu kolom hanya_selesai, 5.244.095.600, definisi yang sekarang disepakati." },
        ],
      },
      latihan: ["pipe-06-01"],
    },
    {
      title: "Rumus yang sama ditulis di enam tempat",
      topik: "Jinja, macro berparameter",
      isi: [
        `<p>Kamu mencari <code>qty * unit_price - discount</code> di proyek dan menemukannya di enam model, dua di antaranya dengan awalan alias <code>i</code> di depan nama kolom. Kalau besok potongan voucher ikut dikurangkan, enam berkas harus diubah, dan satu pasti terlewat.</p>
<p>Macro dari bab dbt menerima nama kolom. Sekarang ia juga menerima <b>nilai bawaan</b> (nilai yang dipakai kalau argumen tidak ditulis) dan bercabang dengan <code>if</code>. Tanda <code>~</code> menyambung teks di Jinja, dan tanda <code>-</code> di dalam <code>{%</code> atau <code>-%}</code> membuang spasi dan baris kosong di sisi itu.</p>`,
        { lang: "file", filename: "macros/nilai_baris.sql", code: "{% macro nilai_baris(alias='') -%}\n  {%- set p = alias ~ '.' if alias else '' -%}\n  ({{ p }}qty * {{ p }}unit_price - {{ p }}discount)\n{%- endmacro %}\n\n{# di model: #}\nsum({{ nilai_baris('i') }}) as penjualan_bersih",
          note: "<code>{# #}</code> adalah komentar Jinja, hilang dari hasil kompilasi. Komentar SQL <code>--</code> tetap ikut ke database." },
        `<p>Perhatikan sepasang kurung di dalam macro. Macro hanya menyisipkan <b>teks</b>. Ia tidak tahu bahwa hasilnya akan dikalikan. Coba hitung PPN 11% untuk satu baris pesanan 104493 dengan dan tanpa kurung:</p>`,
        { judul: "Teks yang disisipkan, lalu dikalikan 0,11",
          banding: [
            { nama: "Macro dengan kurung", sql: "select (qty * unit_price - discount) * 0.11 as ppn\nfrom app.order_items\nwhere order_id = 104493 and line_no = 1;", t: "<p>Nilai baris 520.400 dikali 0,11. Benar.</p>" },
            { nama: "Macro tanpa kurung", sql: "select qty * unit_price - discount * 0.11 as ppn\nfrom app.order_items\nwhere order_id = 104493 and line_no = 1;", t: "<p>Hanya potongan 27.400 yang dikali 0,11, karena perkalian didahulukan. Hasilnya 544.786, dan database tidak memberi error apa pun.</p>" },
          ] },
        `<p>Status penjualan juga dijadikan macro, lalu model mart memakai keduanya:</p>`,
        { lang: "file", filename: "models/marts/fct_penjualan_bersih.sql", code: "{% macro status_penjualan(alias='o') %}\n  {{ alias }}.status = 'completed'\n{% endmacro %}\n\nselect i.order_id, o.order_date, o.channel,\n       sum({{ nilai_baris('i') }}) as penjualan_bersih\nfrom {{ ref('stg_app__order_items') }} i\njoin {{ ref('stg_app__orders') }} o on o.order_id = i.order_id\nwhere {{ status_penjualan('o') }}\ngroup by 1, 2, 3",
          note: "Macro <code>status_penjualan</code> aslinya disimpan di folder <code>macros</code>. Ditulis di sini supaya kelihatan sekaligus." },
        { sql: "select i.order_id, o.order_date, o.channel,\n       sum((i.qty * i.unit_price - i.discount)) as penjualan_bersih\nfrom dbt_dev.stg_app__order_items i\njoin dbt_dev.stg_app__orders o on o.order_id = i.order_id\nwhere o.status = 'completed'\n  and i.order_id between 104487 and 104494\ngroup by 1, 2, 3\norder by 1;", setup: STG,
          note: "Ini isi berkas di <code>target/compiled</code> (ditambah syarat delapan pesanan). Lima pesanan selesai, totalnya 2.381.000. Nama <b>hasil kompilasi</b> dipakai untuk SQL seperti ini: tidak ada lagi tanda Jinja." },
      ],
      cek: {
        q: "Macro <code>nilai_baris()</code> dipanggil tanpa argumen. Apa teks yang disisipkan?",
        opsi: [
          { t: "Error karena alias belum diberi nilai", kenapa: "alias punya nilai bawaan teks kosong, jadi pemanggilan tanpa argumen sah." },
          { t: "(qty * unit_price - discount)", benar: true, kenapa: "Dengan alias kosong, awalan p juga kosong, sehingga nama kolom ditulis polos." },
          { t: "(.qty * .unit_price - .discount)", kenapa: "Titik hanya disambung kalau alias berisi teks. Cabang if mencegah titik yang menggantung." },
        ],
      },
      latihan: ["pipe-06-02"],
    },
    {
      title: "Daftar kolomnya dibaca dari data",
      topik: "run_query, loop, var, target",
      isi: [
        `<p>Tim penjualan minta satu kolom penjualan bersih per channel. Kalau daftarnya diketik <code>['android', 'ios', 'web']</code>, channel baru minggu depan diam-diam hilang dari laporan. Jinja bisa bertanya ke database saat kompilasi.</p>
<p><code>run_query</code> menjalankan SQL dan mengembalikan tabel hasilnya. Ia hanya boleh dipakai pada tahap <code>execute</code>, yaitu saat dbt benar-benar menjalankan, bukan saat ia sekadar membaca berkas untuk mencari ketergantungan. Karena itu dibungkus <code>if</code>.</p>`,
        { lang: "file", filename: "models/marts/penjualan_per_channel.sql", code: "{% set q %}\n  select distinct channel from {{ ref('stg_app__orders') }} order by 1\n{% endset %}\n\n{% if execute %}\n  {% set daftar = run_query(q).columns[0].values() %}\n{% else %}\n  {% set daftar = [] %}\n{% endif %}\n\nselect date_trunc('month', order_date)::date as bulan,\n{% for c in daftar %}\n  sum(penjualan_bersih) filter (where channel = '{{ c }}') as {{ c }}\n  {%- if not loop.last %},{% endif %}\n{% endfor %}\nfrom {{ ref('fct_penjualan_bersih') }}\ngroup by 1" },
        `<p>Untuk data TokoKita, hasil kompilasinya begini:</p>`,
        { sql: "select date_trunc('month', order_date)::date as bulan,\n  sum(penjualan_bersih) filter (where channel = 'android') as android,\n  sum(penjualan_bersih) filter (where channel = 'ios') as ios,\n  sum(penjualan_bersih) filter (where channel = 'web') as web\nfrom dbt_dev.fct_penjualan_bersih\nwhere order_date >= '2025-08-01'\ngroup by 1\norder by 1;", setup: MART,
          note: "Tiga bulan, satu kolom per channel. Baris <code>where</code> ditambahkan di sini supaya tabelnya pendek. Kalau channel keempat muncul, kompilasi berikutnya menambah kolomnya sendiri." },
        `<h3>Nilai dari luar dan dari lingkungan</h3>
<p>Dua sumber nilai lain sering muncul. <code>var('bulan_mulai', '2024-01-01')</code> membaca variabel proyek, dengan nilai bawaan di argumen kedua; kamu bisa menimpanya lewat <code>dbt run --vars '{"bulan_mulai": "2025-01-01"}'</code>. <code>target.name</code> berisi nama target yang sedang dipakai, sehingga <code>{% if target.name == 'dev' %} ... {% endif %}</code> bisa membatasi data hanya di laptop.</p>
<p>Hati-hati: kolom yang dibuat dari data berarti bentuk tabel bisa berubah tanpa ada perubahan kode. Model yang bentuk tabelnya dikunci dengan contract (bagian 7) tidak boleh dibuat begini.</p>`,
      ],
      cek: {
        q: "Kenapa <code>run_query</code> dibungkus <code>{% if execute %}</code>?",
        opsi: [
          { t: "Saat membaca berkas pertama kali, query belum dijalankan", benar: true, kenapa: "Di tahap itu run_query tidak mengembalikan tabel, sehingga mengambil kolomnya akan error." },
          { t: "Supaya query itu hanya jalan di target produksi", kenapa: "execute tidak membaca nama target. Pembatasan per target memakai target.name." },
          { t: "Supaya hasilnya disimpan sebagai tabel baru", kenapa: "run_query hanya mengembalikan hasil ke Jinja, tidak membuat tabel apa pun." },
        ],
      },
      latihan: ["pipe-06-03"],
    },
    {
      title: "Sudah ada yang menulis macro-nya",
      topik: "paket, dbt_utils, dbt deps",
      isi: [
        `<p>Tabel isi pesanan tidak punya satu kolom kunci. Kuncinya gabungan <code>order_id</code> dan <code>line_no</code>, sedangkan uji <code>unique</code> bawaan hanya menerima satu kolom. Sebelum menulis macro sendiri, lihat apakah sudah ada.</p>
<p><b>Paket dbt</b> adalah proyek dbt orang lain yang dipasang ke proyekmu. Yang paling sering dipakai <code>dbt_utils</code>. Versi terbaru yang tertulis di hub.getdbt.com saat bab ini ditulis (28 Desember 2026) adalah 1.4.2, untuk dbt 1.3.0 sampai sebelum 3.0.0.</p>`,
        { lang: "file", filename: "packages.yml", code: "packages:\n  - package: dbt-labs/dbt_utils\n    version: [\">=1.4.0\", \"<2.0.0\"]", note: "Paket juga bisa diambil dari Git (kunci <code>git:</code> dan <code>revision:</code>) atau folder lokal (<code>local:</code>). Paket dari hub lebih disukai karena dbt bisa menyelesaikan versi ganda." },
        { lang: "shell", code: "dbt deps\ndbt deps --upgrade", note: "<code>dbt deps</code> memasang paket ke folder <code>dbt_packages/</code> (jangan di-commit) dan menulis <code>package-lock.yml</code> (commit). Selama daftar paket tidak berubah, pemasangan berikutnya memakai versi di berkas lock. <code>--upgrade</code> mengambil versi baru." },
        `<p>Dua hal yang dipakai di proyek TokoKita. Macro <code>dbt_utils.generate_surrogate_key</code> membuat kunci tunggal dari beberapa kolom: setiap kolom diubah ke teks, NULL diganti teks penanda khusus, digabung dengan <code>-</code>, lalu di-hash dengan <code>md5</code> (rumus yang mengubah teks apa pun menjadi 32 huruf dan angka). Uji <code>dbt_utils.unique_combination_of_columns</code> memeriksa gabungan kolom.</p>`,
        { lang: "file", filename: "models/staging/_staging.yml (potongan)", code: "models:\n  - name: stg_app__order_items\n    data_tests:\n      - dbt_utils.unique_combination_of_columns:\n          arguments:\n            combination_of_columns: [order_id, line_no]\n\n# di model SQL:\n#   {{ dbt_utils.generate_surrogate_key(['order_id', 'line_no']) }} as order_line_key" },
        { sql: "select order_id, line_no,\n  md5(coalesce(cast(order_id as text), '_dbt_utils_surrogate_key_null_')\n      || '-' ||\n      coalesce(cast(line_no as text), '_dbt_utils_surrogate_key_null_')) as order_line_key\nfrom app.order_items\nwhere order_id = 104490\norder by line_no;",
          note: "Bentuk yang dihasilkan macro itu untuk PostgreSQL, ditulis menurut penjelasan paketnya. Tiga baris pesanan mendapat tiga kunci berbeda." },
        `<p>Uji kombinasi kolom di atas pada dasarnya <code>group by order_id, line_no having count(*) &gt; 1</code>. Paket ini juga punya macro <code>date_spine</code> (deret tanggal) dan uji <code>accepted_range</code> (nilai dalam rentang). Kalau satu macro paket perlu diganti versimu sendiri, pengaturan <code>dispatch</code> di <code>dbt_project.yml</code> menentukan folder mana yang dicari dulu.</p>`,
      ],
      cek: {
        q: "Rekanmu menambah <code>dbt_utils</code> di <code>packages.yml</code>, tetapi <code>dbt run</code> bilang macro tidak ditemukan. Apa yang terlewat?",
        opsi: [
          { t: "Menambah nama paket di dbt_project.yml", kenapa: "Cukup di packages.yml. dbt_project.yml mengatur proyekmu sendiri." },
          { t: "Menjalankan dbt deps", benar: true, kenapa: "packages.yml hanya daftar. Kode paket baru ada di dbt_packages/ setelah dbt deps." },
          { t: "Menulis macro itu di folder macros", kenapa: "Itu malah menyalin isi paket. Gunakan paket setelah terpasang." },
        ],
      },
      latihan: ["pipe-06-04"],
    },
    {
      title: "Aturan baru, dengan angka batas",
      topik: "uji generic berargumen, uji singular, severity, store_failures",
      isi: [
        `<p>Tim keuangan menemukan baris dengan potongan seperempat nilai barang. Aturan barunya: potongan per baris tidak boleh lebih dari 20% nilai barang. Sebelum menulis uji, hitung dulu akibatnya.</p>`,
        { sql: "select count(*) filter (where discount > qty * unit_price * 0.2) as lewat_20_persen,\n       count(*) filter (where discount > qty * unit_price * 0.25) as lewat_25_persen,\n       count(*) as semua_baris\nfrom app.order_items;",
          note: "405 dari 28.495 baris melewati 20%. Kalau uji dipasang dengan pengaturan bawaan, run malam ini gagal." },
        `<p>Di bab dbt, uji generic (<i>generic test</i>) hanya menerima model dan kolom. Uji juga boleh punya argumen sendiri, di sini <code>batas</code>. Argumennya ditulis di bawah <code>arguments</code>. Generic test cukup ditulis sekali, lalu dipasang di kolom mana pun lewat YAML, dengan argumen berbeda-beda.</p>`,
        { lang: "file", filename: "tests/generic/potongan_wajar.sql dan _staging.yml", code: "{% test potongan_wajar(model, column_name, batas) %}\nselect *\nfrom {{ model }}\nwhere {{ column_name }} > qty * unit_price * {{ batas }}\n{% endtest %}\n\n# _staging.yml\n      - name: discount\n        data_tests:\n          - potongan_wajar:\n              arguments:\n                batas: 0.2\n              config:\n                severity: error\n                warn_if: \">0\"\n                error_if: \">1000\"\n                store_failures: true" },
        `<p>Dengan <code>severity: error</code> (bawaan), dbt memeriksa <code>error_if</code> lebih dulu. Kalau syaratnya terpenuhi, hasilnya error. Kalau tidak, ia memeriksa <code>warn_if</code>. Nilai bawaan keduanya <code>!=0</code>. Dengan <code>severity: warn</code>, <code>error_if</code> tidak diperiksa sama sekali.</p>
<p>Jadi 405 baris di atas memicu peringatan, bukan error. <code>store_failures: true</code> menyimpan baris yang gagal ke skema bernama skema target ditambah <code>_dbt_test__audit</code>, dan setiap jalan menimpa hasil sebelumnya. Uji juga bisa dibatasi dengan <code>where</code> dan jumlah baris yang disimpan dibatasi dengan <code>limit</code>.</p>
<h3>Uji singular (singular test) untuk aturan lintas tabel</h3>
<p>Uji generic cocok untuk aturan yang berulang pada kolom. Aturan "total mart sama dengan total sumber" hanya berlaku sekali dan membaca dua tabel, jadi ditulis sebagai <i>singular test</i> di folder <code>tests</code>. Lulus kalau nol baris.</p>`,
        { sql: "select sumber, mart\nfrom (\n  select (select sum(i.qty * i.unit_price - i.discount)\n          from dbt_dev.stg_app__order_items i\n          join dbt_dev.stg_app__orders o on o.order_id = i.order_id\n          where o.status = 'completed') as sumber,\n         (select sum(penjualan_bersih)\n          from dbt_dev.fct_penjualan_bersih) as mart\n) t\nwhere sumber is distinct from mart;", setup: MART, expectEmpty: true,
          note: "Tidak ada baris, jadi lulus. Kalau mart kehilangan pesanan, satu baris berisi dua angka yang berbeda muncul." },
      ],
      cek: {
        q: "Sebuah uji diatur <code>severity: warn</code> dengan <code>error_if: \">10\"</code>, lalu gagal pada 500 baris. Apa hasilnya?",
        opsi: [
          { t: "Error karena jumlahnya melebihi 10 baris", kenapa: "error_if tidak diperiksa kalau severity warn." },
          { t: "Peringatan saja", benar: true, kenapa: "Dengan severity warn hanya warn_if yang diperiksa, jadi uji tidak pernah menghasilkan error." },
          { t: "Lulus karena tidak ada warn_if tertulis", kenapa: "warn_if punya bawaan !=0, sehingga 500 baris tetap memberi peringatan." },
        ],
      },
      latihan: ["pipe-06-05", "pipe-06-06"],
    },
    {
      title: "Bagaimana menguji rumus tanpa menunggu data buruk?",
      topik: "unit test",
      isi: [
        `<p>Uji data memeriksa baris yang ada. Ia tidak bisa mengatakan apakah rumusmu benar untuk kasus yang belum pernah terjadi, misalnya pesanan batal yang berisi barang mahal. <b>Unit test dbt</b> memberi model baris masukan buatan, lalu membandingkan hasilnya dengan baris yang kamu harapkan.</p>`,
        { lang: "file", filename: "models/marts/_unit_tests.yml", code: "unit_tests:\n  - name: hanya_pesanan_selesai\n    model: fct_penjualan_bersih\n    given:\n      - input: ref('stg_app__orders')\n        rows:\n          - {order_id: 1, status: completed, channel: web, order_date: 2025-10-01}\n          - {order_id: 2, status: cancelled, channel: web, order_date: 2025-10-01}\n      - input: ref('stg_app__order_items')\n        rows:\n          - {order_id: 1, qty: 2, unit_price: 10000, discount: 1000}\n          - {order_id: 2, qty: 1, unit_price: 5000, discount: 0}\n    expect:\n      rows:\n        - {order_id: 1, penjualan_bersih: 19000}",
          note: "Cukup tulis kolom yang dipakai uji. Semua <code>ref</code> yang dipakai model harus muncul di <code>given</code>. Berkas unit test harus di folder <code>models</code>, bukan <code>tests</code>." },
        `<p>SQL di bawah meniru yang dilakukan uji itu: masukan menjadi CTE, model dijalankan di atasnya, lalu dibandingkan dengan harapan.</p>`,
        { judul: "Model benar dan model yang lupa menyaring status",
          banding: [
            { nama: "Menyaring completed", sql: "with o (order_id, status) as (values (1, 'completed'), (2, 'cancelled')),\ni (order_id, qty, unit_price, discount) as (values (1, 2, 10000, 1000), (2, 1, 5000, 0)),\nharap (order_id, penjualan_bersih) as (values (1, 19000)),\nhasil as (\n  select i.order_id, sum(i.qty * i.unit_price - i.discount) as penjualan_bersih\n  from i join o on o.order_id = i.order_id\n  where o.status = 'completed'\n  group by 1\n)\nselect coalesce(h.order_id, m.order_id) as order_id,\n       m.penjualan_bersih as hasil, h.penjualan_bersih as harapan,\n       case when m.penjualan_bersih is distinct from h.penjualan_bersih\n            then 'beda' else 'cocok' end as status\nfrom harap h full join hasil m on m.order_id = h.order_id;", t: "<p>Satu baris, cocok: uji lulus.</p>" },
            { nama: "Lupa menyaring", sql: "with o (order_id, status) as (values (1, 'completed'), (2, 'cancelled')),\ni (order_id, qty, unit_price, discount) as (values (1, 2, 10000, 1000), (2, 1, 5000, 0)),\nharap (order_id, penjualan_bersih) as (values (1, 19000)),\nhasil as (\n  select i.order_id, sum(i.qty * i.unit_price - i.discount) as penjualan_bersih\n  from i join o on o.order_id = i.order_id\n  group by 1\n)\nselect coalesce(h.order_id, m.order_id) as order_id,\n       m.penjualan_bersih as hasil, h.penjualan_bersih as harapan,\n       case when m.penjualan_bersih is distinct from h.penjualan_bersih\n            then 'beda' else 'cocok' end as status\nfrom harap h full join hasil m on m.order_id = h.order_id\norder by 1;", t: "<p>Pesanan 2 ikut muncul padahal tidak diharapkan. Uji gagal sebelum angkanya sampai ke keuangan.</p>" },
          ] },
        `<p>Model incremental butuh dua tambahan, karena di unit test belum ada tabel lama. Kamu yang menentukan apakah <code>is_incremental()</code> dianggap benar, lewat kunci <code>overrides</code>. Isi tabel lamanya kamu tulis sebagai masukan bernama <code>this</code>, sama seperti <code>{{ this }}</code> di model. Unit test hanya untuk model SQL di proyekmu, tidak untuk materialized view. Induk model harus sudah ada di database, boleh kosong (<code>dbt run --select nama --empty</code>). dbt menganjurkan menjalankannya hanya di dev dan CI, karena masukannya tidak berubah: <code>dbt test --select "test_type:unit"</code>, dan di produksi dikecualikan dengan <code>--exclude-resource-type unit_test</code>.</p>`,
      ],
      cek: {
        q: "Uji <code>unique</code> dan <code>not_null</code> semuanya lulus, tetapi angka salah karena rumus potongan dibalik. Uji jenis apa yang menangkapnya?",
        opsi: [
          { t: "Uji accepted_values pada kolom status", kenapa: "Itu memeriksa daftar nilai status, bukan hitungan." },
          { t: "Unit test dengan baris masukan buatan", benar: true, kenapa: "Ia membandingkan hasil hitungan dengan angka yang kamu hitung sendiri." },
          { t: "source freshness pada tabel pesanan", kenapa: "Freshness hanya melihat umur data." },
        ],
      },
      latihan: ["pipe-06-07"],
    },
    {
      title: "Seseorang mengubah tipe kolom",
      topik: "contract, enforced, constraints",
      isi: [
        `<p>Selasa pagi dashboard penjualan kosong. Di satu pull request, <code>penjualan_bersih</code> diubah menjadi teks supaya "rapi" di ekspor. Uji <code>unique</code> dan <code>not_null</code> tetap lulus, karena keduanya tidak memeriksa tipe kolom. <b>Model contract</b> mengunci bentuk tabel: nama kolom dan tipenya.</p>`,
        { lang: "file", filename: "models/marts/_marts.yml", code: "models:\n  - name: fct_penjualan_bersih\n    config:\n      contract:\n        enforced: true\n    columns:\n      - name: order_id\n        data_type: integer\n        constraints:\n          - type: not_null\n      - name: order_date\n        data_type: date\n      - name: channel\n        data_type: text\n      - name: penjualan_bersih\n        data_type: numeric(14,2)\n        constraints:\n          - type: check\n            expression: \"penjualan_bersih >= 0\"" },
        `<p>Dengan <code>enforced: true</code>, semua kolom wajib punya <code>name</code> dan <code>data_type</code>. Sebelum membangun, dbt menjalankan pemeriksaan awal: apakah SELECT-nya menghasilkan kolom yang nama dan tipenya cocok? Urutan kolom tidak penting. Kalau tidak cocok, model tidak dibangun dan pesannya berbentuk seperti ini (contoh dari dokumentasi dbt):</p>
<pre><code>This model has an enforced contract that failed.
| column_name | definition_type | contract_type | mismatch_reason    |
| customer_id | TEXT            | INT           | data type mismatch |</code></pre>
<p>Pemeriksaan itu bisa ditiru dengan <code>information_schema</code> dari <a href="#model-10">bab 25</a>. Di sini view sengaja mengubah angka menjadi teks:</p>`,
        { sql: "with janji (kolom, tipe) as (values\n  ('order_id', 'integer'), ('order_date', 'date'),\n  ('channel', 'text'), ('penjualan_bersih', 'numeric')\n)\nselect j.kolom, c.data_type as tipe_model, j.tipe as tipe_janji,\n       case when c.data_type = j.tipe then 'cocok' else 'beda' end as status\nfrom janji j\nleft join information_schema.columns c\n  on c.table_schema = 'dbt_dev' and c.table_name = 'percobaan' and c.column_name = j.kolom\norder by 1;",
          setup: MART + "\ncreate view dbt_dev.percobaan as select order_id, order_date, channel, penjualan_bersih::text as penjualan_bersih from dbt_dev.fct_penjualan_bersih;",
          siap: "view <code>dbt_dev.percobaan</code> yang mengubah angka menjadi teks",
          note: "Satu baris beda: <code>penjualan_bersih</code> bertipe teks. Contract membandingkan tipe, tidak membandingkan panjang atau presisi: <code>varchar(256)</code> dan <code>varchar(257)</code> dianggap sama. Kolom <code>numeric</code> sebaiknya ditulis dengan presisi dan skala, karena dbt 1.7 ke atas memperingatkan kalau tidak." },
        `<p>Bagian <code>constraints</code> berbeda dari uji: database sendiri yang menolak barisnya. Menurut dokumentasi dbt, PostgreSQL bisa menegakkan <code>not_null</code>, <code>primary_key</code>, <code>foreign_key</code>, <code>unique</code>, dan <code>check</code>. Di platform lain sebagian hanya dicatat, jadi baca tabel dukungan per platform. Bentuk yang dibuat dbt setara dengan ini:</p>`,
        { sql: "create table dbt_dev.coba (\n  order_id integer not null,\n  penjualan_bersih numeric(14,2) check (penjualan_bersih >= 0)\n);\ninsert into dbt_dev.coba values (104487, -100);", setup: "create schema dbt_dev;", siap: "skema <code>dbt_dev</code>", galat: "23514",
          note: "Baris bernilai negatif ditolak sebelum masuk tabel. Uji dbt justru baru memeriksa sesudah tabel jadi." },
        `<p>Contract bisa dipakai pada model <code>table</code>, <code>view</code> (hanya nama dan tipe, tanpa <code>constraints</code>), dan <code>incremental</code> dengan <code>on_schema_change</code> bernilai <code>append_new_columns</code> atau <code>fail</code>. Tidak untuk <code>materialized view</code>, <code>ephemeral</code>, atau model Python.</p>`,
      ],
      cek: {
        q: "Model incremental yang diberi contract memakai <code>on_schema_change: sync_all_columns</code>. Kenapa dokumentasi dbt tidak mengizinkannya?",
        opsi: [
          { t: "Kolom bisa hilang tanpa versi baru", benar: true, kenapa: "Pilihan itu menghapus kolom yang tidak lagi ada di query, sehingga janji kepada pemakai bisa rusak." },
          { t: "Tabelnya harus dibangun ulang dari nol", kenapa: "Membangun ulang dipicu --full-refresh, bukan pilihan ini." },
          { t: "Contract tidak berlaku untuk incremental", kenapa: "Berlaku, dengan syarat append_new_columns atau fail." },
        ],
      },
      latihan: ["pipe-06-08"],
    },
    {
      title: "Nama kolomnya memang harus berubah",
      topik: "versions, latest_version, deprecation_date",
      isi: [
        `<p>Keuangan minta <code>penjualan_bersih</code> dinamai <code>penjualan_bersih_idr</code>, supaya jelas mata uangnya. Lima dashboard memakai nama lama. Mengganti langsung berarti lima dashboard rusak di hari yang sama.</p>
<p>Perubahan yang merusak pemakai: menghapus atau mengganti nama kolom, mengubah tipe, mengubah boleh-tidaknya NULL. Menambah kolom atau memperbaiki rumus tidak merusak. Untuk yang merusak, dbt menyediakan <b>versi model</b>: dua bentuk hidup berdampingan.</p>`,
        { lang: "file", filename: "models/marts/_marts.yml", code: "models:\n  - name: fct_penjualan_bersih\n    latest_version: 1\n    config:\n      contract:\n        enforced: true\n    columns:\n      - name: order_id\n        data_type: integer\n      - name: order_date\n        data_type: date\n      - name: channel\n        data_type: text\n      - name: penjualan_bersih\n        data_type: numeric(14,2)\n    versions:\n      - v: 1\n        deprecation_date: 2025-12-31\n      - v: 2\n        columns:\n          - include: all\n            exclude: [penjualan_bersih]\n          - name: penjualan_bersih_idr\n            data_type: numeric(14,2)",
          note: "Berkas SQL-nya <code>fct_penjualan_bersih_v1.sql</code> dan <code>_v2.sql</code>, dan tabel di database bernama sama dengan berkasnya. <code>latest_version: 1</code> membuat v2 masih berstatus calon." },
        `<p><code>ref('fct_penjualan_bersih')</code> tanpa angka selalu membaca versi <code>latest</code>. <code>ref('fct_penjualan_bersih', v=2)</code> mengunci versi 2. Sesudah para pemakai pindah, ubah <code>latest_version</code> menjadi 2. <code>deprecation_date</code> membuat dbt memperingatkan pemakai versi lama.</p>`,
        { sql: "select penjualan_bersih\nfrom dbt_dev.fct_penjualan_bersih_v2\nlimit 1;", setup: MART + "\ncreate view dbt_dev.fct_penjualan_bersih_v2 as select order_id, order_date, channel, penjualan_bersih as penjualan_bersih_idr from dbt_dev.fct_penjualan_bersih;", galat: "42703",
          note: "Inilah yang dialami pemakai kalau nama kolom diganti tanpa versi: kolomnya tidak ada. Selama v1 tetap dibangun, query lama terus jalan." },
        `<p>Nama tabel tanpa akhiran juga bisa dibuat sebagai view yang selalu menunjuk versi terbaru, lewat <code>latest_version_pointer</code>. Jangan membuat versi baru untuk setiap perbaikan kecil: setiap versi berarti dua tabel yang dibangun dan dijaga.</p>`,
      ],
      cek: {
        q: "v2 sudah dibuat, <code>latest_version</code> masih 1. Model hilir memakai <code>ref('fct_penjualan_bersih')</code>. Apa yang dibacanya?",
        opsi: [
          { t: "Versi 2, karena nomornya paling besar", kenapa: "Nomor terbesar tidak otomatis terbaru. latest_version yang menentukan." },
          { t: "Versi 1", benar: true, kenapa: "ref tanpa angka mengikuti latest_version, dan v2 baru menjadi calon." },
          { t: "Tidak ada, ref harus menyebut angka", kenapa: "Angka versi boleh tidak ditulis sama sekali." },
        ],
      },
      latihan: ["pipe-06-09"],
    },
    {
      title: "Siapa yang rusak kalau model ini salah?",
      topik: "exposure, dbt docs, lineage",
      isi: [
        `<p>Sebelum mengubah <code>stg_app__orders</code>, kamu ingin tahu dashboard mana yang ikut terkena. Lineage dari <code>dbt docs</code> berhenti di model terakhir, karena dashboard ada di Power BI, di luar dbt. <b>Exposure</b> mencatat pemakai di luar itu.</p>`,
        { lang: "file", filename: "models/marts/_exposures.yml", code: "exposures:\n  - name: laporan_penjualan_harian\n    label: Laporan Penjualan Harian\n    type: dashboard\n    maturity: high\n    url: https://bi.contoh.test/penjualan\n    description: Dibaca direktur setiap pagi.\n    depends_on:\n      - ref('fct_penjualan_bersih')\n    owner:\n      name: Tim Keuangan\n      email: keuangan@contoh.test",
          note: "<code>name</code>, <code>type</code>, dan pemilik (<code>name</code> atau <code>email</code>) wajib. <code>type</code> salah satu dari dashboard, notebook, analysis, ml, atau application." },
        `<p>Setelah ini exposure muncul di situs <code>dbt docs generate</code> sebagai ujung diagram. Lalu kamu bisa menjalankan semua yang memasoknya:</p>`,
        { lang: "shell", code: "dbt ls --select +exposure:laporan_penjualan_harian\ndbt build --select +exposure:laporan_penjualan_harian", note: "Tanda <code>+</code> di depan berarti termasuk semua hulunya. <code>dbt ls</code> hanya menampilkan daftarnya." },
        `<p>Isi "semua hulu" bisa dihitung sendiri dari daftar ketergantungan. Setiap model menyebut apa yang ia baca:</p>`,
        { lang: "py", code: "baca = {\n    \"stg_app__orders\": [\"source.orders\"],\n    \"stg_app__order_items\": [\"source.order_items\"],\n    \"stg_app__customers\": [\"source.customers\"],\n    \"fct_penjualan_bersih\": [\"stg_app__orders\", \"stg_app__order_items\"],\n    \"dim_customers\": [\"stg_app__customers\"],\n    \"laporan_penjualan_harian\": [\"fct_penjualan_bersih\"],\n}\n\ndef hulu(nama):\n    hasil = set()\n    for induk in baca.get(nama, []):\n        hasil.add(induk)\n        hasil = hasil | hulu(induk)\n    return hasil\n\nfor n in sorted(hulu(\"laporan_penjualan_harian\")):\n    print(n)",
          note: "Lima nama: tiga lapis di atas dashboard. <code>dim_customers</code> tidak ikut, karena dashboard itu tidak membacanya." },
        `<p>Supaya arti kolom terlihat juga dari database, aktifkan <code>persist_docs</code> dengan <code>relation: true</code> dan <code>columns: true</code>. dbt menyalin <code>description</code> menjadi komentar tabel dan kolom. PostgreSQL termasuk adapter yang mendukungnya.</p>`,
      ],
      cek: {
        q: "Apa yang dipilih <code>dbt ls --select +exposure:laporan_penjualan_harian</code>?",
        opsi: [
          { t: "Hanya dashboard itu sendiri", kenapa: "Dashboard di luar dbt tidak dibangun. Yang dipilih sumber dayanya." },
          { t: "Semua model yang memasok dashboard", benar: true, kenapa: "Metode exposure memilih induk exposure, dan + menambah semua hulunya." },
          { t: "Semua model di hilir fct_penjualan_bersih", kenapa: "Arah itu memakai + di belakang nama." },
        ],
      },
      latihan: ["pipe-06-10"],
    },
    {
      title: "Sumbernya tidak punya kolom updated_at",
      topik: "snapshot, check, check_cols, dbt_valid_from",
      isi: [
        `<p>Tim pemasaran bertanya segmen pelanggan bulan Juni, sebelum program loyalitas diubah. Tabel pelanggan hanya menyimpan keadaan sekarang, dan salinan yang diambil dari sumber tidak punya kolom waktu perubahan. Strategi <code>timestamp</code> tidak bisa dipakai. Strategi <code>check</code> membandingkan isi kolom yang kamu daftar.</p>`,
        { lang: "file", filename: "snapshots/customers_snapshot.yml", code: "snapshots:\n  - name: customers_snapshot\n    relation: source('raw', 'customer_snapshot_terbaru')\n    config:\n      schema: snapshots\n      unique_key: customer_id\n      strategy: check\n      check_cols: ['city_id', 'segment']\n      hard_deletes: invalidate",
          note: "Sumber yang disebut adalah view berisi salinan paling baru. <code>hard_deletes</code> (dbt 1.9 ke atas) mengatur baris yang hilang dari sumber: <code>ignore</code> (bawaan, dibiarkan), <code>invalidate</code> (ditutup dengan mengisi <code>dbt_valid_to</code>), atau <code>new_record</code> (baris baru bertanda <code>dbt_is_deleted</code>)." },
        `<p>Pada strategi <code>check</code>, <code>dbt_valid_from</code> diisi waktu <code>dbt snapshot</code> berjalan, bukan waktu perubahan terjadi. Di bawah ini kamu meniru hasilnya kalau snapshot dijalankan di akhir setiap bulan, untuk pelanggan 110:</p>`,
        { sql: "with h as (\n  select customer_id, snapshot_date, city_id, segment,\n         lag(city_id::text || '|' || segment) over (partition by customer_id order by snapshot_date) as sebelumnya\n  from raw.customer_snapshot\n  where customer_id = 110\n)\nselect city_id, segment, snapshot_date as dbt_valid_from,\n       lead(snapshot_date) over (order by snapshot_date) as dbt_valid_to\nfrom h\nwhere sebelumnya is distinct from city_id::text || '|' || segment\norder by 3;",
          note: "Tiga versi: awal, saat segmen naik menjadi Silver, dan saat pindah kota. Versi terakhir punya <code>dbt_valid_to</code> kosong. Pertanyaan bulan Juni dijawab dengan baris yang rentangnya memuat 30 Juni. Tanggal ini tiruan, bukan keluaran dbt." },
        { judul: "Kolom mana yang masuk check_cols",
          banding: [
            { nama: "city_id dan segment", sql: "select count(*) as versi\nfrom (\n  select city_id::text || '|' || segment as k,\n         lag(city_id::text || '|' || segment) over (order by snapshot_date) as s\n  from raw.customer_snapshot where customer_id = 110\n) t where s is distinct from k;", t: "<p>Tiga versi.</p>" },
            { nama: "hanya city_id", sql: "select count(*) as versi\nfrom (\n  select city_id as k, lag(city_id) over (order by snapshot_date) as s\n  from raw.customer_snapshot where customer_id = 110\n) t where s is distinct from k;", t: "<p>Dua versi. Kenaikan ke Silver hilang tanpa jejak. Perubahan kolom yang tidak didaftar tidak membuat versi baru.</p>" },
          ] },
        `<p><code>check_cols: all</code> membandingkan semua kolom; dokumentasi dbt menganjurkan mendaftar kolomnya. Perubahan yang terjadi dan tertimpa di antara dua pemanggilan tidak terekam oleh kedua strategi. Kalau pemakai tidak suka NULL di <code>dbt_valid_to</code>, <code>dbt_valid_to_current</code> mengisi tanggal jauh di depan, dan <code>snapshot_meta_column_names</code> mengganti nama kolom bawaan.</p>`,
      ],
      cek: {
        q: "Snapshot <code>check</code> dijalankan 30 Juni dan 31 Juli. Pelanggan pindah kota 2 Juli. Apa isi <code>dbt_valid_from</code> versi barunya?",
        opsi: [
          { t: "2 Juli", kenapa: "Tanggal kejadian tidak ada di sumber. dbt tidak bisa mengetahuinya." },
          { t: "31 Juli", benar: true, kenapa: "Pada strategi check, waktu yang dipakai adalah waktu dbt snapshot berjalan." },
          { t: "30 Juni", kenapa: "Pada 30 Juni datanya belum berubah, jadi belum ada versi baru." },
        ],
      },
      latihan: ["pipe-06-11"],
    },
    {
      title: "Pesanan yang diulang: append, delete+insert, atau merge?",
      topik: "incremental_strategy, merge, delete+insert, on_schema_change",
      isi: [
        `<p>Ekstrak susulan membawa status baru pesanan 111445 dan pesanan baru 112008. Model incremental punya beberapa cara memasukkannya. <code>incremental_strategy</code> menentukan SQL yang dibuat dbt-postgres:</p>
<div class="tw"><table class="t"><tr><th>Strategi</th><th>Caranya</th><th>Kapan</th></tr>
<tr><td><code>append</code> (bawaan tanpa <code>unique_key</code>)</td><td>hanya menambah</td><td>kejadian yang tidak pernah berubah</td></tr>
<tr><td><code>delete+insert</code> (bawaan kalau <code>unique_key</code> diisi)</td><td>hapus kunci yang sama, lalu masukkan</td><td>baris diganti utuh</td></tr>
<tr><td><code>merge</code></td><td>satu perintah MERGE: perbarui atau tambah</td><td>perlu memperbarui sebagian kolom</td></tr>
<tr><td><code>microbatch</code></td><td>dipotong per rentang waktu di kolom <code>event_time</code></td><td>tabel kejadian sangat besar</td></tr></table></div>
<p><code>insert_overwrite</code> (mengganti satu partisi utuh) tidak ada di dbt-postgres.</p>`,
        { lang: "file", filename: "models/marts/orders_latest.sql", code: "{{ config(\n    materialized='incremental',\n    incremental_strategy='merge',\n    unique_key='order_id',\n    merge_update_columns=['status', 'updated_at']\n) }}\n\nselect order_id, status, updated_at\nfrom {{ ref('stg_raw__orders_landing') }}\n{% if is_incremental() %}\nwhere updated_at >= (select max(updated_at) from {{ this }})\n{% endif %}",
          note: "<code>merge_update_columns</code> membatasi kolom yang ditimpa. Ada juga <code>merge_exclude_columns</code> untuk kebalikannya." },
        { sql: "create temp table baru as\nselect order_id, status, updated_at from raw.orders_batch2\nwhere order_id in (111445, 112008);\n\nmerge into target t\nusing baru b on t.order_id = b.order_id\nwhen matched then update set status = b.status, updated_at = b.updated_at\nwhen not matched then insert (order_id, status, updated_at) values (b.order_id, b.status, b.updated_at);\n\nselect * from target order by order_id;",
          setup: "create temp table target as select order_id, status, updated_at from app.orders where order_id in (111445, 112006);",
          note: "Persis bentuk yang dipakai <code>merge</code>, dengan nama sederhana. 111445 berubah menjadi returned, 112008 bertambah, 112006 tidak disentuh." },
        `<p>Apa yang terjadi kalau ekstrak susulan memuat 111445 dua kali?</p>`,
        { judul: "Sumber berisi kunci ganda",
          banding: [
            { nama: "merge", sql: "merge into target t\nusing (values (111445, 'returned'), (111445, 'completed')) b(order_id, status)\n  on t.order_id = b.order_id\nwhen matched then update set status = b.status;", setup: "create temp table target as select order_id, status from app.orders where order_id = 111445;", galat: "21000", t: "<p>PostgreSQL menolak mengubah satu baris dua kali. Run gagal, tabel tidak berubah.</p>" },
            { nama: "delete+insert", sql: "create temp table baru (order_id integer, status text);\ninsert into baru values (111445, 'returned'), (111445, 'completed');\ndelete from target where order_id in (select order_id from baru);\ninsert into target select * from baru;\nselect * from target;", setup: "create temp table target as select order_id, status from app.orders where order_id = 111445;", t: "<p>Tidak ada error. Pesanan yang sama kini dua baris, dan yang menemukannya uji <code>unique</code>.</p>" },
          ] },
        `<p>Karena itu <code>unique_key</code> harus unik di data baru dan tidak boleh NULL. Kalau tabelnya besar, <code>incremental_predicates</code> menambah syarat pada tabel tujuan supaya MERGE tidak membaca semuanya. Kalau kolom model berubah, <code>on_schema_change</code> menentukan nasibnya: <code>ignore</code> (bawaan, kolom baru tidak ditambahkan), <code>fail</code>, <code>append_new_columns</code>, atau <code>sync_all_columns</code> (menambah dan menghapus). Tidak satu pun mengisi baris lama. Itu tugas <code>--full-refresh</code>.</p>`,
      ],
      cek: {
        q: "Model diberi kolom baru, <code>on_schema_change</code> tidak diatur. Apa yang terjadi pada run incremental berikutnya?",
        opsi: [
          { t: "Kolom ditambahkan dan baris lama diisi", kenapa: "Tidak ada pilihan yang mengisi baris lama. Perlu --full-refresh." },
          { t: "Kolom baru tidak masuk tabel", benar: true, kenapa: "Bawaannya ignore. Run tetap jalan, jadi mudah terlewat." },
          { t: "Run gagal karena kolom berbeda", kenapa: "Itu perilaku fail, yang harus ditulis sendiri." },
        ],
      },
      latihan: ["pipe-06-12", "pipe-06-13"],
    },
    {
      title: "Kode toko 007 berubah menjadi 7",
      topik: "seed column_types, source freshness, source_status",
      isi: [
        `<p>Daftar kode toko dimuat lewat seed, dan kode <code>007</code> tampil sebagai <code>7</code>. Seed membaca CSV dan menebak tipe kolom. Teks berisi angka dibaca sebagai angka:</p>`,
        { sql: "select '007'::integer as ditebak_angka, '007'::text as disimpan_teks;", note: "Nol di depan hilang begitu nilai menjadi angka." },
        `<p>Obatnya <code>column_types</code>, ditulis untuk seed tertentu:</p>`,
        { lang: "file", filename: "dbt_project.yml (potongan)", code: "seeds:\n  tokokita_dbt:\n    kode_toko:\n      +column_types:\n        kode_toko: varchar(3)\n        nama_toko: varchar(40)", note: "Sesudah mengubah tipe, jalankan <code>dbt seed --full-refresh</code> supaya tabelnya dibuat ulang. Tanpa itu dbt mengosongkan lalu mengisi tabel lama, sehingga tipe dan kolom baru tidak berlaku." },
        `<p>Pemisah selain koma diatur dengan <code>delimiter</code>. Hati-hati: <code>--full-refresh</code> pada seed memakai <code>drop cascade</code>, yang ikut menghapus objek yang bergantung pada tabel itu.</p>
<h3>Jangan membangun kalau sumbernya basi</h3>
<p>Di bab dbt, <code>dbt source freshness</code> memberi peringatan. Di produksi hasilnya dipakai untuk memutuskan apa yang dibangun. Pemeriksaan itu menulis berkas <code>sources.json</code>. Pada run berikutnya kamu memeriksa lagi, lalu <code>source_status:fresher+</code> membandingkan kedua hasil dan memilih sumber yang datanya lebih baru beserta hilirnya:</p>`,
        { lang: "shell", code: "dbt source freshness\ndbt build --select \"source_status:fresher+\" --state ./state-prod", note: "<code>state-prod</code> berisi berkas hasil run sebelumnya. Nama foldernya bebas." },
        `<p>Dua pengaturan yang menolong tabel besar: <code>filter</code> membatasi baris yang dibaca query freshness saja, dan <code>loaded_at_query</code> (dbt 1.10 ke atas) menulis query waktumu sendiri, misalnya waktu pemuatan lengkap yang terakhir. Pilih salah satu: menulis <code>loaded_at_field</code> dan <code>loaded_at_query</code> sekaligus pada satu sumber adalah error.</p>`,
      ],
      cek: {
        q: "Kamu mengubah tipe kolom seed di <code>dbt_project.yml</code>, lalu <code>dbt seed</code> biasa. Apa yang terjadi pada tabel lama?",
        opsi: [
          { t: "Tabelnya otomatis dibuat ulang", kenapa: "Membuat ulang tabel hanya dilakukan oleh --full-refresh." },
          { t: "Tabel dikosongkan dan diisi dengan tipe lama", benar: true, kenapa: "Seed biasa memakai truncate lalu insert, jadi struktur tabel tidak berubah." },
          { t: "Seed dihapus dari proyek dbt", kenapa: "Pengaturan tipe tidak menghapus apa pun." },
        ],
      },
      latihan: ["pipe-06-14"],
    },
    {
      title: "Setiap pagi, tim analis tidak bisa membaca tabelnya",
      topik: "hook, grants, tags, run-operation",
      isi: [
        `<p>Tabel mart dibuat ulang setiap malam, dan paginya tim analis mendapat "permission denied". Hak baca melekat pada tabel lama. Tabel baru tidak mewarisinya. Lihat sendiri:</p>`,
        { sql: "create role analis_laporan;\ncreate table dbt_dev.mart (id integer);\ngrant select on dbt_dev.mart to analis_laporan;\nselect has_table_privilege('analis_laporan', 'dbt_dev.mart', 'select') as sebelum;\ndrop table dbt_dev.mart;\ncreate table dbt_dev.mart (id integer);\nselect has_table_privilege('analis_laporan', 'dbt_dev.mart', 'select') as sesudah_dibuat_ulang;", setup: "create schema dbt_dev;", siap: "skema <code>dbt_dev</code>",
          note: "Hasil yang tampil adalah query terakhir: <code>false</code>. Role adalah nama pengguna atau kelompok di PostgreSQL; <code>grant select</code> memberinya hak baca." },
        { lang: "file", filename: "models/marts/_marts.yml dan dbt_project.yml", code: "# dbt_project.yml\nmodels:\n  tokokita_dbt:\n    marts:\n      +grants:\n        select: ['analis_laporan']\n\n# _marts.yml\n  - name: fct_penjualan_bersih\n    config:\n      grants:\n        '+select': ['tim_keuangan']\n      tags: ['keuangan']" },
        `<p>Dengan <code>grants</code>, dbt menjalankan <code>grant</code> dan <code>revoke</code> setiap kali model dibangun, sehingga hak di database sama dengan daftar. Pengaturan yang lebih khusus <b>mengganti</b> daftar yang lebih umum. Awalan <code>+</code> pada <code>'+select'</code> menambahkan, sehingga hasilnya dua penerima. Menghapus blok <code>grants</code> hanya membuat dbt berhenti mengurusnya; untuk mencabut semua, tulis <code>select: []</code>.</p>
<h3>Hook: SQL di saat tertentu</h3>
<p>Hal yang tidak bisa diatur <code>grants</code> memakai <b>hook</b>: <code>pre_hook</code> sebelum model dibangun, <code>post_hook</code> sesudahnya, dan <code>on-run-start</code> atau <code>on-run-end</code> di awal dan akhir satu run. Contoh yang sering dipakai adalah <code>post_hook: "analyze {{ this }}"</code> supaya statistik tabel baru diperbarui. Di PostgreSQL hook model berjalan dalam transaksi yang sama dengan modelnya, sehingga ikut dibatalkan kalau model gagal. SQL yang harus jalan di luar transaksi ditulis dengan <code>transaction: false</code>. Untuk tugas yang bukan bagian dari run, tulis macro lalu jalankan dengan <code>dbt run-operation nama</code>; macro itu harus menjalankan SQL-nya sendiri dengan <code>run_query</code>.</p>
<h3>Tag: memilih berdasarkan label</h3>
<p><b>Tag</b> mengelompokkan model tanpa peduli letak foldernya. <code>dbt build --select tag:keuangan</code> menjalankan semua yang berlabel itu, dan koma berarti irisan: <code>marts,tag:keuangan</code>.</p>`,
      ],
      cek: {
        q: "Folder marts memberi <code>select</code> ke <code>analis_laporan</code>. Satu model menulis <code>select: ['tim_keuangan']</code> tanpa awalan <code>+</code>. Siapa yang bisa membacanya?",
        opsi: [
          { t: "Keduanya, karena pengaturan digabung", kenapa: "Penggabungan hanya terjadi dengan awalan +." },
          { t: "Hanya tim_keuangan", benar: true, kenapa: "Pengaturan yang lebih khusus mengganti seluruh daftar untuk hak itu." },
          { t: "Hanya analis_laporan", kenapa: "Pengaturan model menang atas pengaturan folder." },
        ],
      },
      latihan: ["pipe-06-15"],
    },
    {
      title: "Pull request yang hanya membangun yang berubah",
      topik: "Slim CI, state:modified+, --defer",
      isi: [
        `<p>Rekanmu membuka pull request yang mengubah macro <code>nilai_baris</code>. CI dari <a href="#pipe-05">bab 28</a> menjalankan <code>dbt build</code> atas seluruh proyek, dan sebagian besar modelnya tidak tersentuh perubahan itu. <b>Slim CI</b> hanya membangun yang berubah beserta hilirnya.</p>
<p>Caranya membandingkan kode sekarang dengan <code>manifest.json</code> dari run produksi terakhir. Berkas itu daftar semua model dan isinya, dibuat dbt di folder <code>target</code>. Job produksi menyimpannya sesudah berhasil, dan job CI mengunduhnya ke folder <code>state-prod</code>.</p>`,
        { lang: "shell", code: "dbt build --select state:modified+ --defer --state ./state-prod",
          note: "<code>state:modified+</code> memilih model yang berubah dan semua hilirnya. <code>--defer</code> membuat <code>ref</code> ke model yang tidak dipilih dan belum ada di skema CI membaca tabel produksi, sehingga tidak perlu dibangun. Tanpa <code>--defer</code>, <code>ref</code> itu mencari tabelnya di skema CI, tidak menemukannya, dan build gagal." },
        `<p>Perubahan pada macro menandai semua model yang memakainya, termasuk lewat macro lain. Di proyek ini hanya <code>fct_penjualan_bersih</code> yang memakai <code>nilai_baris</code>, dan tabel ringkasan <code>penjualan_per_channel</code> membaca dari situ. Daftar ketergantungannya kecil, jadi kamu bisa menghitung sendiri apa yang terpilih:</p>`,
        { lang: "py", code: "baca = {\n    \"stg_app__orders\": [],\n    \"stg_app__order_items\": [],\n    \"fct_penjualan_bersih\": [\"stg_app__orders\", \"stg_app__order_items\"],\n    \"penjualan_per_channel\": [\"stg_app__orders\", \"fct_penjualan_bersih\"],\n    \"dim_customers\": [],\n}\nberubah = [\"fct_penjualan_bersih\"]  # model yang memakai macro nilai_baris\n\npilih = set(berubah)\nwhile True:\n    baru = {n for n, induk in baca.items() if set(induk) & pilih} - pilih\n    if not baru:\n        break\n    pilih = pilih | baru\n\nprint(\"dibangun di CI:\", sorted(pilih))\nprint(\"dibaca dari produksi:\", sorted({i for n in pilih for i in baca[n]} - pilih))",
          note: "Dua model dibangun, dan dua induk yang tidak berubah dibaca dari produksi. <code>dim_customers</code> tidak disentuh sama sekali." },
        `<p>Menurut dokumentasi dbt, <code>--defer</code> hanya berlaku untuk model yang tidak dipilih <b>dan</b> belum ada di skemamu. Tambahkan <code>--favor-state</code> untuk selalu memakai produksi. Model ephemeral tidak pernah dialihkan.</p>
<h3>Yang tidak terdeteksi</h3>
<ul><li>Perubahan <code>tags</code> dan <code>meta</code> tidak menandai model sebagai berubah.</li><li>Perubahan nilai <code>var</code> atau variabel lingkungan tidak dilacak.</li><li>Data baru di sumber tidak dihitung. Jangan memakai <code>state:modified</code> di run terjadwal, karena tidak ada kode yang berubah dan tidak ada yang dibangun.</li><li>Jangan arahkan <code>--state</code> ke folder <code>target</code>: dbt menimpa <code>manifest.json</code> di sana saat membaca proyek, sehingga pembandingnya hilang.</li></ul>
<p>Uji <code>relationships</code> bisa memberi gagal palsu kalau satu sisinya dari produksi dan satu dari CI. Selektor bisa dipersempit, misalnya <code>state:modified.body</code> (isi SQL saja), <code>state:modified.macros</code>, atau <code>state:modified.contract</code>. <code>state:new</code> memilih yang belum ada sama sekali.</p>`,
      ],
      cek: {
        q: "CI berjalan dengan <code>--select state:modified+</code> tanpa <code>--defer</code>, di skema CI yang kosong. Model yang berubah membaca model yang tidak berubah. Apa yang terjadi?",
        opsi: [
          { t: "dbt otomatis membangun induknya juga", kenapa: "Induk yang tidak berubah tidak dipilih, kecuali kamu memakai + di depan." },
          { t: "Gagal, induknya tidak ada di skema CI", benar: true, kenapa: "ref mengarah ke skema CI. Tanpa defer tidak ada tempat lain untuk mencarinya." },
          { t: "dbt membaca induknya dari produksi", kenapa: "Itu baru terjadi dengan --defer." },
        ],
      },
      latihan: ["pipe-06-16", "pipe-06-17"],
    },
    {
      title: "Kalau definisinya ditulis sekali saja",
      topik: "semantic layer, semantic model, metric, MetricFlow",
      isi: [
        `<p>Macro sudah mengunci rumus di dbt, tetapi analis yang menulis SQL sendiri di alat laporan tetap bisa menjumlahkan semua status. <b>Semantic layer</b> (dikenalkan di <a href="#model-10">bab 25</a>) menyimpan definisi <b>metrik</b> di satu tempat, dan alat laporan memintanya lewat nama.</p>
<p>Di dbt, mesinnya bernama MetricFlow. <b>Semantic model</b> memberi tahu kolom mana kunci, mana dimensi (cara memecah angka: per tanggal, per channel), dan mana yang dijumlahkan. Sintaks di bawah adalah bentuk terbaru, mulai dbt 1.12:</p>`,
        { lang: "file", filename: "models/marts/_semantic.yml", code: "models:\n  - name: fct_penjualan_bersih\n    semantic_model:\n      enabled: true\n    agg_time_dimension: order_date\n    columns:\n      - name: order_id\n        entity:\n          type: primary\n          name: order\n      - name: order_date\n        granularity: day\n        dimension:\n          type: time\n      - name: channel\n        dimension:\n          type: categorical\n    metrics:\n      - name: penjualan_bersih\n        type: simple\n        agg: sum\n        expr: penjualan_bersih",
          note: "Setiap semantic model butuh kunci utama (entity primary) dan, kalau punya metrik, dimensi waktu. Versi dbt sebelum 1.12 memakai sintaks lain (<code>measures</code>), jadi cek versimu." },
        `<p>Metrik yang memakai waktu juga butuh <b>time spine</b>: model berisi satu baris per hari, dipakai untuk mengisi hari yang tidak punya pesanan. Di MetricFlow untuk dbt Core, perintahnya berawalan <code>mf</code>:</p>`,
        { lang: "shell", code: "python -m pip install \"dbt-metricflow[dbt-postgres]\"\nmf validate-configs\nmf query --metrics penjualan_bersih --group-by metric_time__month,order__channel", note: "<code>metric_time</code> adalah waktu bersama semua metrik; <code>__month</code> memintanya per bulan. Dimensi ditulis dengan awalan nama entity. Halaman MetricFlow menyebut Python 3.8 sampai 3.12, jadi siapkan lingkungan virtual dengan versi itu. <code>--explain</code> menampilkan SQL yang dibuat." },
        `<p>Permintaan itu setara dengan SQL yang dibuat mesin untukmu, ditulis ringkas di sini:</p>`,
        { sql: "select date_trunc('month', order_date)::date as bulan, channel,\n       sum(penjualan_bersih) as penjualan_bersih\nfrom dbt_dev.fct_penjualan_bersih\nwhere order_date >= '2025-09-01'\ngroup by 1, 2\norder by 1, 2;", setup: MART,
          note: "Enam baris: dua bulan kali tiga channel. Siapa pun yang meminta metrik itu mendapat syarat completed yang sama. Angkanya berasal dari model yang sudah diuji." },
        `<p>Metrik lain bertipe <code>ratio</code> membagi dua metrik, misalnya penjualan per pesanan. Batasnya: <code>mf</code> di komputermu untuk mencoba definisi, sedangkan API Semantic Layer yang dipakai alat laporan secara terpusat menurut dokumentasi dbt memerlukan paket berbayar dbt platform (Starter, Enterprise, atau Enterprise+). Alat BI seperti Power BI juga punya lapisan measure sendiri. Pilih satu tempat yang menjadi sumber definisi.</p>`,
      ],
      cek: {
        q: "Apa yang membuat metrik lebih aman daripada macro untuk analis di luar dbt?",
        opsi: [
          { t: "Metrik diminta lewat nama, rumusnya tidak disalin", benar: true, kenapa: "Analis tidak menulis ulang syaratnya. Mesin membuat SQL dari definisi yang sama." },
          { t: "Metrik membuat tabel baru untuk setiap analis", kenapa: "Metrik tidak membuat tabel; ia membuat query saat diminta." },
          { t: "Metrik mengunci tabel sumber dari SQL bebas", kenapa: "Semantic layer tidak mencegah query langsung ke tabel. Itu urusan grants." },
        ],
      },
      latihan: ["pipe-06-18"],
    },
  ],
  perintah: [
    { kelompok: "Macro dan Jinja", bentuk: "{% macro nama(arg, arg2='bawaan') -%} ... {%- endmacro %}", arti: "Potongan SQL berparameter. Hasilnya teks: beri kurung kalau rumusnya akan dipakai dalam hitungan.", lain: true },
    { bentuk: "{% set hasil = run_query(sql) %}\n{% if execute %} ... {% endif %}", arti: "Membaca data saat kompilasi. Di luar execute hasilnya belum ada.", lain: true },
    { bentuk: "{{ var('nama', bawaan) }}\n{{ target.name }}\n--vars '{\"nama\": \"nilai\"}'", arti: "Nilai dari proyek, dari baris perintah, dan nama target.", lain: true },
    { kelompok: "Paket", bentuk: "packages.yml\ndbt deps\ndbt deps --upgrade", arti: "Memasang paket. package-lock.yml di-commit, dbt_packages/ tidak.", lain: true },
    { bentuk: "{{ dbt_utils.generate_surrogate_key(['a','b']) }}\ndbt_utils.unique_combination_of_columns", arti: "Kunci dari beberapa kolom, dan uji gabungan kolom.", lain: true },
    { kelompok: "Menguji", bentuk: "{% test nama(model, column_name, batas) %}\nconfig: severity, warn_if, error_if, where, limit, store_failures", arti: "Uji generic berargumen dan cara mengatur kegagalannya.", lain: true },
    { bentuk: "unit_tests: name, model, given, expect, overrides", arti: "Menguji logika model dengan baris buatan.", lain: true },
    { bentuk: "dbt test --select \"test_type:unit\"", arti: "Menjalankan unit test saja.", lain: true },
    { kelompok: "Bentuk dan versi", bentuk: "contract:\n  enforced: true\ndata_type, constraints", arti: "Mengunci nama dan tipe kolom. Model tidak dibangun kalau tidak cocok.", lain: true },
    { bentuk: "versions:\n  - v: 2\nlatest_version, deprecation_date\nref('model', v=2)", arti: "Merilis perubahan yang merusak tanpa memutus pemakai lama.", lain: true },
    { kelompok: "Pemakai dan akses", bentuk: "exposures: name, type, owner, depends_on\n--select +exposure:nama", arti: "Mencatat pemakai di luar dbt dan memilih pemasoknya.", lain: true },
    { bentuk: "grants: { select: ['peran'], '+select': [...] }", arti: "Hak baca yang diterapkan ulang setiap model dibangun.", lain: true },
    { bentuk: "pre_hook / post_hook / on-run-start / on-run-end\ndbt run-operation nama", arti: "SQL tambahan di saat tertentu.", lain: true },
    { bentuk: "tags: ['nama']\n--select tag:nama", arti: "Memilih model berdasarkan label.", lain: true },
    { kelompok: "Snapshot, incremental, seed", bentuk: "strategy: check\ncheck_cols: [..]\nhard_deletes: ignore | invalidate | new_record", arti: "Riwayat untuk sumber tanpa kolom waktu yang dipercaya.", lain: true },
    { bentuk: "incremental_strategy = append | delete+insert | merge | microbatch\nunique_key, merge_update_columns, incremental_predicates", arti: "Cara memasukkan baris pada run incremental.", lain: true },
    { bentuk: "on_schema_change: ignore | fail | append_new_columns | sync_all_columns", arti: "Nasib kolom yang berubah di tabel incremental.", lain: true },
    { bentuk: "+column_types:\n  kolom: varchar(3)\ndbt seed --full-refresh", arti: "Menetapkan tipe seed supaya kode berawalan nol tidak rusak.", lain: true },
    { bentuk: "--select source_status:fresher+ --state folder", arti: "Membangun hanya yang sumbernya lebih baru.", lain: true },
    { kelompok: "Slim CI dan metrik", bentuk: "dbt build --select state:modified+ --defer --state folder", arti: "Membangun yang berubah beserta hilirnya, sisanya dibaca dari produksi.", lain: true },
    { bentuk: "semantic_model, entity, dimension, metrics\nmf query --metrics nama --group-by metric_time__month", arti: "Mendefinisikan dan meminta metrik.", lain: true },
  ],
  tsql: [
    { pg: "penjualan_bersih::text", tsql: "CAST(penjualan_bersih AS varchar(30))", note: "T-SQL tidak mengenal operator ::. CAST ada di keduanya." },
    { pg: "string || string", tsql: "CONCAT(a, b)", note: "CONCAT ada sejak SQL Server 2012 dan juga menangani NULL sebagai teks kosong." },
  ],
  summary: [
    "Satu definisi bisnis ditulis satu kali: di macro untuk rumus SQL, atau di metrik semantic layer.",
    "Macro menyisipkan teks. Baca hasil kompilasinya, dan beri kurung pada rumus.",
    "packages.yml mencatat paket, dbt deps memasangnya, package-lock.yml mengunci versinya.",
    "Uji data memeriksa baris yang ada; unit test memeriksa logika dengan baris buatan; contract mengunci bentuk; constraints ditegakkan database.",
    "Perubahan yang merusak pemakai dirilis sebagai versi baru, dengan tanggal pensiun versi lama.",
    "Exposure mencatat dashboard, jadi dampak perubahan terlihat.",
    "Snapshot check membandingkan check_cols dan memakai waktu run; merge menolak kunci ganda, delete+insert tidak.",
    "grants diterapkan ulang setiap build; hook untuk hal yang tidak bisa diatur konfigurasi.",
    "Slim CI: state:modified+ dengan --defer membangun yang berubah dan meminjam sisanya dari produksi.",
  ],
  sumber: [
    { judul: "dbt: Model contracts", url: "https://docs.getdbt.com/docs/mesh/govern/model-contracts" },
    { judul: "dbt: Model versions", url: "https://docs.getdbt.com/docs/mesh/govern/model-versions" },
    { judul: "dbt: Unit tests", url: "https://docs.getdbt.com/docs/build/unit-tests" },
    { judul: "dbt: Snapshots", url: "https://docs.getdbt.com/docs/build/snapshots" },
    { judul: "dbt: Incremental strategy", url: "https://docs.getdbt.com/docs/build/incremental-strategy" },
    { judul: "dbt: Defer", url: "https://docs.getdbt.com/reference/node-selection/defer" },
    { judul: "dbt: Semantic models", url: "https://docs.getdbt.com/docs/build/semantic-models" },
  ],
  drills,
};
