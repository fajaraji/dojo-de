# Sumber bab model-01 (tambahan 2026-12-28)
- 1NF, 2NF, 3NF, dan bahwa BCNF jarang dipertimbangkan di praktik; boleh menyimpang dari 3NF karena kinerja → https://learn.microsoft.com/en-us/troubleshoot/microsoft-365-apps/access/database-normalization-description (halaman itu menyamakan BCNF dengan 4NF; itu tidak diikuti)
- Definisi BCNF (setiap penentu harus kunci kandidat) dan hilangnya aturan sesudah dipecah: https://en.wikipedia.org/wiki/Boyce%E2%80%93Codd_normal_form (dicek 2026-12-28; istilah teori basis data, tidak ada dokumentasi produk yang mendefinisikannya)
- Data lake menyimpan data bentuk asli, schema-on-read lawan schema-on-write, risiko data swamp, kapan dipakai → https://learn.microsoft.com/en-us/azure/architecture/data-guide/scenarios/data-lake
- Lakehouse menggabungkan data lake dan kemampuan query gudang data, dengan jaminan transaksi (Delta Lake) → https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-overview
- Tanda crow's foot |o, ||, }o, }| dan artinya di Mermaid → https://mermaid.js.org/syntax/entityRelationshipDiagram.html
- Angka data (42 produk berharga lebih dari satu, 1–5 produk per pesanan, 18–3.429 pesanan per produk) → node tools/query.mjs
