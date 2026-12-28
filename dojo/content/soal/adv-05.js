// Soal bab adv-05. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const SIAP_PESANAN = `create table pesanan as
  select order_id, order_ts, channel, status, shipping_fee
  from app.orders where order_id between 104487 and 104494;`;

export const SIAP_DUA_KOLOM = SIAP_PESANAN + `
alter table pesanan add column delivery_fee numeric(12,2);
create function samakan_ongkir() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.delivery_fee := coalesce(new.delivery_fee, new.shipping_fee);
    new.shipping_fee := coalesce(new.shipping_fee, new.delivery_fee);
  elsif new.delivery_fee is distinct from old.delivery_fee then
    new.shipping_fee := new.delivery_fee;
  elsif new.shipping_fee is distinct from old.shipping_fee then
    new.delivery_fee := new.shipping_fee;
  end if;
  return new;
end $$;
create trigger samakan_ongkir before insert or update on pesanan
  for each row execute function samakan_ongkir();`;

export const SIAP_SEMUA = `create table pesanan as
  select order_id, order_ts, channel, status, shipping_fee from app.orders;
alter table pesanan add column delivery_fee numeric(12,2);`;

export const drills = [
  { id: "adv-05-01", kind: "multi", prompt: "Mana saja perubahan yang membuat query atau penulis lama bisa gagal atau salah?",
    options: ["Mengganti nama kolom", "Menambah tabel baru", "Menambah kolom yang boleh kosong", "Mengubah satuan kolom dari rupiah ke ribuan", "Membuang kolom"],
    answer: [0, 3, 4], why: "Ganti nama dan membuang membuat query gagal. Mengganti satuan lebih berbahaya lagi karena query jalan dengan angka salah. Menambah tabel atau kolom kosong tidak mengganggu query yang menyebut kolomnya.", hint: "Tanyakan untuk tiap pilihan: apakah query yang ditulis kemarin masih memberi hasil benar?" },
  { id: "adv-05-02", kind: "order", prompt: "Susun langkah mengganti nama kolom yang sedang dipakai. Satu pilihan tidak dipakai.",
    options: ["Pindahkan pemakai satu per satu", "Tambah kolom baru", "Buang kolom lama", "Isi baris lama dan buktikan sama", "Samakan kedua kolom untuk tulisan baru", "Ganti nama kolom lama langsung"],
    answer: [1, 4, 3, 0, 2], why: "Tambah, samakan tulisan baru, isi yang lama, pindahkan pembaca, lalu buang. Mengganti nama langsung justru yang dihindari. Menyamakan tulisan baru sebelum backfill mencegah celah.", hint: "Buang selalu paling akhir." },
  { id: "adv-05-03", kind: "build", level: "menengah", prompt: "Tabel <code>pesanan</code> berisi delapan pesanan dan kolom <code>delivery_fee</code> yang kosong. Buat trigger bernama <code>salin_ongkir</code> (dengan fungsinya) supaya setiap INSERT yang hanya mengisi <code>shipping_fee</code> ikut mengisi <code>delivery_fee</code>. Hanya untuk INSERT.",
    setup: SIAP_PESANAN + "\nalter table pesanan add column delivery_fee numeric(12,2);",
    solution: `create function salin_ongkir() returns trigger language plpgsql as $$
begin
  new.delivery_fee := coalesce(new.delivery_fee, new.shipping_fee);
  return new;
end $$;
create trigger salin_ongkir before insert on pesanan for each row execute function salin_ongkir();`,
    verify: `insert into pesanan (order_id, order_ts, channel, status, shipping_fee) values (900001, '2025-10-31 20:00', 'web', 'completed', 9000);
