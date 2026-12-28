// Soal bab fabric-12, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-12-01", kind: "choice", butir: ["1.9"], domain: 1,
    prompt: `<p>A finance analyst needs to query one warehouse in a workspace. The analyst must not see any other item in that workspace. You must follow the principle of least privilege.</p><p>What should you do?</p>`,
    gist: "Analis hanya perlu satu warehouse. Cara paling kecil?",
    options: ["Add the analyst to the workspace with the Viewer role.", "Share the warehouse with the analyst and grant only the permissions required.", "Add the analyst to the workspace with the Contributor role.", "Add the analyst to the workspace with the Member role."], answer: 1,
    why: `<p>Kata kuncinya “must not see any other item” dan “least privilege”. Jawabannya berbagi satu item: <b>Share the warehouse</b> memberi akses hanya ke warehouse itu. Menambah dengan <b>Viewer role</b> memperlihatkan semua item di workspace. <b>Contributor role</b> bahkan bisa mengubah dan menghapus item, dan <b>Member role</b> bisa mengajak orang lain.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/share-items">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Lapisan akses dan least privilege</b>.`,
  },
  {
    id: "fabric-12-02", kind: "choice", butir: ["1.8"], domain: 1,
    prompt: `<p>A data engineer must create notebooks and pipelines in a workspace and must add other users to the Contributor role. The engineer must not be able to delete the workspace.</p><p>Which workspace role should you assign?</p>`,
    gist: "Buat item, tambah Contributor, tidak boleh hapus workspace.",
    options: ["Admin", "Member", "Contributor", "Viewer"], answer: 1,
    why: `<p>Kata kuncinya “add other users to the Contributor role” dan “must not delete the workspace”. <b>Member</b> bisa membuat item dan menambah orang dengan peran Member ke bawah. <b>Admin</b> juga bisa, tapi Admin boleh menghapus workspace. <b>Contributor</b> bisa membuat item tapi tidak bisa menambah orang. <b>Viewer</b> hanya melihat.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Peran workspace secara rinci</b>.`,
  },
  {
    id: "fabric-12-03", kind: "yesno", butir: ["1.8"], domain: 1,
    prompt: `<p>A user has the Viewer role in a Fabric workspace and no other permissions.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Viewer tanpa izin lain: apa yang bisa?",
    statements: ["The user can query warehouse tables by using T-SQL.", "The user can read lakehouse Delta files by using a Spark notebook.", "The user can run a pipeline in the workspace."], answer: [true,false,false],
    why: `<p>Kata kuncinya “Viewer role” dan “no other permissions”. Kueri T-SQL boleh, karena Viewer membawa ReadData. Membaca berkas lewat Spark tidak, karena butuh ReadAll atau role OneLake security. Menjalankan pipeline tidak, itu mulai dari Contributor.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/2">Kenapa Nadia bisa menghapus pipeline?</a>.`,
  },
  {
    id: "fabric-12-04", kind: "choice", butir: ["1.8"], domain: 1,
    prompt: `<p>A user is added directly to a workspace as a Viewer. The user is also a member of two security groups that have the Member and Contributor roles in the same workspace.</p><p>What is the user's effective role?</p>`,
    gist: "Ada tiga jalan peran. Yang berlaku?",
    options: ["Viewer, because a direct assignment overrides group assignments.", "Contributor, because Fabric uses the most restrictive group role.", "Member, because the highest level of permission applies to the user.", "Admin, because multiple role assignments are combined into a higher role."], answer: 2,
    why: `<p>Kata kuncinya “two security groups” dan “effective role”. Peran yang berlaku adalah yang tertinggi, jadi <b>Member</b>. Alasan <b>direct assignment overrides</b> salah karena penetapan langsung tidak mengalahkan grup. <b>Most restrictive</b> juga salah, arahnya terbalik. <b>Admin</b> tidak mungkin muncul karena tidak ada jalan yang memberinya.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/3">Sudah dijadikan Viewer, kok masih bisa menghapus?</a>.`,
  },
  {
    id: "fabric-12-05", kind: "choice", butir: ["1.8"], domain: 1,
    prompt: `<p>You remove a user's workspace role while the user is signed in to Fabric.</p><p>When does the change take effect for the user?</p>`,
    gist: "Peran dicabut saat user sedang login. Kapan berlaku?",
    options: ["The next time the user signs in to Fabric.", "Immediately, in every open browser session.", "Only after the workspace Admin restarts the capacity.", "Only after the semantic models are refreshed."], answer: 0,
    why: `<p>Kata kuncinya “remove a user's workspace role” dan “signed in”. Perubahan akses workspace berlaku saat <b>next time the user signs in</b>. Tidak <b>immediately</b> di sesi terbuka. Me-restart <b>capacity</b> atau me-refresh <b>semantic models</b> tidak ada hubungannya dengan peran.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/give-access-workspaces">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Grup, peran tertinggi, dan batas workspace</b>.`,
  },
  {
    id: "fabric-12-06", kind: "choice", butir: ["1.8"], domain: 1,
    prompt: `<p>Users must be able to access Microsoft Fabric only from devices that are enrolled in Microsoft Intune. The rule must apply regardless of the workspace role of each user.</p><p>What should you configure?</p>`,
    gist: "Hanya perangkat terdaftar Intune, berapa pun perannya.",
    options: ["A OneLake security role in each lakehouse that lists the approved devices.", "A workspace role assignment that gives unmanaged devices the Viewer role.", "A Conditional Access policy in Microsoft Entra ID that targets Fabric related services.", "A row-level security policy that filters rows based on the device name."], answer: 2,
    why: `<p>Kata kuncinya “only from devices that are enrolled” dan “regardless of the workspace role”. Yang memeriksa perangkat saat login adalah <b>Conditional Access policy</b>. <b>OneLake security role</b> dan <b>row-level security</b> mengatur data yang dibuka, bukan perangkat. <b>Workspace role assignment</b> tidak bisa memilih berdasarkan perangkat.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/security/security-conditional-access">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Conditional Access di Microsoft Entra ID</b>.`,
  },
  {
    id: "fabric-12-07", kind: "choice", butir: ["1.9"], domain: 1,
    prompt: `<p>You need to send a link to a report to colleagues who already have access to it. The link must not grant any new permission.</p><p>Which link type should you choose?</p>`,
    gist: "Tautan yang tidak menambah hak apa pun.",
    options: ["People in your organization", "People with existing access", "Specific people", "Direct access"], answer: 1,
    why: `<p>Kata kuncinya “already have access” dan “must not grant any new permission”. <b>People with existing access</b> hanya alamat, tidak memberi hak. <b>People in your organization</b> dan <b>Specific people</b> memberi minimal Read. <b>Direct access</b> adalah tab untuk memberi izin, bukan jenis tautan.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/share-items">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Berbagi item dan mengelola izinnya</b>.`,
  },
  {
    id: "fabric-12-08", kind: "choice", butir: ["1.9"], domain: 1,
    prompt: `<p>User1 is a Viewer in a workspace. A lakehouse in the workspace was also shared with User1. You remove all permissions that were shared with User1 by using Manage permissions on the lakehouse. User1 can still open the lakehouse and query it by using T-SQL.</p><p>What should you do to remove the access?</p>`,
    gist: "Share sudah dicabut tapi masih bisa. Harus apa?",
    options: ["Remove the sharing link and create a new link that has no permissions.", "Remove User1 from the workspace role in Manage access.", "Delete the SQL analytics endpoint of the lakehouse and wait two hours.", "Grant User1 the Build permission and then revoke it."], answer: 1,
    why: `<p>Kata kuncinya “is a Viewer” dan “can still open”. Izin dari peran workspace tidak bisa dicabut di halaman item, jadi <b>Remove User1 from the workspace role</b>. <b>Create a new link</b> tidak menyentuh peran. <b>Delete the SQL analytics endpoint</b> merusak fitur tanpa mencabut hak. <b>Build permission</b> tidak berkaitan.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/share-items">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/5">Satu tautan yang tidak membuka apa pun</a>.`,
  },
  {
    id: "fabric-12-09", kind: "match", butir: ["1.9"], domain: 1,
    prompt: `<p>You share a lakehouse with three users who are not members of the workspace.</p><p>Match each requirement to the permission to select. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Cocokkan kebutuhan dengan pilihan share.",
    rows: ["Query all tables by using T-SQL through the SQL analytics endpoint", "Read the lakehouse files by using an Apache Spark notebook", "Only connect to the item and receive data access later through T-SQL GRANT"], choices: ["Read all with SQL analytics endpoint", "Read all with Apache Spark", "No additional permission (Read only)", "Execute Apache Spark"], answer: [0,1,2],
    why: `<p>Kata kuncinya T-SQL, Spark, dan “only connect”. T-SQL memakai <b>Read all with SQL analytics endpoint</b> (ReadData). Spark membaca berkas dengan <b>Read all with Apache Spark</b> (ReadAll). Hanya terhubung lalu diberi GRANT cukup <b>No additional permission</b>. <b>Execute Apache Spark</b> untuk menjalankan job lewat Livy, bukan syarat membaca.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-sharing">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>ReadData, ReadAll, dan izin item lainnya</b>.`,
  },
  {
    id: "fabric-12-10", kind: "choice", butir: ["1.9"], domain: 1,
    prompt: `<p>An application uses a service principal to read data from a warehouse. A developer tries to share the warehouse directly with the service principal and fails.</p><p>What is the reason?</p>`,
    gist: "Share warehouse ke service principal gagal. Kenapa?",
    options: ["Direct sharing of a warehouse to a service principal is not supported.", "A service principal can receive only the Admin workspace role in Fabric.", "The warehouse must be in Direct Lake mode before it can be shared.", "Only the item owner can share a warehouse with any identity."], answer: 0,
    why: `<p>Kata kuncinya “service principal” dan “share the warehouse directly”. <b>Direct sharing to a service principal is not supported</b>. Service principal bisa diberi peran workspace apa pun, jadi klaim <b>only the Admin workspace role</b> salah. <b>Direct Lake mode</b> adalah mode semantic model, bukan syarat share. Admin dan Member juga boleh membagikan, bukan <b>only the item owner</b>.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/share-warehouse-manage-permissions">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/7">Pemilik warehouse pindah tim, penerima share ikut macet</a>.`,
  },
  {
    id: "fabric-12-11", kind: "multi", butir: ["1.9"], domain: 1,
    prompt: `<p>A warehouse is shared with users who are not workspace members.</p><p>Each correct answer presents a complete solution. Select two.</p><p>Which two statements describe this kind of sharing?</p>`,
    gist: "Dua fakta tentang share warehouse.",
    options: ["Recipients access the warehouse by using the item owner's identity.", "Recipients can share the warehouse with other users by default.", "Sharing with no additional permission lets recipients connect but not query tables.", "Sharing with no additional permission lets recipients read every table."], answer: [0,2],
    why: `<p>Kata kuncinya “not workspace members”. Penerima memakai <b>identity of the item owner</b> saat mengakses, dan <b>no additional permission</b> hanya memberi koneksi sampai ada GRANT. Penerima tidak bisa <b>share the warehouse</b> lagi. <b>Read every table</b> butuh ReadData.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/share-warehouse-manage-permissions">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Izin bawaan warehouse dan cara share bekerja</b>.`,
  },
  {
    id: "fabric-12-12", kind: "choice", butir: ["1.10"], domain: 1,
    prompt: `<p>User1 has the ReadData permission on a warehouse. You must prevent User1 from reading the dbo.customers table. User1 must still be able to read the other tables.</p><p>Which statement should you run?</p>`,
    gist: "Tutup satu tabel dari orang yang punya ReadData.",
    options: ["REVOKE SELECT ON OBJECT::dbo.customers FROM [user1@contoso.com];", "DENY SELECT ON OBJECT::dbo.customers TO [user1@contoso.com];", "GRANT SELECT ON OBJECT::dbo.orders TO [user1@contoso.com];", "DENY SELECT ON SCHEMA::dbo TO [user1@contoso.com];"], answer: 1,
    why: `<p>Kata kuncinya “has ReadData” dan “prevent reading dbo.customers”. <b>DENY SELECT</b> pada tabel itu menang atas izin baca menyeluruh. <b>REVOKE SELECT</b> hanya menghapus GRANT atau DENY yang pernah dibuat, sehingga ReadData tetap membuka tabel. <b>GRANT SELECT</b> pada orders tidak mengurangi apa pun. <b>DENY SELECT ON SCHEMA::dbo</b> menutup semua tabel di skema itu.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-granular-permissions">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>GRANT, DENY, REVOKE dan object-level security</b>.`,
  },
  {
    id: "fabric-12-13", kind: "order", butir: ["1.10"], domain: 1,
    prompt: `<p>Twelve analysts must be able to read only the dbo.orders table in a warehouse. You must minimize administrative effort when analysts join or leave. Each analyst must be able to read dbo.orders immediately after being added.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Izin satu tabel untuk banyak orang, mudah dirawat.",
    options: ["Create a database role by using CREATE ROLE.", "Grant SELECT on dbo.orders to the role.", "Add each analyst to the role by using ALTER ROLE ADD MEMBER.", "Grant SELECT on dbo.orders to each analyst individually.", "Add each analyst to the db_datareader role."], answer: [0,1,2],
    why: `<p>Kata kuncinya “minimize administrative effort”. Urutannya <b>Create a database role</b>, <b>Grant SELECT to the role</b>, lalu <b>Add each analyst to the role</b>. Izin diberikan dulu supaya analis langsung bisa membaca begitu dimasukkan. Memberi <b>each analyst individually</b> mengulang pekerjaan setiap ada orang baru. Memasukkan ke <b>db_datareader</b> membuka semua tabel, bukan hanya orders.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-granular-permissions">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/9">Izin untuk 12 analis, diketik satu kali</a>.`,
  },
  {
    id: "fabric-12-14", kind: "choice", butir: ["1.10"], domain: 1,
    prompt: `<p>You need to complete a query so that a user can list the database permissions that the current user holds.</p><pre class="sql"><code>SELECT * FROM [1](NULL, 'Database');</code></pre><p>What should you use for [1]?</p>`,
    gist: "Fungsi untuk melihat izin milik sendiri.",
    options: ["sys.fn_my_permissions", "sys.database_permissions", "sys.database_principals", "sys.sql_modules"], answer: 0,
    why: `<p>Kata kuncinya “permissions that the current user holds” dan tanda kurung dengan argumen. <b>sys.fn_my_permissions</b> adalah fungsi yang menerima objek dan jenisnya. <b>sys.database_permissions</b> dan <b>sys.database_principals</b> adalah tampilan sistem, bukan fungsi, dan tidak menerima argumen. <b>sys.sql_modules</b> berisi definisi modul.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-granular-permissions">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Custom database role, built-in role, dan memeriksa izin</b>.`,
  },
  {
    id: "fabric-12-15", kind: "choice", butir: ["1.10"], domain: 1,
    prompt: `<p>An application account must run a stored procedure that summarizes dbo.orders. The account must not be able to query dbo.orders directly. The procedure and table have the same owner.</p><p>Which set of statements should you run?</p>`,
    gist: "Boleh jalankan procedure, tidak boleh baca tabel.",
    options: ["GRANT SELECT ON dbo.orders TO [app]; DENY EXECUTE ON dbo.usp_total TO [app];", "GRANT EXECUTE ON dbo.usp_total TO [app]; DENY SELECT ON dbo.orders TO [app];", "GRANT CONTROL ON dbo.usp_total TO [app]; GRANT SELECT ON dbo.orders TO [app];", "DENY EXECUTE ON dbo.usp_total TO [app]; DENY SELECT ON dbo.orders TO [app];"], answer: 1,
    why: `<p>Kata kuncinya “must run a stored procedure” dan “must not query directly”. <b>GRANT EXECUTE</b> disertai <b>DENY SELECT</b> memberi satu pintu lewat procedure. Versi <b>GRANT SELECT dengan DENY EXECUTE</b> terbalik. <b>GRANT CONTROL dengan SELECT</b> justru membuka tabel dan memberi kuasa berlebih. <b>DENY keduanya</b> membuat procedure tidak bisa dijalankan.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-granular-permissions">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Akses lewat stored procedure</b>.`,
  },
  {
    id: "fabric-12-16", kind: "choice", butir: ["1.10"], domain: 1,
    prompt: `<p>A warehouse contains dbo.patients with the columns patient_id, name, and medical_history. You run the following statements.</p><pre class="sql"><code>GRANT SELECT ON dbo.patients TO receptionist;
DENY SELECT ON dbo.patients (medical_history) TO receptionist;</code></pre><p>A member of the receptionist role, who has no other permissions on the table, runs SELECT * FROM dbo.patients.</p><p>What is the result?</p>`,
    gist: "DENY satu kolom lalu SELECT *.",
    options: ["The query returns all rows without the medical_history column.", "The query returns all rows and shows NULL in medical_history.", "The query fails with a permission error for the medical_history column.", "The query returns all columns because GRANT on the table takes precedence."], answer: 2,
    why: `<p>Kata kuncinya “DENY SELECT on a column” dan “SELECT *”. Karena * mencakup kolom terlarang, <b>the query fails</b>. Kolom <b>without medical_history</b> atau <b>NULL</b> tidak terjadi di T-SQL; itu perilaku Spark pada OneLake security. <b>GRANT takes precedence</b> salah, DENY pada kolom tetap berlaku.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/column-level-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Column-level security</b>.`,
  },
  {
    id: "fabric-12-17", kind: "match", butir: ["1.10"], domain: 1,
    prompt: `<p>You need to complete the code that restricts rows in dbo.order_city by city.</p><pre class="sql"><code>CREATE [1] security.filter_city
ADD [2] PREDICATE security.fn_filter_city(city)
ON dbo.order_city
WITH ([3] = ON);</code></pre><p>Match each placeholder to the correct keyword. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Lengkapi kode security policy.",
    rows: ["[1]", "[2]", "[3]"], choices: ["SECURITY POLICY", "FILTER", "STATE", "FUNCTION", "BLOCK"], answer: [0,1,2],
    why: `<p>Kata kuncinya “restricts rows” dan bentuk <code>ADD ... PREDICATE</code>. Yang dibuat <b>SECURITY POLICY</b>, jenisnya <b>FILTER</b>, dan dinyalakan dengan <b>STATE</b> = ON. <b>FUNCTION</b> sudah dibuat sebelumnya, bukan objek yang memasang ke tabel. <b>BLOCK</b> bukan yang dipakai untuk menyaring hasil baca.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/row-level-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Row-level security di warehouse</b>.`,
  },
  {
    id: "fabric-12-18", kind: "choice", butir: ["1.10"], domain: 1,
    prompt: `<p>A security policy filters rows of dbo.sales with the following predicate function.</p><pre class="sql"><code>CREATE FUNCTION security.fn_rep(@rep AS varchar(100))
RETURNS TABLE WITH SCHEMABINDING AS
RETURN SELECT 1 AS ok WHERE @rep = USER_NAME();</code></pre><p>A workspace Admin whose name does not appear in the SalesRep column runs SELECT COUNT(*) FROM dbo.sales.</p><p>What is returned?</p>`,
    gist: "RLS dan Admin.",
    options: ["The total number of rows, because Admins bypass security policies.", "An error, because the predicate function does not return a value for the Admin.", "0, because the filter applies to every user, including Admins.", "The number of rows that have a NULL SalesRep value."], answer: 2,
    why: `<p>Kata kuncinya “security policy” dan “workspace Admin”. Policy berlaku untuk semua orang, jadi hasilnya <b>0</b>. <b>Admins bypass</b> salah. Filter tidak melempar <b>error</b>. Baris <b>NULL</b> tidak lolos karena NULL tidak sama dengan nama siapa pun.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/row-level-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/12">Kurir Bandung hanya melihat pesanan Bandung</a>.`,
  },
  {
    id: "fabric-12-19", kind: "yesno", butir: ["1.10"], domain: 1,
    prompt: `<p>A security policy with a filter predicate is enabled on a table in a Fabric warehouse.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Perilaku filter predicate.",
    statements: ["A filter predicate can prevent a user from inserting a row that the user cannot see afterwards.", "A filtered user cannot update rows that the predicate hides.", "Setting STATE = OFF keeps the policy but stops filtering rows."], answer: [false,true,true],
    why: `<p>Kata kuncinya “filter predicate”. INSERT tidak dihalangi, jadi pernyataan pertama salah. Baris yang tersaring tidak bisa diubah atau dihapus, jadi yang kedua benar. <b>STATE = OFF</b> mematikan saringan tanpa menghapus policy.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/row-level-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Perilaku, izin, dan batasan RLS T-SQL</b>.`,
  },
  {
    id: "fabric-12-20", kind: "order", butir: ["1.10"], domain: 1,
    prompt: `<p>You need to change the logic of a predicate function that is used by a security policy with SCHEMABINDING.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Urutan mengubah fungsi yang dipakai policy.",
    options: ["Drop the security policy.", "Alter the predicate function.", "Create the security policy again.", "Alter the function while the security policy is enabled.", "Set the security policy STATE to OFF only and then alter the function."], answer: [0,1,2],
    why: `<p>Kata kuncinya “used by a security policy” dan “SCHEMABINDING”. Urutannya <b>Drop the security policy</b>, <b>Alter the predicate function</b>, lalu <b>Create the security policy again</b>. Mengubah fungsi <b>while the policy is enabled</b> gagal. Sekadar <b>STATE to OFF</b> tidak melepas ikatan fungsi ke policy.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/row-level-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/13">Saringannya jalan. Apa saja yang masih bisa bocor?</a>.`,
  },
  {
    id: "fabric-12-21", kind: "match", butir: ["1.11"], domain: 1,
    prompt: `<p>You must mask columns in a warehouse for users who do not have the UNMASK permission.</p><p>Match each requirement to the masking function. Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Cocokkan kebutuhan dengan fungsi mask.",
    rows: ["Show only the last four characters of a card number", "Show an email address as its first letter followed by XXX@XXXX.com", "Replace a numeric bonus with a value from 1 to 100"], choices: ["partial()", "email()", "random()", "default()"], answer: [0,1,2],
    why: `<p>Kata kuncinya “last four characters”, “email address”, dan “value from 1 to 100”. <b>partial()</b> mengatur awalan, isian, dan akhiran. <b>email()</b> menghasilkan pola aXXX@XXXX.com. <b>random()</b> memberi angka acak dalam rentang. <b>default()</b> menutup seluruh nilai tanpa pola khusus.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dynamic-data-masking">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Dynamic data masking dan empat masking function</b>.`,
  },
  {
    id: "fabric-12-22", kind: "choice", butir: ["1.11"], domain: 1,
    prompt: `<p>You need to complete the statement so that only the last four characters of the phone column are shown.</p><pre class="sql"><code>ALTER TABLE dbo.customers
ALTER COLUMN phone ADD MASKED WITH (FUNCTION = '[1]');</code></pre><p>What should you use for [1]?</p>`,
    gist: "Tampilkan hanya empat karakter terakhir.",
    options: [`partial(4,"XXXXXXXX",0)`, `partial(0,"XXXXXXXX",4)`, "default()", "email()"], answer: 1,
    why: `<p>Kata kuncinya “last four characters”. Susunan <b>partial</b> adalah awalan, isian, akhiran, jadi <b>partial(0,"XXXXXXXX",4)</b> yang benar. <b>partial(4,...,0)</b> menampilkan empat karakter depan. <b>default()</b> menutup semuanya. <b>email()</b> untuk alamat email.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dynamic-data-masking">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/14">Perlu lihat barisnya, jangan sampai email utuhnya</a>.`,
  },
  {
    id: "fabric-12-23", kind: "multi", butir: ["1.11"], domain: 1,
    prompt: `<p>A column in a warehouse is masked with default().</p><p>Each correct answer presents a complete solution. Select two.</p><p>Which two users see the original values?</p>`,
    gist: "Siapa melihat data asli?",
    options: ["A user who has the Contributor workspace role.", "A user who has only the ReadData permission through item sharing.", "A user who was granted SELECT and UNMASK on the column.", "A user who has the Viewer workspace role and no other permissions."], answer: [0,2],
    why: `<p>Kata kuncinya “see the original values”. <b>Contributor</b> memegang CONTROL atas database, dan user yang diberi <b>SELECT and UNMASK</b> melihat nilai asli. Pemegang <b>only the ReadData</b> dan <b>Viewer</b> tanpa izin lain punya SELECT tanpa UNMASK, jadi melihat versi tersamar.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dynamic-data-masking">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>UNMASK, izin DDM, dan batasnya</b>.`,
  },
  {
    id: "fabric-12-24", kind: "choice", butir: ["1.11"], domain: 1,
    prompt: `<p>A user without UNMASK runs the following query on a table whose total_amount column is masked with default().</p><pre class="sql"><code>SELECT order_id, total_amount
FROM dbo.orders
WHERE total_amount &gt; 200000;</code></pre><p>One row in the table has a total_amount of 255000. What is returned?</p>`,
    gist: "Filter pada kolom bermask.",
    options: ["No rows, because masked values are 0 and do not satisfy the filter.", "The row with total_amount shown as 0, because filtering uses the real value.", "The row with total_amount shown as 255000, because it matched the filter.", "An error, because a masked column cannot be used in a WHERE clause."], answer: 1,
    why: `<p>Kata kuncinya “without UNMASK” dan “WHERE total_amount”. Saringan memakai nilai asli, tampilannya saja yang disamarkan: <b>shown as 0</b>. <b>No rows</b> salah karena penyaringan terjadi pada nilai tersimpan. Nilai <b>255000</b> tidak diperlihatkan. Tidak ada <b>error</b>, dan justru inilah celah tebak-menebak DDM.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/dynamic-data-masking">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/15">Siapa yang tetap melihat angka asli?</a>.`,
  },
  {
    id: "fabric-12-25", kind: "choice", butir: ["1.15"], domain: 1,
    prompt: `<p>You create a OneLake security role that grants Read on only the Orders table in a lakehouse and add User1. User1 has the ReadAll permission on the lakehouse. User1 can still read all tables by using a notebook.</p><p>What should you do?</p>`,
    gist: "Role terbatas tidak bekerja karena apa?",
    options: ["Add a second role to the lakehouse that denies all other tables to User1.", "Modify or delete the DefaultReader role so that it no longer includes User1.", "Run DENY SELECT on the other tables in the SQL analytics endpoint.", "Change the SQL analytics endpoint to delegated identity mode."], answer: 1,
    why: `<p>Kata kuncinya “has ReadAll” dan “can still read all tables”. ReadAll menjadikan User1 anggota DefaultReader, jadi <b>modify or delete the DefaultReader role</b> supaya tidak lagi mencakup User1. Anggota otomatisnya tidak bisa dibuang satu per satu. Role yang <b>denies</b> tidak ada, karena OneLake security hanya Grant. <b>DENY SELECT</b> tidak berlaku di notebook. <b>Delegated identity mode</b> hanya mengatur endpoint SQL.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/data-access-control-model">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/16">Aturan sudah dipasang, notebook tetap melihat semuanya</a>.`,
  },
  {
    id: "fabric-12-26", kind: "choice", butir: ["1.15"], domain: 1,
    prompt: `<p>Which Fabric item does NOT support OneLake security roles?</p>`,
    gist: "Item mana yang tidak mendukung role OneLake security?",
    options: ["Lakehouse", "Mirrored database", "Warehouse", "Azure Databricks mirrored catalog"], answer: 2,
    why: `<p>Kata kuncinya “does NOT support”. <b>Warehouse</b> diamankan dengan T-SQL, bukan role OneLake security. <b>Lakehouse</b>, <b>Mirrored database</b>, dan <b>Azure Databricks mirrored catalog</b> ada di daftar item yang didukung.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/data-access-control-model">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>OneLake security, data access role, dan DefaultReader</b>.`,
  },
  {
    id: "fabric-12-27", kind: "choice", butir: ["1.15"], domain: 1,
    prompt: `<p>You define OneLake security row-level rules on a lakehouse. The rules work in Spark, but Viewers who query through the SQL analytics endpoint see all rows.</p><p>What should you do?</p>`,
    gist: "Aturan baris jalan di Spark, tidak di SQL.",
    options: ["Change the endpoint data access mode to user's identity mode.", "Grant the Viewers the Read all with Apache Spark permission.", "Create a T-SQL security policy and keep the delegated identity mode.", "Add the Viewers to the DefaultReader role of the lakehouse."], answer: 0,
    why: `<p>Kata kuncinya “work in Spark” tapi tidak di endpoint. Di delegated mode endpoint memakai identitas pemilik, jadi pilih <b>user's identity mode</b>. <b>Read all with Apache Spark</b> malah memperluas akses lewat Spark. <b>T-SQL security policy</b> menduplikasi aturan dan tidak dipakai oleh Spark. <b>DefaultReader</b> membuka semua data.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/sql-analytics-endpoint-onelake-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/17">Aturan OneLake security tidak terbaca di SQL</a>.`,
  },
  {
    id: "fabric-12-28", kind: "yesno", butir: ["1.15"], domain: 1,
    prompt: `<p>A lakehouse SQL analytics endpoint is changed to user's identity mode.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Akibat pindah ke user's identity mode.",
    statements: ["GRANT statements on tables continue to control which tables users can read.", "Table-valued and scalar functions in the endpoint are removed.", "OneLake security roles determine table access for users who have the Viewer role."], answer: [false,true,true],
    why: `<p>Kata kuncinya “changed to user's identity mode”. Di mode ini GRANT pada tabel diabaikan, jadi pernyataan pertama salah. Perpindahan ke arah mana pun menghapus table-valued dan scalar function. Role OneLake menentukan akses tabel bagi Viewer.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/sql-analytics-endpoint-onelake-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>SQL analytics endpoint: user's identity mode dan delegated identity mode</b>.`,
  },
  {
    id: "fabric-12-29", kind: "choice", butir: ["1.15"], domain: 1,
    prompt: `<p>You configure virtual membership for a OneLake security role and select both ReadAll and Write.</p><p>Who becomes a member of the role?</p>`,
    gist: "Dua izin dicentang: dan atau atau?",
    options: ["Users who have either ReadAll or Write on the item.", "Users who have both ReadAll and Write on the item.", "All users in the organization who have ReadAll on any item.", "Only the users whose names you type in the role."], answer: 1,
    why: `<p>Kata kuncinya “select both”. Beberapa izin berarti harus dipunyai semuanya: <b>both ReadAll and Write</b>. <b>Either</b> salah arah. Anggota diambil dari pengguna workspace atas item itu, bukan <b>all users in the organization</b>. Mengetik nama adalah cara lain, bukan akibat virtual member.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/create-manage-roles">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Membuat role OneLake security, virtual member, dan batasnya</b>.`,
  },
  {
    id: "fabric-12-30", kind: "choice", butir: ["1.10"], domain: 1,
    prompt: `<p>A OneLake security role grants Read on the folder Files/sales/2026 to a user who has no other data access.</p><p>Which data can the user read?</p>`,
    gist: "Izin pada satu folder: seberapa jauh?",
    options: ["Only the files directly in Files/sales/2026, without any subfolders.", "All files and subfolders under Files/sales/2026, but not the sibling folders.", "All files under Files/sales, including the other year folders.", "All files and tables in the lakehouse, because parents are traversed."], answer: 1,
    why: `<p>Kata kuncinya “grants Read on the folder”. Izin turun ke <b>all files and subfolders under it</b>, tidak ke folder sebelah. <b>Without any subfolders</b> salah karena ada pewarisan. <b>Including the other year folders</b> salah karena induk hanya dilewati. <b>All files and tables</b> jauh melebihi izin yang diberikan.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/data-access-control-model">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Folder-level access dan pewarisan</b>.`,
  },
  {
    id: "fabric-12-31", kind: "choice", butir: ["1.10"], domain: 1,
    prompt: `<p>A OneLake security role on a lakehouse table hides the email column. A member of the role, who has no other access, runs SELECT * in a Spark notebook.</p><p>What happens?</p>`,
    gist: "CLS OneLake dan SELECT * di Spark.",
    options: ["The query fails because the email column is hidden from the role.", "The query succeeds and returns all columns except email.", "The query succeeds and returns masked values in the email column.", "The query succeeds and returns NULL values in the email column."], answer: 1,
    why: `<p>Kata kuncinya “Spark notebook” dan “hides the column”. Di Spark hasilnya <b>returns all columns except email</b>. <b>Query fails</b> adalah perilaku SQL analytics endpoint. Nilai <b>masked</b> milik DDM, dan OneLake security tidak mendukungnya. <b>NULL values</b> tidak dipakai.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/table-column-row-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Row-level dan column-level security di OneLake</b>.`,
  },
  {
    id: "fabric-12-32", kind: "choice", butir: ["1.10"], domain: 1,
    prompt: `<p>You need a OneLake security row-level rule that shows only customers in Bandung.</p><pre class="sql"><code>[1]</code></pre><p>Which statement should you use for [1]?</p>`,
    gist: "Sintaks saringan baris OneLake.",
    options: ["SELECT * FROM dbo.customers WHERE city = 'Bandung'", "SELECT * FROM dbo.customers WHERE city = USER_NAME()", "CREATE SECURITY POLICY dbo.f ADD FILTER PREDICATE city = 'Bandung'", "SELECT c.* FROM dbo.customers AS c JOIN dbo.access AS a ON a.city = c.city"], answer: 0,
    why: `<p>Kata kuncinya “OneLake security row-level rule”. Bentuknya <b>SELECT * FROM schema.table WHERE</b> dengan nilai statis. Aturan OneLake tidak boleh dinamis, jadi <b>USER_NAME()</b> tidak bisa. <b>CREATE SECURITY POLICY</b> adalah T-SQL warehouse. <b>JOIN</b> ke tabel lain tidak didukung.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/row-level-security-syntax">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/20">Satu role, hanya baris Bandung, tanpa email</a>.`,
  },
  {
    id: "fabric-12-33", kind: "choice", butir: ["1.15"], domain: 1,
    prompt: `<p>User1 belongs to two OneLake security roles. Role1 grants access to all columns of the Customers table. Role2 grants access to the same table but hides the Email column. No row-level rules exist.</p><p>Can User1 see Email when querying through Spark and through the SQL analytics endpoint in user's identity mode?</p>`,
    gist: "Gabungan kolom di dua jalur.",
    options: ["Yes through Spark, and no through the SQL analytics endpoint.", "Yes through both, because access from multiple roles is always combined.", "No through both, because the most restrictive role wins everywhere.", "No through Spark, and yes through the SQL analytics endpoint."], answer: 0,
    why: `<p>Kata kuncinya “two roles” dan dua jalur. Spark menggabungkan kolom (<b>yes through Spark</b>), sedangkan SQL analytics endpoint mengambil irisan sehingga Email tertutup. <b>Yes through both</b> mengabaikan pengecualian endpoint. <b>No through both</b> mengabaikan union di Spark. Kebalikannya juga salah.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/data-access-control-model">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Gabungan beberapa role OneLake security</b>.`,
  },
  {
    id: "fabric-12-34", kind: "choice", butir: ["1.15"], domain: 1,
    prompt: `<p>User1 is in Role1, which has a row-level rule on table T and exposes columns c1 and c2. User1 is also in Role2, which exposes columns c2 and c3 of T without a row rule. User1 queries T.</p><p>What is the result?</p>`,
    gist: "Campuran RLS dan CLS dari dua role.",
    options: ["The query returns columns c1, c2, and c3 for all rows.", "The query returns column c2 only for the filtered rows.", "The query fails because this combination of roles is not supported.", "The query returns all columns and rows because roles are additive."], answer: 2,
    why: `<p>Kata kuncinya “row-level rule” di satu role dan kolom berbeda di role lain. Gabungan ini <b>is not supported</b>, jadi kueri galat. Hasil <b>c1, c2, c3 for all rows</b> atau <b>all columns and rows</b> mengandaikan penggabungan biasa. <b>c2 only</b> mengandaikan irisan yang juga tidak terjadi. Taruh RLS dan CLS di satu role.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/data-access-control-model">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-12/21">Dua role, satu orang: ditambah atau dipotong?</a>.`,
  },
  {
    id: "fabric-12-35", kind: "choice", butir: ["1.15"], domain: 1,
    prompt: `<p>A passthrough shortcut in Lakehouse1 points to a table in Lakehouse2. User1 has full access in Lakehouse1. In Lakehouse2, a OneLake security role allows User1 to read only columns c1 and c2.</p><p>Which columns can User1 read through the shortcut?</p>`,
    gist: "Izin efektif lewat shortcut.",
    options: ["All columns, because access in the shortcut location applies to the target.", "Only c1 and c2, because the effective permission is limited by the target.", "No columns, because the two permissions conflict with each other.", "All columns, because passthrough shortcuts use the item owner identity."], answer: 1,
    why: `<p>Kata kuncinya “passthrough shortcut” dan “only columns c1 and c2”. Izin efektif irisan kedua sisi, jadi <b>Only c1 and c2</b>. Akses di lokasi shortcut tidak bisa melampaui tujuan. Perbedaan izin tidak membuat <b>conflict</b> yang menutup semua. Passthrough memakai identitas pembaca, bukan <b>item owner</b>.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcut-security">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Keamanan OneLake pada shortcut</b>.`,
  },
  {
    id: "fabric-12-36", kind: "choice", butir: ["1.15"], domain: 1,
    prompt: `<p>User1 has ReadAll on a lakehouse and is a member of DefaultReader. You run DENY SELECT for User1 on a table in the SQL analytics endpoint, which uses delegated identity mode. User1 reads the same table by using a Spark notebook.</p><p>What happens?</p>`,
    gist: "DENY di SQL, baca di Spark.",
    options: ["The notebook read fails because DENY applies to every Fabric engine.", "The notebook read succeeds because SQL permissions do not restrict Spark.", "The notebook read returns masked values for the denied table.", "The notebook read fails until the endpoint mode is changed."], answer: 1,
    why: `<p>Kata kuncinya “DENY in the SQL analytics endpoint” dan “Spark notebook”. Izin T-SQL tidak membatasi Spark, jadi <b>read succeeds</b>. <b>DENY applies to every engine</b> salah. <b>Masked values</b> hanya milik DDM. Mode endpoint tidak memengaruhi <b>notebook</b>.</p>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-granular-permissions">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Aturan mana berlaku di jalur mana</b>.`,
  },
];
