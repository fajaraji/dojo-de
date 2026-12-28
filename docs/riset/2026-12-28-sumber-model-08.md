# Sumber klaim bab model-08 (dibaca 2026-12-28)

Basis Kimball: https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/

- SCD tipe 0: nilai tidak pernah berubah; dipakai untuk atribut "asli" dan sebagian besar atribut dimensi tanggal → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-0/
- SCD tipe 4: atribut yang cepat berubah dipisah ke mini-dimension berkunci sendiri; fakta menyimpan kunci dimensi dasar dan kunci mini → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-4-mini-dimension/
- SCD tipe 5: tipe 4 ditambah referensi mini-dimension terkini (ditimpa) di dimensi dasar → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-5/
- SCD tipe 6: baris tipe 2 ditambah atribut nilai terkini yang ditimpa di semua versi → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-6/
- SCD tipe 7: fakta menyimpan durable key dan surrogate key; pandangan as-is dan as-was → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-7/
- Role-playing: satu dimensi fisik dipakai beberapa kali lewat view per peran → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/role-playing-dimension/
- Junk dimension cukup berisi kombinasi yang muncul → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/junk-dimension/
- Degenerate dimension: tanpa isi selain kunci, tinggal di fakta → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/degenerate-dimension/
- Outrigger boleh tetapi dipakai hemat → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/outrigger-dimension/
- Kimball menyarankan menghindari snowflake → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/snowflake-dimension/
- Bridge table multivalued: satu baris per nilai dalam kelompok, fakta menunjuk kunci kelompok; bridge atas dimensi tipe 2 perlu tanggal berlaku → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/multivalued-dimension-bridge-table/
- Bobot (allocation/weighting factor) per baris bridge; tanpa itu metrik satu baris fakta menempel ke banyak baris dimensi → https://www.kimballgroup.com/2014/05/design-tip-166-potential-bridge-table-detours/
- Fixed depth hierarchy: tingkat jadi atribut terpisah → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/fixed-depth-hierarchy/
- Hierarki tidak rata: bridge berisi satu baris per jalur; alternatif pathstring yang rentan perubahan struktur → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/ragged-variable-depth-hierarchy/
- Factless fact; yang tidak terjadi = tabel cakupan dikurangi tabel aktivitas → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/factless-fact-table/
- Mata uang ganda: kolom mata uang asli dan satu mata uang baku, dimensi mata uang → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/multiple-currencies/
- Satuan ganda: fakta dalam satuan baku dan faktor konversi di baris fakta → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/multiple-units-of-measure/
- Supertype dan subtype (core dan custom) → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/supertype-subtype-heterogeneous/
- Timespan fact: tanggal berlaku, tanggal akhir, penanda terkini, hanya untuk kasus terisolasi → https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/timespan-fact-table/
- Fabric: ulangi nilai induk pada hierarki tidak rata; snowflake hanya untuk kasus tertentu; contoh outrigger geografi; junk berisi kombinasi penuh → https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-dimension-tables
- Power BI: tabel jembatan, satu relasi dua arah, total tidak bisa dijumlah, jangan hubungkan dua dimensi langsung banyak-ke-banyak → https://learn.microsoft.com/en-us/power-bi/guidance/relationships-many-to-many
- DAX PATH membuat jalur induk-anak → https://learn.microsoft.com/en-us/dax/understanding-functions-for-parent-child-hierarchies-in-dax
- Fabric Data Warehouse tidak mendukung query rekursif → https://learn.microsoft.com/en-us/fabric/data-warehouse/tsql-surface-area
- SQL Server mendukung CTE rekursif, sintaksis tanpa kata RECURSIVE → https://learn.microsoft.com/en-us/sql/t-sql/queries/with-common-table-expression-transact-sql

Catatan: halaman CTE di atas mencantumkan Fabric Warehouse di "Applies to" untuk CTE secara umum; larangan rekursi untuk Fabric diambil dari halaman surface area. Angka di bab berasal dari data TokoKita (tools/query.mjs dan pemeriksa). Kurs, stok, dan data subtype/satuan adalah karangan dan ditandai di bab.