select order_id, shipping_fee, delivery_fee from pesanan where order_id = 900001;`,
    why: "Fungsi trigger mengubah baris new sebelum disimpan. coalesce mempertahankan delivery_fee kalau penulis sudah mengisinya.", hint: "returns trigger, lalu new.delivery_fee := coalesce(new.delivery_fee, new.shipping_fee); dan return new." },
  { id: "adv-05-04", kind: "number", prompt: "Tabel asli <code>app.orders</code> berisi 12.007 pesanan dengan nomor 100001 sampai 112007. Kamu backfill dengan potongan 3.000 nomor, mulai dari 100001. Berapa batch yang harus dijalankan?",
    answerSql: "select count(distinct (order_id - 100001) / 3000) from app.orders",
    why: "12.007 nomor dibagi 3.000 adalah 4 potongan penuh dan sisa 7 nomor, jadi 5 batch.", hint: "Sisa sekecil apa pun tetap butuh satu batch lagi." },
  { id: "adv-05-05", kind: "sql", level: "menengah", prompt: "Tabel <code>pesanan</code> berisi 12.007 pesanan, <code>delivery_fee</code> sudah diisi, tetapi beberapa baris berbeda dengan <code>shipping_fee</code>. Tampilkan <code>order_id</code>, <code>shipping_fee</code>, dan <code>delivery_fee</code> untuk baris yang berbeda, termasuk yang salah satunya NULL, diurutkan menurut <code>order_id</code>.",
    setup: SIAP_SEMUA + "\nupdate pesanan set delivery_fee = shipping_fee;\nupdate pesanan set delivery_fee = null where order_id = 104488;\nupdate pesanan set delivery_fee = 0 where order_id = 104494;",
    solution: "select order_id, shipping_fee, delivery_fee from pesanan where delivery_fee is distinct from shipping_fee order by order_id",
    ordered: true, why: "IS DISTINCT FROM menganggap NULL sebagai nilai, jadi baris yang delivery_fee-nya NULL ikut terlihat. Operator &lt;&gt; akan melewatinya.", hint: "Ingat operator yang membandingkan dengan NULL." },
  { id: "adv-05-06", kind: "choice", prompt: "Tim memakai Flyway. Berkas <code>V005__tambah_index.sql</code> sudah jalan di prod. Seseorang mengubah isinya dan menjalankan <code>migrate</code>. Apa yang paling mungkin?",
    options: ["Flyway melaporkan checksum tidak cocok", "Flyway menjalankan isinya lagi dari awal", "Flyway menghapus baris riwayatnya", "Flyway tidak menyadari apa pun"],
    answer: 0, why: "Sidik berkas dicatat di flyway_schema_history, sehingga perubahan isi terdeteksi. Berkas versi tidak dijalankan ulang.", hint: "Apa gunanya sidik berkas di tabel riwayat?" },
  { id: "adv-05-07", kind: "match", prompt: "Pasangkan setiap ciri dengan alatnya.",
    rows: ["Berkas SQL bernama V nomor, dua garis bawah, keterangan", "Changeset yang dikenali dari author, id, dan lokasi berkas", "Berkas Python berisi upgrade() dan downgrade()"],
    choices: ["Flyway", "Liquibase", "Alembic"], answer: [0, 1, 2], why: "Flyway memakai nama berkas, Liquibase memakai changeset dalam changelog, Alembic memakai rantai revisi Python.", hint: "Yang satu khusus Python." },
  { id: "adv-05-08", kind: "py", prompt: "Lengkapi <code>muat_pengaturan(env)</code>. Di soal ini <code>PENGATURAN</code> dibuat sederhana: satu nama database untuk satu lingkungan. Kalau <code>env[\"APP_ENV\"]</code> adalah <code>\"dev\"</code> atau <code>\"prod\"</code>, kembalikan <code>PENGATURAN</code> yang sesuai. Selain itu, atau kalau kunci tidak ada, kembalikan string <code>\"berhenti\"</code>. Lalu cetak hasil untuk <code>{\"APP_ENV\": \"prod\"}</code>, <code>{}</code>, dan <code>{\"APP_ENV\": \"prd\"}</code>, masing-masing satu baris.",
    start: `PENGATURAN = {"dev": "db-dev", "prod": "db-prod"}

def muat_pengaturan(env):
    return PENGATURAN[env.get("APP_ENV", "prod")]
`,
    solution: `PENGATURAN = {"dev": "db-dev", "prod": "db-prod"}

def muat_pengaturan(env):
    return PENGATURAN.get(env.get("APP_ENV"), "berhenti")

