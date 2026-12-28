// Soal bab fabric-13, gaya ujian DP-700. Soalnya buatan sendiri, bukan soal ujian asli. Id dipakai untuk menyimpan progres di browser: jangan diubah.
export const drills = [
  {
    id: "fabric-13-01", kind: "choice", butir: ["1.12"], domain: 1,
    prompt: `<p>Your organization publishes a sensitivity label named Confidential to User1. User1 has a Power BI Pro license and the Viewer role in a workspace named WS1. WS1 contains a lakehouse named LH1.</p><p>User1 must apply the Confidential label to LH1. The solution must follow the principle of least privilege.</p><p>What should you do?</p>`,
    gist: "Viewer yang sudah berlisensi dan sudah diterbitkan labelnya tetap tidak bisa memasang label. Apa yang kurang?",
    options: ["Assign User1 the Contributor role for WS1.", "Assign User1 the Admin role for WS1.", "Publish the Confidential label to User1 again.", "Share LH1 with User1 and grant the ReadAll permission."], answer: 0,
    why: `<p>Petunjuknya “least privilege” dan “apply the label”. Syarat memasang label: lisensi Pro atau PPU, label sudah diterbitkan, dan izin Edit. Yang belum ada cuma izin Edit.</p><p><b>Jawabannya: beri peran Contributor.</b> Itu peran terendah yang memberi hak mengubah item.</p><ul><li><b>Admin</b>: juga bisa, tapi jauh melebihi kebutuhan.</li><li><b>Menerbitkan label lagi</b>: labelnya sudah diterbitkan.</li><li><b>ReadAll lewat share</b>: izin baca, bukan izin mengubah.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/apply-sensitivity-labels">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Memasang sensitivity label secara manual</b>.`,
  },
  {
    id: "fabric-13-02", kind: "yesno", butir: ["1.12"], domain: 1,
    prompt: `<p>Your organization uses sensitivity labels in Fabric.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Aturan pewarisan label: saat item dibuat, label manual, dan label dari sumber data.",
    statements: ["A new report that is created from a labeled semantic model inherits the label only if downstream inheritance is fully automated.", "A label that is inherited automatically never overwrites a label that a user applied manually.", "A lakehouse can inherit a sensitivity label from a labeled Azure SQL Database data source."], answer: [false,true,false],
    why: `<ul><li>Pernyataan tentang report baru: <b>No</b>. Pewarisan saat item dibuat terjadi apa pun pengaturan downstream inheritance.</li><li>Pernyataan tentang label manual: <b>Yes</b>. Label yang dipasang orang selalu dipertahankan.</li><li>Pernyataan tentang lakehouse: <b>No</b>. Pewarisan dari sumber data saat ini hanya untuk semantic model Power BI.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/service-security-sensitivity-label-downstream-inheritance">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/governance/service-security-sensitivity-label-inheritance-from-data-sources">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Label inheritance: saat dibuat, saat berubah, dan dari sumber data</b>.`,
  },
  {
    id: "fabric-13-03", kind: "choice", butir: ["1.12"], domain: 1,
    prompt: `<p>A semantic model named Sales has 95 downstream reports. Fully automated downstream inheritance is enabled. All reports have labels that were inherited automatically and are less restrictive than Confidential.</p><p>You apply the Confidential label to Sales.</p><p>Which reports receive the Confidential label through downstream inheritance?</p>`,
    gist: "95 report turunan, mode otomatis penuh. Berapa yang ikut berubah?",
    options: ["All 95 reports.", "Only the first 80 reports that were created.", "None of the reports.", "Only the reports that you have permission to edit."], answer: 2,
    why: `<p>Petunjuknya angka 95. Downstream inheritance dibatasi 80 item.</p><p><b>Jawabannya: tidak satu pun report.</b> Kalau item turunan lebih dari 80, pewarisan batal seluruhnya, hanya semantic model yang berubah.</p><ul><li><b>Semua 95 report</b>: melupakan batas 80.</li><li><b>80 report pertama</b>: batasnya bukan potongan, melainkan syarat semua atau tidak sama sekali.</li><li><b>Hanya yang bisa kamu edit</b>: pemeriksaan izin ada di mode persetujuan pengguna, dan batas 80 tetap berlaku.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/service-security-sensitivity-label-downstream-inheritance">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Downstream inheritance</b>.`,
  },
  {
    id: "fabric-13-04", kind: "choice", butir: ["1.12"], domain: 1,
    prompt: `<p>Your organization wants every new item that users create in Fabric to receive the General label automatically if the user does not choose a label. Users must not be forced to select a label.</p><p>What should you configure?</p>`,
    gist: "Label otomatis tanpa memaksa orang memilih.",
    options: ["A mandatory label policy in Microsoft Purview.", "A protection policy that is linked to the General label.", "Fully automated downstream inheritance.", "A default label policy in Microsoft Purview."], answer: 3,
    why: `<p>Petunjuknya “automatically if the user does not choose” dan “must not be forced”.</p><p><b>Jawabannya: default label policy.</b></p><ul><li><b>Mandatory label policy</b>: justru memaksa orang memilih.</li><li><b>Protection policy</b>: memblokir akses berdasarkan label, bukan memasang label.</li><li><b>Downstream inheritance</b>: hanya meneruskan label induk ke turunan, item baru tanpa induk tidak dapat apa-apa.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/sensitivity-label-default-label-policy">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Default label policy dan mandatory label policy</b>.`,
  },
  {
    id: "fabric-13-05", kind: "yesno", butir: ["1.12"], domain: 1,
    prompt: `<p>Your organization enables a mandatory label policy for Fabric and Power BI.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Siapa dan item apa yang tidak terkena aturan label wajib.",
    statements: ["A service principal that creates items by using APIs is subject to the policy.", "Dataflow Gen2 items are excluded from mandatory labeling.", "Microsoft Entra B2B guest users are subject to the policy."], answer: [false,true,false],
    why: `<ul><li>Pernyataan service principal: <b>No</b>. Service principal dan API tidak terkena.</li><li>Pernyataan Dataflow Gen2: <b>Yes</b>. Dataflow Gen1 dan Gen2, Scorecard, serta item streaming dikecualikan.</li><li>Pernyataan tamu B2B: <b>No</b>. Tamu tidak terkena aturan wajib.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/mandatory-label-policy">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/5">Bagaimana supaya tidak ada item yang lolos tanpa label?</a>.`,
  },
  {
    id: "fabric-13-06", kind: "multi", butir: ["1.12"], domain: 1,
    prompt: `<p>A warehouse has a protected sensitivity label that a user applied manually.</p><p>Which users can change or remove the label? Each correct answer presents a complete solution. Select two.</p>`,
    gist: "Siapa yang boleh mengganti protected label?",
    options: ["The user who applied the label.", "Any user who has the Contributor role in the workspace.", "A user who has the OWNER usage right for the label.", "Any user who has read access to the warehouse.", "A user who has only the EDIT usage right for the label."], answer: [0,2],
    why: `<p>Untuk label yang dipasang manual, yang boleh: pemasangnya, pemegang OWNER, pemegang EXPORT, atau pemegang EDIT sekaligus EDITRIGHTSDATA.</p><ul><li><b>Pemasang label</b>: boleh.</li><li><b>Pemegang OWNER</b>: boleh.</li><li><b>Contributor</b>: peran workspace tidak menambah hak pakai label.</li><li><b>Hak baca</b>: tidak cukup.</li><li><b>Hanya EDIT</b>: cukup hanya untuk label yang dipasang otomatis; untuk label manual perlu juga EDITRIGHTSDATA.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/protected-sensitivity-labels">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Protected label: siapa yang boleh mengganti atau membuang label</b>.`,
  },
  {
    id: "fabric-13-07", kind: "choice", butir: ["1.12"], domain: 1,
    prompt: `<p>Items in WS1 have the Confidential label. Several users with the Viewer role in WS1 are not members of the Data team.</p><p>You need to block all users outside the Data team from accessing the labeled items, even if they have workspace roles. The label issuer is an exception that you accept.</p><p>What should you use?</p>`,
    gist: "Hanya tim data yang boleh membuka item berlabel, walau yang lain punya peran workspace.",
    options: ["A protected label that limits who can change the label.", "A Purview protection policy for the Confidential label.", "A mandatory label policy for the Fabric users.", "A default label policy that applies Confidential."], answer: 1,
    why: `<p>Petunjuknya “block all users outside … even if they have workspace roles”.</p><p><b>Jawabannya: protection policy Purview.</b> Ia memblokir semua orang di luar daftar, kecuali pemasang label.</p><ul><li><b>Protected label</b>: di Fabric hanya menjaga siapa yang boleh mengganti label, tidak membatasi akses isi.</li><li><b>Mandatory label policy</b>: memaksa memilih label, tidak memblokir siapa pun.</li><li><b>Default label policy</b>: memberi label otomatis, tidak memblokir.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/protection-policies-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/7">Kalau label harus benar-benar mengunci pintu</a>.`,
  },
  {
    id: "fabric-13-08", kind: "choice", butir: ["1.12"], domain: 1,
    prompt: `<p>You plan to create protection policies in Microsoft Purview for Fabric.</p><p>Which statement about the policies is correct?</p>`,
    gist: "Fakta tentang batas protection policy.",
    options: ["A policy can include guest users from another organization.", "A policy grants new item permissions to the listed users.", "A policy takes effect immediately on all labeled items.", "A policy can include up to 100 users and groups."], answer: 3,
    why: `<p><b>Jawabannya: satu aturan bisa memuat sampai 100 pengguna dan grup</b> (dan paling banyak ada 50 aturan).</p><ul><li><b>Tamu</b>: pengguna tamu atau eksternal tidak didukung.</li><li><b>Memberi izin baru</b>: aturan hanya membiarkan yang terdaftar mempertahankan izin yang sudah ada.</li><li><b>Langsung berlaku</b>: bisa butuh sampai 24 jam.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/protection-policies-overview">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Protection policy dari Purview</b>.`,
  },
  {
    id: "fabric-13-09", kind: "multi", butir: ["1.12"], domain: 1,
    prompt: `<p>A report has a sensitivity label that applies encryption. Users export data from Fabric.</p><p>Which export options keep the label and its protection with the file? Each correct answer presents a complete solution. Select two.</p>`,
    gist: "Format mana yang membawa label saat diekspor?",
    options: ["Export to a .csv file.", "Export to PowerPoint.", "Export to a .txt file.", "Export to Excel."], answer: [1,3],
    why: `<p>Jalur yang didukung membawa label: Excel, PDF, PowerPoint, Analyze in Excel, PivotTable tersambung, dan unduh .pbix.</p><ul><li><b>Excel</b> dan <b>PowerPoint</b>: benar.</li><li><b>CSV</b> dan <b>TXT</b>: kendali akses dari label tidak didukung.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/information-protection">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Label dan enkripsi saat data diekspor</b>.`,
  },
  {
    id: "fabric-13-10", kind: "choice", butir: ["1.12"], domain: 1,
    prompt: `<p>Where are the sensitivity labels that you apply to Fabric items created and published?</p>`,
    gist: "Label dibuat di mana?",
    options: ["In the workspace settings of each Fabric workspace.", "In the Fabric admin portal, under tenant settings.", "In Microsoft Purview Information Protection.", "In the settings of each item that needs a label."], answer: 2,
    why: `<p><b>Jawabannya: Microsoft Purview Information Protection.</b></p><ul><li><b>Pengaturan workspace</b> dan <b>pengaturan item</b>: di item kamu hanya memilih label yang sudah ada.</li><li><b>Admin portal Fabric</b>: tenant setting di sana hanya menyalakan pemakaian label.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/information-protection">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Sensitivity label dan Microsoft Purview</b>.`,
  },
  {
    id: "fabric-13-11", kind: "match", butir: ["1.13"], domain: 1,
    prompt: `<p>You need to identify the requirement to apply each endorsement badge.</p><p>Which requirement should you identify for each badge? Each choice may be used once, more than once, or not at all.</p>`,
    gist: "Syarat memasang Promoted, Certified, dan Master data.",
    rows: ["Promoted", "Certified", "Master data"], choices: ["Write permission on the item", "Write permission and authorization by the Fabric administrator", "The Admin role in the workspace", "A Power BI Pro license and a sensitivity label"], answer: [0,1,1],
    why: `<ul><li><b>Promoted</b>: cukup izin tulis.</li><li><b>Certified</b> dan <b>Master data</b>: izin tulis dan penunjukan dari Fabric administrator.</li><li><b>Admin workspace</b> dan <b>lisensi Pro plus label</b>: bukan syarat lencana mana pun.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/endorsement-overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/endorsement-promote-certify">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Endorsement: Promoted, Certified, Master data</b>.`,
  },
  {
    id: "fabric-13-12", kind: "choice", butir: ["1.13"], domain: 1,
    prompt: `<p>A lakehouse stores the official list of product codes. User1 has write permission on the lakehouse but sees that the Master data option is unavailable.</p><p>You need to enable User1 to apply the Master data badge.</p><p>What should you do?</p>`,
    gist: "Punya izin tulis, tombol Master data abu-abu. Apa yang kurang?",
    options: ["Ask a Fabric administrator to authorize User1 for master data endorsement.", "Assign User1 the Admin role in the workspace that contains the lakehouse.", "Apply the Promoted badge to the lakehouse, and then apply Master data.", "Apply a Confidential sensitivity label to the lakehouse first."], answer: 0,
    why: `<p>Petunjuknya: izin tulis sudah ada, tapi tombolnya tidak aktif. Berarti penunjukan belum ada.</p><p><b>Jawabannya: minta Fabric administrator menunjuk User1.</b></p><ul><li><b>Admin workspace</b>: peran tidak membuat seseorang berwenang.</li><li><b>Promoted dulu</b>: Promoted lencana terpisah, bukan anak tangga.</li><li><b>Label Confidential</b>: soal kerahasiaan, tidak terkait lencana.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/endorsement-promote-certify">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/9">Lima tabel bernama penjualan, mana yang benar?</a>.`,
  },
  {
    id: "fabric-13-13", kind: "choice", butir: ["1.13"], domain: 1,
    prompt: `<p>You are a Fabric administrator. You need to authorize a group of reviewers to certify items. Reviewers must be able to differ for each domain.</p><p>What should you do?</p>`,
    gist: "Peninjau sertifikasi berbeda tiap domain.",
    options: ["Add each reviewer by email address to the certification setting of the tenant.", "Delegate certification settings so that domain admins can override them per domain.", "Assign each reviewer the Admin role in every workspace of the domain.", "Create one protection policy per domain that lists the reviewers."], answer: 1,
    why: `<p>Petunjuknya “differ for each domain”.</p><p><b>Jawabannya: delegasikan pengaturan sertifikasi ke domain.</b> Domain admin lalu menimpa pengaturan tenant, termasuk peninjaunya.</p><ul><li><b>Alamat email satu per satu</b>: daftar peninjau hanya menerima security group.</li><li><b>Admin workspace</b>: tidak memberi wewenang sertifikasi.</li><li><b>Protection policy</b>: mengatur akses berdasarkan label, bukan sertifikasi.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/endorsement-certification-enable">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/governance/domains">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Memasang, meminta, dan menyalakan sertifikasi</b>.`,
  },
  {
    id: "fabric-13-14", kind: "order", butir: ["1.13"], domain: 1,
    prompt: `<p>You are authorized to certify items. You need to certify a warehouse.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Urutan memasang lencana Certified.",
    options: ["Open the settings of the warehouse.", "Open the Endorsement section and select Certified.", "Select Apply.", "Apply a sensitivity label to the warehouse.", "Create a protection policy for the warehouse."], answer: [0,1,2],
    why: `<p>Buka pengaturan warehouse, buka bagian Endorsement dan pilih Certified, lalu Apply.</p><ul><li><b>Sensitivity label</b> dan <b>protection policy</b>: tidak dibutuhkan untuk memberi lencana.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/fundamentals/endorsement-promote-certify">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/10">Tombol Certified abu-abu, lalu harus ke mana?</a>.`,
  },
  {
    id: "fabric-13-15", kind: "choice", butir: ["1.13"], domain: 1,
    prompt: `<p>Analysts must find certified data items across the organization without browsing each workspace.</p><p>What should you instruct them to use?</p>`,
    gist: "Mencari item berlencana di seluruh organisasi.",
    options: ["The Secure tab of the OneLake catalog.", "The Govern tab of the OneLake catalog.", "The Explore tab of the OneLake catalog, with the Endorsed items filter.", "Monitor hub, filtered by the item type."], answer: 2,
    why: `<p><b>Jawabannya: tab Explore dengan filter Endorsed items.</b> Item Certified tampil paling dulu.</p><ul><li><b>Secure</b>: untuk peran dan akses.</li><li><b>Govern</b>: untuk kesehatan tata kelola data yang kamu pegang.</li><li><b>Monitor hub</b>: untuk status proses.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/onelake-catalog-explore">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>OneLake catalog: Explore, Govern, Secure</b>.`,
  },
  {
    id: "fabric-13-16", kind: "choice", butir: ["1.14"], domain: 1,
    prompt: `<p>A compliance officer named User1 must search Fabric activities, such as who shared items, in Microsoft Purview. User1 cannot open the audit search.</p><p>You need to follow the principle of least privilege.</p><p>What should you assign to User1?</p>`,
    gist: "Petugas kepatuhan tidak bisa membuka pencarian audit.",
    options: ["The Admin role in every Fabric workspace.", "The Fabric administrator role in Microsoft Entra ID.", "The Audit queries permission on each warehouse.", "The View-Only Audit Logs role."], answer: 3,
    why: `<p><b>Jawabannya: View-Only Audit Logs.</b> Cukup untuk mencari, tanpa hak mengatur audit. Halaman Fabric juga menyebut peran Audit Logs; keduanya peran audit.</p><ul><li><b>Admin workspace</b>: tidak membuka halaman Audit.</li><li><b>Fabric administrator</b>: jauh lebih besar dan bukan peran untuk audit log.</li><li><b>Audit queries</b>: untuk SQL audit logs di warehouse.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/purview/audit-search">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/admin/track-user-activities">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Audit log Fabric di Microsoft Purview Audit</b>.`,
  },
  {
    id: "fabric-13-17", kind: "choice", butir: ["1.14"], domain: 1,
    prompt: `<p>Item recovery is enabled in your tenant. A user deleted a lakehouse two hours ago, and the lakehouse is still in the recycle bin. You search the audit log for DeleteArtifact and find no record of the deletion.</p><p>Which operation should you search for to identify who deleted the lakehouse?</p>`,
    gist: "Item masih di recycle bin. Nama operasi apa yang mencatat penghapusannya?",
    options: ["ArtifactSoftDeleted", "ArtifactRecovered", "UpdateArtifact", "UpdateWorkspaceAccess"], answer: 0,
    why: `<p>Petunjuknya “item recovery is enabled” dan “still in the recycle bin”.</p><p><b>Jawabannya: ArtifactSoftDeleted.</b> DeleteArtifact baru dicatat saat item dibuang permanen.</p><ul><li><b>ArtifactRecovered</b>: saat item dipulihkan.</li><li><b>UpdateArtifact</b>: perubahan item.</li><li><b>UpdateWorkspaceAccess</b>: perubahan akses workspace.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/operation-list">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/admin/item-recovery">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Melacak item yang dihapus dan mencari lewat PowerShell</b>.`,
  },
  {
    id: "fabric-13-18", kind: "match", butir: ["1.14"], domain: 1,
    prompt: `<p>You search the audit log for Fabric activities.</p><p>Which operation name should you use for each activity? Each choice may be used once, more than once, or not at all.</p><pre class="file"><code>Activity 1: an item was shared
Activity 2: access to a workspace was changed
Activity 3: a data access role in OneLake security was created</code></pre>`,
    gist: "Cocokkan aktivitas dengan nama operasi audit.",
    rows: ["Activity 1", "Activity 2", "Activity 3"], choices: ["ShareArtifact", "UpdateWorkspaceAccess", "CreateOrUpdateDataAccessRoles", "CreateArtifact"], answer: [0,1,2],
    why: `<ul><li><b>ShareArtifact</b>: item dibagikan.</li><li><b>UpdateWorkspaceAccess</b>: akses workspace diubah.</li><li><b>CreateOrUpdateDataAccessRoles</b>: peran OneLake security dibuat atau diubah.</li><li><b>CreateArtifact</b>: item baru dibuat, tidak cocok dengan aktivitas mana pun di atas.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/admin/operation-list">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Nama operasi audit log dan bedanya dengan Monitor hub</b>.`,
  },
  {
    id: "fabric-13-19", kind: "match", butir: ["1.14"], domain: 1,
    prompt: `<p>You need to retrieve audit records for items that users deleted in November 2026 while item recovery was enabled. Records are in UTC.</p><p>Complete the Exchange Online PowerShell command. Each choice may be used once, more than once, or not at all.</p><pre class="file"><code>[1] -StartDate 11/1/2026 -EndDate 12/1/2026 -[2] ArtifactSoftDeleted -ResultSize 5000</code></pre>`,
    gist: "Lengkapi perintah PowerShell untuk mencari penghapusan item.",
    rows: ["[1]", "[2]"], choices: ["Search-UnifiedAuditLog", "Operations", "UserIds", "Get-AdminAuditLogConfig"], answer: [0,1],
    why: `<ul><li><b>Search-UnifiedAuditLog</b>: cmdlet untuk mencari audit log.</li><li><b>Operations</b>: menyaring menurut nama operasi.</li><li><b>UserIds</b>: menyaring menurut akun, bukan nama operasi.</li><li><b>Get-AdminAuditLogConfig</b>: melihat pengaturan audit, bukan mencari catatan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/powershell/module/exchange/search-unifiedauditlog">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/14">Lakehouse hilang: DeleteArtifact-nya kok tidak ada?</a>.`,
  },
  {
    id: "fabric-13-20", kind: "yesno", butir: ["1.14"], domain: 1,
    prompt: `<p>You manage monitoring for Fabric.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Bedanya audit log, Monitor hub, dan OneLake diagnostics.",
    statements: ["Monitor hub is the place to search for who deleted an item last month.", "OneLake diagnostics can record data access events to a lakehouse.", "By default, the Microsoft Purview audit search covers the past seven days in UTC."], answer: [false,true,true],
    why: `<ul><li>Pernyataan Monitor hub: <b>No</b>. Monitor hub menampilkan proses yang berjalan; siapa melakukan apa ada di audit log.</li><li>Pernyataan OneLake diagnostics: <b>Yes</b>. Catatannya ditulis sebagai file JSON ke lakehouse pilihan.</li><li>Pernyataan rentang bawaan: <b>Yes</b>. Bawaannya tujuh hari terakhir, UTC.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/onelake/onelake-diagnostics-overview">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/admin/track-user-activities">halaman 2</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/13">Kata kunci apa yang harus kamu ketik?</a>.`,
  },
  {
    id: "fabric-13-21", kind: "choice", butir: ["1.14"], domain: 1,
    prompt: `<p>You have a warehouse named Warehouse1 whose settings were never changed. The security team needs to capture GRANT, REVOKE, and DENY statements from now on.</p><p>What should you do first?</p>`,
    gist: "Audit warehouse belum pernah dinyalakan. Langkah pertama?",
    options: ["Query the audit files by using sys.fn_get_audit_file_v2.", "Turn on Save events to SQL audit logs in the settings of Warehouse1.", "Search the Purview audit log for the CreateArtifact operation.", "Turn on OneLake diagnostics for the workspace of Warehouse1."], answer: 1,
    why: `<p><b>Jawabannya: nyalakan Save events to SQL audit logs.</b> Bawaannya mati.</p><ul><li><b>sys.fn_get_audit_file_v2</b>: untuk membaca, padahal belum ada yang dicatat.</li><li><b>CreateArtifact di Purview</b>: pembuatan item, bukan perintah T-SQL.</li><li><b>OneLake diagnostics</b>: akses data ke OneLake, bukan perubahan izin.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-audit-logs">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/configure-sql-audit-logs">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>SQL audit logs: menyalakan dan memilih kejadian</b>.`,
  },
  {
    id: "fabric-13-22", kind: "choice", butir: ["1.14"], domain: 1,
    prompt: `<p>User1 must query the SQL audit logs of Warehouse1 by using T-SQL. User1 must not be able to change the audit configuration.</p><p>Which statement should you run?</p>`,
    gist: "Baca audit lewat T-SQL tanpa bisa mengubah pengaturan.",
    options: [`<code>GRANT VIEW DATABASE SECURITY AUDIT TO [User1];</code>`, `<code>ALTER ROLE db_owner ADD MEMBER [User1];</code>`, `<code>GRANT SELECT ON SCHEMA::dbo TO [User1];</code>`, `<code>GRANT VIEW DEFINITION TO [User1];</code>`], answer: 0,
    why: `<p><b>Jawabannya: GRANT VIEW DATABASE SECURITY AUDIT.</b> Hak ini hanya untuk mengkueri log.</p><ul><li><b>db_owner</b>: memberi kuasa penuh atas database, jauh berlebihan.</li><li><b>SELECT pada schema dbo</b>: membaca tabel, bukan audit.</li><li><b>VIEW DEFINITION</b>: melihat definisi objek, bukan catatan audit.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-audit-logs">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/16">Siapa yang boleh mengintip catatan warehouse?</a>.`,
  },
  {
    id: "fabric-13-23", kind: "yesno", butir: ["1.14"], domain: 1,
    prompt: `<p>You use SQL audit logs in Fabric.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Fakta tentang akses dan batas SQL audit logs.",
    statements: ["A workspace Contributor can browse the Audit folder of a warehouse.", "INSERT and UPDATE operations are captured when you audit a SQL analytics endpoint.", "If you delete a warehouse, its audit log files are deleted with it."], answer: [true,false,true],
    why: `<ul><li>Pernyataan Contributor: <b>Yes</b>. Admin, Member, Contributor, dan Viewer dengan ReadAll bisa membuka folder Audit.</li><li>Pernyataan DML di endpoint: <b>No</b>. Perubahan data tabel lakehouse tidak lewat endpoint.</li><li>Pernyataan hapus warehouse: <b>Yes</b>. Salin file .XEL dulu kalau harus disimpan.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/data-warehouse/sql-audit-logs">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>SQL audit logs: izin, folder Audit, dan sys.fn_get_audit_file_v2</b>.`,
  },
  {
    id: "fabric-13-24", kind: "choice", butir: ["1.2"], domain: 1,
    prompt: `<p>Your tenant has a domain named Sales. Only specific users are allowed to assign workspaces to Sales, and User1 is not one of them. User1 has the Admin role in a workspace named WS1. User1 must assign WS1 to Sales from the workspace settings. User1 must NOT be able to change the description of Sales.</p><p>What should you do?</p>`,
    gist: "Admin workspace perlu memasukkan workspace ke domain tanpa bisa mengubah domain.",
    options: ["Make User1 a domain contributor for Sales.", "Make User1 a domain admin for Sales.", "Assign User1 the Fabric administrator role.", "Create a subdomain of Sales for WS1."], answer: 0,
    why: `<p><b>Jawabannya: domain contributor.</b> Ia memasukkan workspace yang ia Admin-i lewat pengaturan workspace, tanpa mengubah domain.</p><ul><li><b>Domain admin</b>: bisa mengubah deskripsi, melanggar syarat.</li><li><b>Fabric administrator</b>: bisa melakukan semuanya.</li><li><b>Subdomain</b>: tidak memberi hak apa pun pada User1.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/domains">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Domain, subdomain, dan peran domain</b>.`,
  },
  {
    id: "fabric-13-25", kind: "yesno", butir: ["1.2"], domain: 1,
    prompt: `<p>User1 is a domain admin of a domain named Sales.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Apa yang bisa dilakukan domain admin, dan apakah domain mengubah akses.",
    statements: ["Assigning a workspace to Sales changes who can open the items in the workspace.", "User1 can create a subdomain in Sales.", "User1 can delete the Sales domain."], answer: [false,true,false],
    why: `<ul><li>Pernyataan akses: <b>No</b>. Domain tidak mengubah akses.</li><li>Pernyataan subdomain: <b>Yes</b>. Domain admin boleh membuatnya.</li><li>Pernyataan hapus: <b>No</b>. Hanya Fabric administrator.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/domains">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/17">Enam puluh workspace, mana yang punya tim penjualan?</a>.`,
  },
  {
    id: "fabric-13-26", kind: "choice", butir: ["1.2"], domain: 1,
    prompt: `<p>You are a Fabric administrator. A workspace is assigned to the Finance domain. You try to assign it to the Sales domain, but the action is blocked.</p><p>What is the most likely cause?</p>`,
    gist: "Workspace sudah punya domain dan tidak bisa dipindah.",
    options: ["A workspace can belong only to a domain that contains its capacity.", "You must remove all items from the workspace before moving it.", "The tenant setting that lets admins override assignments is off.", "A domain contributor must approve each change of domain."], answer: 2,
    why: `<p><b>Jawabannya: tenant setting Allow tenant and domain admins to override workspace assignments (preview) mati.</b></p><ul><li><b>Capacity</b>: domain tidak terikat capacity; capacity hanya salah satu cara memilih workspace.</li><li><b>Menghapus item</b>: tidak diperlukan.</li><li><b>Persetujuan contributor</b>: tidak ada alur seperti itu.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/domains">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/admin/service-admin-portal-domain-management-settings">halaman 2</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Menghubungkan workspace ke domain</b>.`,
  },
  {
    id: "fabric-13-27", kind: "choice", butir: ["1.2"], domain: 1,
    prompt: `<p>You configure the Sales domain as the default domain for a security group named AppTeam. A member of AppTeam has the Admin role in WS1, which has no domain, and in WS2, which belongs to Finance. The member later creates WS3.</p><p>Which workspaces are assigned to Sales?</p>`,
    gist: "Workspace mana yang masuk default domain?",
    options: ["WS1, WS2, and WS3.", "WS1 and WS3 only.", "WS3 only.", "WS1 only."], answer: 1,
    why: `<p><b>Jawabannya: WS1 dan WS3.</b> WS1 belum punya domain, WS3 baru dibuat. WS2 sudah di Finance, penugasan lama tidak ditimpa.</p><ul><li><b>Ketiganya</b>: keliru karena WS2 dipertahankan.</li><li><b>Hanya WS3</b>: workspace lama tanpa domain juga dimasukkan.</li><li><b>Hanya WS1</b>: workspace baru juga otomatis masuk.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/domains">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Default domain</b>.`,
  },
  {
    id: "fabric-13-28", kind: "multi", butir: ["1.2"], domain: 1,
    prompt: `<p>You open the settings of a subdomain.</p><p>Which two settings are available for the subdomain? Each correct answer presents part of the solution. Select two.</p>`,
    gist: "Tab apa yang dimiliki subdomain?",
    options: ["Admins", "Delegated settings", "Contributors", "Default domain", "Image"], answer: [2,3],
    why: `<p>Subdomain hanya punya General, Contributors, dan Default domain.</p><ul><li><b>Contributors</b> dan <b>Default domain</b>: ada.</li><li><b>Admins</b>: subdomain dikelola domain admin induk.</li><li><b>Delegated settings</b> dan <b>Image</b>: hanya di domain.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/domains">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Domain settings, contributor, dan delegated settings</b>.`,
  },
  {
    id: "fabric-13-29", kind: "yesno", butir: ["1.2"], domain: 1,
    prompt: `<p>A domain has a default sensitivity label named Highly Confidential. The feature is enabled.</p><p>For each of the following statements, select Yes if the statement is true. Otherwise, select No.</p>`,
    gist: "Kapan label bawaan domain menimpa label lain.",
    statements: ["An unlabeled lakehouse that is updated and saved in a workspace of the domain receives the label.", "An item with a manually applied lower-priority label receives the label when it is saved.", "An item with an automatically applied lower-priority label can have it replaced by the domain label."], answer: [true,false,true],
    why: `<ul><li>Lakehouse tanpa label: <b>Yes</b>. (Report dan semantic model belum didukung label domain.)</li><li>Label manual: <b>No</b>. Manual tidak pernah ditimpa.</li><li>Label otomatis berprioritas lebih rendah: <b>Yes</b>.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/domain-default-sensitivity-label">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/20">Siapa saja yang boleh menaruh workspace ke domain Keuangan?</a>.`,
  },
  {
    id: "fabric-13-30", kind: "order", butir: ["1.2"], domain: 1,
    prompt: `<p>A shortcut in WS1 must use trusted access to a firewall-enabled Azure Data Lake Storage Gen2 account without a user account. WS1 is on an F capacity.</p><p>Which three actions should you perform in sequence?</p>`,
    gist: "Urutan membuat workspace identity dan memakainya.",
    options: ["In the workspace settings of WS1, create a workspace identity.", "Grant the workspace identity access to the storage account.", "Create the shortcut that connects to the storage account by using the identity.", "Make the identity a domain contributor.", "Apply a protected sensitivity label to the storage account."], answer: [0,1,2],
    why: `<p>Buat identitas, beri ia akses di storage, baru buat shortcut yang memakainya. Identitas tidak otomatis punya hak apa pun, jadi akses di storage harus diberikan.</p><ul><li><b>Domain contributor</b>: soal pengelompokan workspace.</li><li><b>Protected label</b>: tidak memberi akses ke storage.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/security/workspace-identity">dokumentasi Microsoft</a>.</p>`,
    hint: `Jawabannya ada di halaman ini. Cari bagian tentang <b>Workspace identity</b>.`,
  },
  {
    id: "fabric-13-31", kind: "choice", butir: ["1.2"], domain: 1,
    prompt: `<p>A domain admin wants only specific users to be able to assign workspaces to the Finance domain, including its subdomains.</p><p>What should the domain admin do?</p>`,
    gist: "Batasi siapa yang boleh memasukkan workspace ke domain dan subdomainnya.",
    options: ["Add the users on the Admins tab of each workspace in the domain.", "Add the users on the Default domain tab of the Finance domain.", "Give the users the Viewer role in every workspace of the domain.", "Set the users on the Contributors tab and apply the change to subdomains."], answer: 3,
    why: `<p><b>Jawabannya: atur di tab Contributors dan centang penerapan ke subdomain.</b></p><ul><li><b>Admins tab di workspace</b>: tidak ada pengaturan seperti itu untuk domain.</li><li><b>Default domain</b>: menentukan penugasan otomatis, bukan membatasi siapa yang boleh.</li><li><b>Viewer</b>: tidak memberi hak memasukkan workspace.</li></ul>
<p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/governance/domains">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi halaman <a href="#fabric-13/20">Siapa saja yang boleh menaruh workspace ke domain Keuangan?</a>.`,
  },
  {
    id: "fabric-13-71", kind: "multi", butir: ["2.6"], domain: 1,
    prompt: `<p>A supplier stores files in an Azure Data Lake Storage Gen2 account. The storage firewall blocks public network access.</p><p>You need to create a OneLake shortcut to the account from a workspace named WS1. Other workspaces must not gain network access to the account.</p><p>Which three actions should you perform? Each correct answer presents part of the solution.</p>`,
    gist: "Shortcut ke storage berfirewall, hanya untuk satu workspace. Tiga persiapan mana yang dibutuhkan?",
    options: ["Create a workspace identity for WS1.","Allow access from all networks in the storage firewall.","Add a resource instance rule for WS1 to the storage account.","Assign the Storage Blob Data Reader role to the account that the shortcut uses.","Move WS1 to a Fabric trial capacity."],
    answer: [0,2,3],
    why: `<p>Ini trusted workspace access. Workspace butuh identitas, storage butuh aturan yang menyebut workspace itu, dan akun yang dipakai shortcut butuh peran baca di storage.</p><ul><li><b>Allow access from all networks</b>: membuka storage untuk semua, termasuk workspace lain.</li><li><b>Trial capacity</b>: tidak didukung. Harus capacity F yang dibeli.</li></ul><p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/security/security-trusted-workspace-access">dokumentasi Microsoft</a>.</p>`,
    hint: "Jawabannya ada di halaman ini. Hitung pintunya: satu untuk jaringan, satu untuk akun.",
  },
  {
    id: "fabric-13-72", kind: "match", domain: 1,
    prompt: `<p>You are planning network security for a Fabric tenant.</p><p>Match each requirement to the feature that meets it.</p>`,
    gist: "Cocokkan kebutuhan jaringan dengan fiturnya. Tentukan dulu arahnya: masuk ke Fabric atau keluar dari Fabric.",
    rows: ["Users can open Fabric only over a private IP address from the company virtual network.","Notebooks in a workspace can connect only to approved destinations.","A shortcut reads from a storage account that is protected by a firewall.","Sign-in is allowed only from managed devices."],
    choices: ["Microsoft Entra Conditional Access","Outbound access protection","Private link","Trusted workspace access"],
    answer: [2,1,3,0],
    why: `<p>Baris pertama dan keempat soal arah masuk: private link memakai alamat IP privat dari jaringan virtual, sedangkan Conditional Access memeriksa keadaan saat orang masuk, misalnya perangkatnya. Baris kedua dan ketiga soal arah keluar: outbound access protection membatasi semua sambungan keluar, dan trusted workspace access membuka jalan ke satu storage berfirewall.</p><p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/security/protect-inbound-traffic">halaman 1</a>, <a href="https://learn.microsoft.com/en-us/fabric/security/workspace-outbound-access-protection-overview">halaman 2</a>, <a href="https://learn.microsoft.com/en-us/fabric/security/security-trusted-workspace-access">halaman 3</a>.</p>`,
    hint: "Jawabannya ada di tabel arah masuk dan keluar di halaman ini.",
  },
  {
    id: "fabric-13-73", kind: "choice", domain: 1,
    prompt: `<p>Outbound access protection is enabled for a workspace named WS1. A notebook in WS1 must read from an Azure SQL database.</p><p>You need to allow the connection while all other outbound connections remain blocked.</p><p>What should you create?</p>`,
    gist: "Sambungan keluar sudah diblokir semua. Notebook perlu satu tujuan. Pengecualian apa yang berlaku untuk notebook?",
    options: ["A data connection rule for Azure SQL Database","A managed private endpoint to the database","A workspace-level private link","An on-premises data gateway"],
    answer: 1,
    why: `<p>Notebook termasuk beban kerja Data Engineering, dan pengecualiannya selalu lewat managed private endpoint.</p><ul><li><b>Data connection rule</b>: untuk Data Factory, mirrored database, mirrored catalog, dan Snowflake database. Tidak didukung untuk Data Engineering.</li><li><b>Private link</b>: mengatur arah masuk ke workspace.</li><li><b>On-premises data gateway</b>: untuk mencapai server di kantor.</li></ul><p class="sumber">Sumber resmi: <a href="https://learn.microsoft.com/en-us/fabric/security/workspace-outbound-access-protection-data-engineering">dokumentasi Microsoft</a>.</p>`,
    hint: `Baca lagi tabel bentuk pengecualian di halaman <b>Apa yang mencegah notebook mengirim data ke luar?</b>.`,
  },
];
