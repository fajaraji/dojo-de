// Soal bab cloud-06. Id soal dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
    {
      id: "cloud-06-01", kind: "choice",
      prompt: "TokoKita memakai AWS dan ingin menyimpan berkas CSV mentah hasil ekspor aplikasi setiap malam sebagai bagian data lake. Layanan apa yang paling tepat?",
      options: ["Amazon Redshift", "Amazon S3", "Amazon Kinesis Data Streams", "AWS IAM"],
      answer: 1,
      why: "Amazon S3 adalah penyimpanan objek: berkas disimpan sebagai objek di dalam bucket, dan dokumentasi AWS menyebut data lake sebagai salah satu pemakaiannya. Redshift adalah gudang data, Kinesis untuk aliran peristiwa, dan IAM untuk hak akses.",
      hint: "Cari padanan OneLake atau Cloud Storage di AWS.",
    },
    {
      id: "cloud-06-02", kind: "choice",
      prompt: "Rekan di tim Google Cloud berkata: \"DAG Airflow kita jalan di Cloud Composer.\" Layanan apa yang menjalankan DAG Airflow di AWS dan di Fabric?",
      options: [
        "AWS Glue Data Catalog dan Microsoft Purview",
        "Amazon MWAA dan Apache Airflow job di Fabric",
        "Amazon EMR dan Fabric Eventstreams",
        "AWS Step Functions dan Azure Logic Apps",
      ],
      answer: 1,
      why: "Cloud Composer (sejak April 2026 bernama Managed Service for Apache Airflow) adalah Airflow terkelola. Padanannya Amazon MWAA (Managed Workflows for Apache Airflow) dan Apache Airflow job di Fabric. Step Functions memakai state machine, bukan DAG Airflow; Microsoft memasangkannya dengan Logic Apps.",
      hint: "Cari layanan yang namanya memuat kata Airflow.",
    },
    {
      id: "cloud-06-03", kind: "choice",
      prompt: "Mana pasangan gudang data dan dialek SQL yang benar menurut dokumentasi resmi?",
      options: [
        "Fabric Data Warehouse: GoogleSQL; Redshift: T-SQL; BigQuery: berbasis PostgreSQL",
        "Fabric Data Warehouse: T-SQL; Redshift: berbasis PostgreSQL; BigQuery: GoogleSQL",
        "Fabric Data Warehouse: berbasis PostgreSQL; Redshift: GoogleSQL; BigQuery: T-SQL",
        "Ketiganya memakai dialek yang sama persis, jadi query bisa disalin apa adanya",
      ],
      answer: 1,
      why: "Microsoft menulis bahwa Fabric Data Warehouse terutama dikembangkan dengan T-SQL. AWS menulis bahwa Redshift berbasis PostgreSQL dengan sejumlah perbedaan penting. Rujukan SQL BigQuery memakai nama GoogleSQL.",
      hint: "Ingat kolom dialek SQL di tabel tiga gudang data.",
    },
    {
      id: "cloud-06-04", kind: "sql", ordered: true,
      prompt: "Query BigQuery ini menghitung pesanan completed per bulan: <code>SELECT DATE_TRUNC(order_ts, MONTH) AS bulan, COUNT(*) AS jumlah FROM \`proyek.tokokita.orders\` WHERE status = 'completed' GROUP BY bulan ORDER BY bulan</code>. Tulis padanannya di PostgreSQL untuk tabel <code>app.orders</code>. Kolom <code>bulan</code> adalah hasil <code>date_trunc</code> apa adanya (jangan diubah tipenya) dan <code>jumlah</code>, diurutkan menurut bulan dari yang paling awal.",
      start: "select ",
      solution: `select date_trunc('month', order_ts) as bulan, count(*) as jumlah
from app.orders
where status = 'completed'
group by bulan
order by bulan`,
      why: "Di PostgreSQL, satuan waktu ditulis lebih dulu dan dalam tanda kutip: date_trunc('month', order_ts). Nama tabel ditulis dengan skema, tanpa backtick. PostgreSQL juga menerima alias bulan di GROUP BY, sama seperti BigQuery.",
      hint: "Tukar urutan argumen DATE_TRUNC dan beri tanda kutip pada satuan waktunya.",
    },
    {
      id: "cloud-06-05", kind: "fix", ordered: true,
      prompt: "Query ini ditulis untuk Fabric Data Warehouse (T-SQL) dan mencari tiga bulan dengan pesanan completed terbanyak. Ubah supaya jalan di PostgreSQL. Kolomnya <code>bulan</code> (hasil <code>date_trunc</code> apa adanya) dan <code>jumlah</code>, diurutkan dari jumlah terbesar.",
      start: `SELECT TOP 3 DATETRUNC(month, order_ts) AS bulan, COUNT(*) AS jumlah
FROM app.orders
WHERE status = 'completed'
GROUP BY DATETRUNC(month, order_ts)
ORDER BY jumlah DESC`,
      solution: `select date_trunc('month', order_ts) as bulan, count(*) as jumlah
from app.orders
where status = 'completed'
group by date_trunc('month', order_ts)
order by jumlah desc
limit 3`,
      why: "Dua hal yang diganti: DATETRUNC(month, x) menjadi date_trunc('month', x), dan TOP 3 di awal SELECT menjadi LIMIT 3 di akhir query. Hasilnya Maret 2025 (673), Desember 2024 (611), dan Maret 2024 (544).",
      hint: "PostgreSQL tidak mengenal TOP maupun DATETRUNC. Cari padanannya di tabel Kalau pakai SQL Server.",
    },
    {
      id: "cloud-06-06", kind: "number",
      prompt: "Dari Januari 2024 sampai Oktober 2025, berapa bulan yang punya lebih dari 500 pesanan berstatus completed di <code>app.orders</code>?",
      answerSql: `select count(*)
from (
  select date_trunc('month', order_ts) as bulan, count(*) as jumlah
  from app.orders
  where status = 'completed'
  group by bulan
) as per_bulan
where jumlah > 500`,
      why: "Hitung dulu jumlah pesanan completed per bulan seperti di soal sebelumnya, lalu hitung berapa baris yang jumlahnya di atas 500. Bisa juga dengan HAVING count(*) > 500 di dalam query per bulan, lalu menghitung barisnya.",
      hint: "Kelompokkan per bulan, saring kelompok yang jumlahnya lebih dari 500, lalu hitung kelompoknya.",
    },
    {
      id: "cloud-06-07", kind: "choice",
      prompt: "Tim lama TokoKita memakai Amazon MSK. Tim baru mengusulkan Azure Event Hubs karena \"sama saja dengan Kafka\". Pernyataan mana yang sesuai dokumentasi Microsoft?",
      options: [
        "Event Hubs adalah cluster Apache Kafka yang dikelola Microsoft, jadi semua fiturnya tersedia",
        "Event Hubs tidak bisa menerima program pengirim yang memakai pustaka Kafka",
        "Event Hubs punya endpoint yang cocok dengan Kafka, tetapi bukan cluster Apache Kafka",
        "MSK dan Event Hubs sama-sama layanan katalog data, bukan penerima aliran peristiwa",
      ],
      answer: 2,
      why: "Microsoft menulis bahwa Amazon MSK menjalankan Apache Kafka open source, sedangkan Event Hubs menyediakan endpoint yang kompatibel dengan Kafka dan bukan cluster Apache Kafka. Jadi fitur yang dipakai harus dicek dulu: Microsoft meminta fitur protokol, transaksi, kompresi, Kafka Streams, dan retensi diperiksa sebelum pindah.",
      hint: "Bedakan menerima klien Kafka dengan menjalankan Kafka sungguhan.",
    },
    {
      id: "cloud-06-08", kind: "choice",
      prompt: "TokoKita pindah ke Google Cloud dan ingin klik pelanggan (seperti isi <code>raw.web_events</code>) dikirim saat itu juga, lalu dibersihkan dan dijumlahkan beberapa detik kemudian. Pasangan layanan apa yang tepat?",
      options: [
        "Cloud Storage untuk menerima, BigQuery sandbox untuk mengolah",
        "Pub/Sub untuk menerima peristiwa, Dataflow untuk mengolah aliran",
        "Knowledge Catalog untuk menerima, IAM untuk mengolah",
        "Managed Service for Apache Airflow untuk menerima setiap klik",
      ],
      answer: 1,
      why: "Pub/Sub adalah layanan pesan yang menerima peristiwa dari publisher, dan Dataflow mengolah data streaming dan batch. Ini sesuai saran Microsoft untuk memisahkan penerimaan peristiwa dari pengolahannya. BigQuery sandbox bahkan tidak mendukung data streaming.",
      hint: "Satu layanan menerima pesan, satu layanan lagi mengolah aliran.",
    },
    {
      id: "cloud-06-09", kind: "choice",
      prompt: "Data pelanggan TokoKita disimpan sebagai berkas di S3 dan dicatat di Glue Data Catalog. Analis boleh membaca tabel pelanggan, tetapi tidak boleh melihat kolom <code>phone</code>. Layanan AWS apa yang dirancang untuk aturan seperti ini?",
      options: ["Amazon Kinesis Data Streams", "AWS Lake Formation", "Amazon MWAA", "Amazon EMR"],
      answer: 1,
      why: "Menurut AWS, Lake Formation mengatur hak akses data lake di S3 dan metadata di Glue Data Catalog sampai tingkat database, tabel, kolom, baris, dan sel. Padanan di Fabric adalah peran keamanan OneLake, yang juga bisa membatasi baris dan kolom.",
      hint: "Cari layanan tata kelola yang bekerja di atas Glue Data Catalog.",
    },
    {
      id: "cloud-06-10", kind: "choice",
      prompt: "Seorang analis diberi peran <b>Viewer</b> di workspace Fabric yang berisi lakehouse TokoKita. Apa yang bisa ia lakukan menurut tabel peran workspace Fabric?",
      options: [
        "Membaca data lakehouse lewat T-SQL, tetapi tidak lewat notebook Spark",
        "Membaca data lakehouse lewat notebook Spark dan menjalankan pipeline",
        "Menghapus workspace kalau isinya sudah tidak dipakai lagi",
        "Menghubungkan workspace ke repo Git supaya perubahannya tercatat",
      ],
      answer: 0,
      why: "Tabel peran Fabric memberi Viewer izin membaca data lakehouse dan warehouse dengan T-SQL (untuk lakehouse lewat SQL analytics endpoint), tetapi tidak membaca lewat API OneLake dan Spark, dan tidak menjalankan pipeline. Menghapus workspace dan menghubungkannya ke Git hanya untuk Admin.",
      hint: "Viewer adalah peran paling rendah dari empat peran workspace.",
    },
    {
      id: "cloud-06-11", kind: "choice",
      prompt: "Kamu belum punya kartu kredit dan ingin berlatih SQL di gudang data cloud sungguhan. Pilihan mana yang menurut dokumentasi resmi tidak meminta kartu kredit?",
      options: ["Azure free account", "Google Cloud Free Trial", "BigQuery sandbox", "AWS Free Tier lewat pendaftaran jalur advanced"],
      answer: 2,
      why: "Dokumentasi Google menyebut BigQuery sandbox bisa dipakai tanpa kartu kredit dan tanpa akun penagihan. Azure free account meminta kartu kredit atau debit, Google Cloud Free Trial meminta kartu kredit atau metode pembayaran lain, dan pendaftaran AWS jalur advanced tidak bisa dilanjutkan tanpa metode pembayaran yang sah (dicek 27 November 2026).",
      hint: "Salah satu pilihan bukan program kredit, melainkan mode terbatas dari satu layanan.",
    },
    {
      id: "cloud-06-12", kind: "paste",
      prompt: "Buka BigQuery sandbox (langkahnya di bagian \"Bisa dicoba tanpa kartu kredit?\"), klik <b>SQL query</b>, jalankan query di bawah dengan <b>Run</b>, lalu salin isi tab <b>Results</b> dan tempel di sini. Query ini tidak membaca tabel apa pun.",
      command: `SELECT DATE_TRUNC(DATE '2025-10-31', MONTH) AS bulan,
       EXTRACT(DAY FROM DATE '2025-10-31') AS hari`,
      expect: String.raw`2025-10-01[\s\S]*\b31\b`,
      sampleOutput: "Row\tbulan\thari\n1\t2025-10-01\t31",
      why: "DATE_TRUNC(tanggal, MONTH) memotong tanggal ke awal bulannya, jadi 31 Oktober 2025 menjadi 2025-10-01. EXTRACT(DAY FROM tanggal) mengambil angka harinya, 31. Di PostgreSQL, padanannya date_trunc('month', date '2025-10-31') dan extract(day from date '2025-10-31'); bedanya, date_trunc di PostgreSQL mengembalikan tanggal beserta jam (2025-10-01 00:00:00), bukan DATE saja.",
      hint: "Kalau BigQuery meminta billing atau upgrade, kamu tidak perlu menyetujuinya; pastikan project yang dipilih adalah project sandbox yang baru dibuat. Kalau muncul error sintaks, periksa urutan argumen DATE_TRUNC.",
    },
    {
      id: "cloud-06-13", kind: "explain",
      prompt: "Pipeline TokoKita di Fabric: berkas mentah masuk ke OneLake, notebook Spark membersihkannya ke lakehouse, pipeline Data Factory menjadwalkannya setiap malam, lalu data model dimuat ke Fabric Data Warehouse. Jelaskan dengan kalimatmu sendiri layanan apa yang kamu pakai untuk setiap langkah kalau pipeline yang sama dibangun di AWS, dan satu hal yang perlu kamu cek saat memindahkannya.",
      model: "Berkas mentah disimpan di bucket Amazon S3 sebagai pengganti OneLake. Pembersihan dengan Spark bisa dijalankan sebagai pekerjaan AWS Glue (Spark serverless) atau di Amazon EMR kalau butuh klaster yang diatur sendiri, dengan tabelnya dicatat di Glue Data Catalog. Penjadwalan malam bisa memakai Amazon MWAA kalau tim menulis DAG Airflow, atau AWS Step Functions untuk alur langkah yang memanggil Glue. Data model dimuat ke Amazon Redshift sebagai gudang data. Hak aksesnya diatur dengan IAM, dan Lake Formation kalau perlu membatasi kolom atau baris. Yang perlu dicek: query T-SQL dari Fabric Warehouse harus ditulis ulang ke dialek Redshift, misalnya DATETRUNC(month, x) menjadi DATE_TRUNC('month', x) dan TOP menjadi LIMIT, dan setiap pasangan layanan harus dibandingkan fiturnya, karena Microsoft sendiri mengingatkan bahwa pemindahan bukan penggantian satu lawan satu.",
      hint: "Pakai tabel peta yang sudah terisi, baris demi baris: penyimpanan, Spark, orkestrasi, gudang data, lalu hak akses.",
    },
    {
      id: "cloud-06-14", kind: "choice", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Kami akan memindahkan platform analitik dari AWS ke Fabric. Rencana kami: ganti S3 dengan OneLake, Redshift dengan Fabric Warehouse, EMR dengan Fabric Spark, selesai. Setuju?\" Jawaban mana yang paling tepat?",
      options: [
        "Setuju, karena halaman perbandingan resmi sudah memasangkan ketiga layanan itu",
        "Itu titik awal; saya data dulu semua yang dipakai, lalu uji performa dan biayanya",
        "Tidak setuju, karena Fabric tidak bisa membaca data yang tersimpan di S3",
        "Tidak perlu rencana sepanjang itu; cukup salin semua query apa adanya ke Fabric",
      ],
      answer: 1,
      why: "Halaman analitik Microsoft menulis bahwa platform analitik tidak boleh dipindahkan sebagai daftar penggantian satu lawan satu, dan meminta inventaris sumber, format, pipeline, kode transformasi, dialek query, model semantik, keamanan, serta uji performa dan biaya dengan beban kerja sungguhan, karena padanan layanan tidak selalu punya fitur yang sama persis. Fabric justru bisa membaca S3 lewat shortcut OneLake, dan query harus ditulis ulang karena dialeknya berbeda.",
      hint: "Ingat peringatan di halaman perbandingan resmi tentang penggantian satu lawan satu.",
    },
    {
      id: "cloud-06-15", kind: "explain", level: "wawancara",
      prompt: "Pewawancara bertanya: \"Pengalamanmu di Microsoft Fabric, sedangkan tim kami memakai Google Cloud. Bagaimana kamu bisa cepat produktif?\" Jawab dengan kalimatmu sendiri.",
      model: "Konsep yang saya kuasai tidak bergantung pada satu cloud: SQL, desain star schema, pipeline yang idempoten, data lake dengan Parquet dan Delta, Spark, dan orkestrasi DAG. Saya akan memetakan setiap bagian yang saya pakai di Fabric ke padanannya di Google Cloud: OneLake ke Cloud Storage, Fabric Warehouse ke BigQuery, Fabric Spark ke Managed Service for Apache Spark (dulu Dataproc), pipeline atau Airflow job ke Managed Service for Apache Airflow (dulu Cloud Composer), Eventstreams ke Pub/Sub dan Dataflow, dan peran workspace ke IAM Google Cloud. Lalu saya mempelajari perbedaannya dari dokumentasi resmi, terutama dialek GoogleSQL, misalnya urutan argumen DATE_TRUNC, dan cara IAM memberi role lewat allow policy. Untuk latihan tanpa biaya, saya bisa memakai BigQuery sandbox. Di minggu pertama saya akan membaca pipeline yang sudah ada dan mengerjakan satu perubahan kecil lewat pull request.",
      hint: "Pisahkan konsep yang berlaku di semua cloud dari hal yang khusus Google Cloud, lalu sebut cara belajarnya.",
    },
    {
      id: "cloud-06-16", kind: "choice",
      prompt: "Apa ciri external table di BigQuery?",
      options: ["Data tetap di sumber dan hanya dibaca", "Data disalin ke BigQuery setiap malam", "Barisnya bisa diubah dengan UPDATE", "Hanya bisa dipakai untuk data streaming"],
      answer: 0,
      why: "External table membaca data di tempatnya, misalnya Cloud Storage, dan tidak mendukung DML.",
      hint: "Ingat apa yang tidak disalin.",
    },
    {
      id: "cloud-06-17", kind: "choice",
      prompt: "Pipeline perlu menyimpan kata sandi database di AWS. Layanan mana yang sepadan dengan Azure Key Vault?",
      options: ["Secrets Manager", "CloudWatch", "DynamoDB", "Quick Sight"],
      answer: 0,
      why: "Secrets Manager menyimpan dan merotasi kredensial. CloudWatch memantau, DynamoDB database NoSQL, Quick Sight laporan.",
      hint: "Cari yang tugasnya menyimpan rahasia.",
    },
  ];