for env in ({"APP_ENV": "prod"}, {}, {"APP_ENV": "prd"}):
    print(muat_pengaturan(env))`,
    why: "Tidak ada nilai cadangan prod. Kunci yang tidak ada atau salah ketik menghasilkan berhenti, bukan diam-diam memakai database sungguhan.", hint: "PENGATURAN.get(env.get(\"APP_ENV\"), \"berhenti\")" },
  { id: "adv-05-09", kind: "choice", prompt: "Kenapa prod sebaiknya memasang image dengan digest atau tag unik, bukan <code>latest</code>?",
    options: ["Supaya isi yang diuji sama persis dengan yang dipasang", "Supaya image lebih cepat ditarik dari registry", "Supaya ukuran image menjadi lebih kecil", "Supaya registry tidak perlu menyimpan riwayat"],
    answer: 0, why: "Tag bisa dipindah ke isi lain. Digest adalah sidik isi sehingga tidak bisa berubah. Kecepatan dan ukuran tidak terpengaruh.", hint: "Apa yang bisa berubah diam-diam pada tag?" },
  { id: "adv-05-10", kind: "yesno", prompt: "Repo publik tim memakai GitHub Actions dengan environment <code>prod</code> yang punya required reviewers, dan login ke cloud dengan OIDC.",
    statements: ["Job prod menunggu sampai salah satu reviewer menyetujui.", "Password cloud berumur panjang harus disimpan sebagai secret supaya OIDC jalan.", "Workflow butuh izin id-token: write untuk meminta token."],
    answer: [true, false, true], why: "Cukup satu reviewer menyetujui. OIDC justru menghilangkan password tersimpan: token berumur pendek diminta per job, dengan izin id-token: write.", hint: "Ingat kenapa OIDC dipakai." },
  { id: "adv-05-11", kind: "sql", prompt: "Setelah rilis, periksa tabel <code>pesanan</code> (delapan pesanan, dua kolom ongkir). Tampilkan satu baris dengan kolom <code>jumlah_baris</code> dan <code>beda</code> (jumlah baris yang <code>delivery_fee</code>-nya berbeda dari <code>shipping_fee</code>, termasuk NULL).",
    setup: SIAP_DUA_KOLOM + "\nupdate pesanan set delivery_fee = shipping_fee;\nalter table pesanan disable trigger samakan_ongkir;\nupdate pesanan set delivery_fee = null where order_id = 104490;\nupdate pesanan set shipping_fee = 1000 where order_id = 104492;",
    solution: "select count(*) as jumlah_baris, count(*) filter (where delivery_fee is distinct from shipping_fee) as beda from pesanan",
    why: "Satu baris kosong dan satu baris diubah di kolom lama saja, jadi beda 2 dari 8. Smoke test ini menangkap penulis yang lewat jalan tanpa trigger.", hint: "count(*) filter (where ...)" },
  { id: "adv-05-12", kind: "build", prompt: "Ada tabel <code>ongkir_biru</code> dan <code>ongkir_hijau</code> (kolom sama) dan view <code>ongkir</code> yang membaca biru. Tukar view supaya membaca hijau tanpa menghapusnya dulu.",
    setup: "create table ongkir_biru as select 1 as channel_no, 100 as ongkir;\ncreate table ongkir_hijau as select 1 as channel_no, 90 as ongkir;\ncreate view ongkir as select * from ongkir_biru;",
    solution: "create or replace view ongkir as select * from ongkir_hijau;",
    verify: "select * from ongkir;",
    why: "CREATE OR REPLACE VIEW mengganti isi view dalam satu perintah, sehingga pemakai selalu menemukan view bernama ongkir.", hint: "create or replace view ..." },
  { id: "adv-05-13", kind: "choice", prompt: "Kode aturan ongkir baru sudah terpasang di prod tetapi mati. Tim ingin menyalakannya tanpa memasang ulang dan bisa mematikannya seketika. Apa yang dipakai?",
    options: ["Feature flag", "Blue-green", "Migrasi skema", "Membangun artifact baru"],
    answer: 0, why: "Flag memisahkan memasang dan menyalakan. Blue-green menukar dua salinan penuh, migrasi mengubah struktur database, dan artifact baru berarti rilis lagi.", hint: "Yang dibutuhkan saklar." },
  { id: "adv-05-14", kind: "match", prompt: "Pasangkan setiap keadaan dengan tindakan yang paling masuk akal.",
    rows: ["Fitur baru bermasalah, dikendalikan flag", "Kode baru salah, skema tidak berubah", "Kolom lama sudah dibuang lalu ternyata dibutuhkan"],
    choices: ["Matikan flag", "Pasang artifact sebelumnya", "Ambil datanya dari cadangan atau restore"], answer: [0, 1, 2], why: "Flag dimatikan tanpa rilis. Kode bisa dimundurkan kalau skemanya masih cocok. Data yang dibuang hanya bisa datang dari salinan.", hint: "Apa yang benar-benar hilang di baris ketiga?" },
  { id: "adv-05-15", kind: "number", prompt: "Sebuah Deployment punya <code>replicas: 8</code> dengan strategi bawaan. Berapa jumlah pod paling banyak yang boleh ada saat pergantian berlangsung?",
    answerSql: "select 8 + ceil(8 * 0.25)::int",
    why: "maxSurge bawaan 25% dibulatkan ke atas: 25% dari 8 adalah 2, jadi paling banyak 10 pod. Sebaliknya maxUnavailable dibulatkan ke bawah (2), sehingga minimal 6 tersedia.", hint: "maxSurge 25%, dibulatkan ke atas." },
  { id: "adv-05-16", kind: "choice", prompt: "Muatan malam harus tidak pernah berjalan dua sekaligus. Pengaturan mana yang kamu tulis di CronJob?",
    options: ["concurrencyPolicy: Forbid", "restartPolicy: Always", "successfulJobsHistoryLimit: 1", "schedule: \"* * * * *\""],
    answer: 0, why: "Forbid melewati jadwal baru kalau Job lama belum selesai. restartPolicy Always tidak cocok untuk Job, riwayat hanya soal penyimpanan, dan jadwal setiap menit malah memperparah.", hint: "Cari nama yang berkaitan dengan bersamaan." },
  { id: "adv-05-17", kind: "multi", prompt: "Mana saja yang benar tentang Secret Kubernetes dengan pengaturan bawaan?",
    options: ["Nilai di data ditulis base64", "Base64 sama dengan enkripsi", "Disimpan di etcd tanpa enkripsi", "Siapa yang boleh membuat pod di namespace itu bisa membacanya", "Tidak bisa dipakai sebagai environment variable"],
    answer: [0, 2, 3], why: "Base64 hanya cara penulisan. Secret bisa dipakai sebagai environment variable atau berkas, tidak dienkripsi di etcd secara bawaan.", hint: "Bedakan menulis ulang dan mengunci." },
  { id: "adv-05-18", kind: "choice", prompt: "Apa yang membedakan GitOps dari pipeline yang menjalankan <code>kubectl apply</code>?",
    options: ["Program di cluster yang menarik keadaan dari Git", "Berkas YAML tidak perlu disimpan di Git", "Tidak ada lagi YAML yang perlu ditulis", "Semua perubahan tangan otomatis dibatalkan"],
    answer: 0, why: "Arahnya dibalik: agen menarik dan terus mencocokkan. Git tetap inti, YAML tetap ada, dan pembatalan otomatis butuh selfHeal yang bawaannya mati.", hint: "Siapa yang menarik, siapa yang mendorong?" },
  { id: "adv-05-19", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"Kamu harus mengganti nama kolom yang dipakai aplikasi, pipeline, dan dashboard, tanpa downtime. Bagaimana caramu, dan bagaimana kalau ada masalah di tengah jalan?\"",
    model: "Saya pakai expand and contract dan tidak mengganti nama langsung. Pertama menambah kolom baru lewat migrasi bernomor, dengan lock_timeout. Lalu menyamakan kedua kolom untuk tulisan baru, lewat trigger atau dual write di kode. Lalu backfill per batch dengan syarat yang membuatnya aman diulang, dan membuktikan dengan hitungan selisih nol dan total yang sama. Pemakai dipindahkan satu per satu, dicari lewat repo dan ditanya pemiliknya. Kolom lama baru dibuang setelah beberapa waktu tanpa pemakai, sesudah dicadangkan. Kalau ada masalah sebelum contract, saya mundur dengan mengembalikan pembaca ke kolom lama karena datanya masih lengkap; setelah contract saya memperbaiki maju atau memulihkan dari cadangan. Setiap rilis lewat staging, persetujuan untuk prod, dan smoke test.",
    hint: "Urutkan langkahnya, lalu katakan titik mana yang masih bisa dibatalkan." },
  { id: "adv-05-20", kind: "explain", level: "wawancara", prompt: "Pewawancara bertanya: \"CronJob muatan malam tim kami kadang gagal dan kadang dobel. Di Kubernetes, apa yang kamu periksa dan ubah?\"",
    model: "Saya cek riwayat Job dan log pod dengan kubectl get, describe, dan logs, termasuk logs --previous kalau container dinyalakan ulang. Untuk dobel: concurrencyPolicy bawaannya Allow, jadi saya set Forbid, dan memastikan muatannya idempoten karena dokumentasi Kubernetes sendiri menyebut satu jadwal bisa menghasilkan dua Job. Untuk gagal: restartPolicy Never atau OnFailure, backoffLimit, startingDeadlineSeconds, dan timeZone supaya jadwalnya benar. Saya juga memeriksa apakah image-nya bertag unik dan ConfigMap atau Secret-nya benar.",
    hint: "Pisahkan penyebab dobel dan penyebab gagal." },
];
