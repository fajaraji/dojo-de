# Sumber bab model-10 (arsitektur dan membaca model), dibaca 2026-12-28

- information_schema: kumpulan view tentang objek di database → https://www.postgresql.org/docs/current/information-schema.html
- constraint_column_usage hanya menampilkan kolom di tabel milik peran aktif → https://www.postgresql.org/docs/current/infoschema-constraint-column-usage.html
- pg_constraint dan jenisnya → https://www.postgresql.org/docs/current/catalog-pg-constraint.html
- col_description, pg_get_viewdef (hasil rekonstruksi, bukan teks asli) → https://www.postgresql.org/docs/current/functions-info.html
- Tubuh function berupa teks tidak ditelusuri ketergantungannya; BEGIN ATOMIC dicatat → https://www.postgresql.org/docs/current/ddl-depend.html
- Tanda kardinalitas dan garis pengenal/bukan di erDiagram → https://mermaid.js.org/syntax/entityRelationshipDiagram.html
- Lambda dua jalur (batch, speed) dengan serving layer; Kappa satu jalur dengan putar ulang → https://learn.microsoft.com/en-us/azure/architecture/databases/guide/big-data-architectures
- Data lake menyimpan data dalam bentuk asli; lapisan medallion → https://learn.microsoft.com/en-us/azure/architecture/data-guide/scenarios/data-lake
- Medallion adalah anjuran, bukan keharusan → https://learn.microsoft.com/en-us/azure/databricks/lakehouse/medallion
- Gudang 3NF pusat memberi makan mart (Corporate Information Factory) → https://www.kimballgroup.com/2004/03/differences-of-opinion/
- Empat prinsip data mesh, domain, sifat data product → https://martinfowler.com/articles/data-mesh-principles.html (tulisan penggagasnya, Zhamak Dehghani)
- Data fabric: pendekatan rancangan, bukan perangkat lunak; berdampingan dengan data mesh → https://www.ibm.com/think/topics/data-fabric
- Microsoft Fabric: platform analitik, OneLake → https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview
- dbt Semantic Layer: metrik didefinisikan sekali, berbasis MetricFlow → https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl
- Master data management dan golden record → https://learn.microsoft.com/en-us/purview/data-governance-master-data-management
- Bagian Open Data Contract Standard (YAML: fundamentals, schema, data quality, team, SLA) → https://bitol-io.github.io/open-data-contract-standard/latest/
- Isi ADR dan aturan tidak menyunting yang diterima → https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record

## Tidak ditemukan di sumber resmi

- Definisi reference data: ditulis dengan penjelasan biasa.
- Nama kolom YAML di contoh data contract bukan nama field standar ODCS; ditandai sebagai contoh bentuk.
