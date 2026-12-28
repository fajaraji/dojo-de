# Sumber klaim tools-01 (ditambahkan 2026-12-28)

Keluaran contoh baru dicetak sungguhan oleh Windows PowerShell 5.1.26100 dan curl.exe bawaan Windows 11.

- Invoke-WebRequest di Windows PowerShell 5.1 bertanya dulu tanpa -UseBasicParsing sejak pembaruan 9 Desember 2025 (CVE-2025-54100) → https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/invoke-webrequest?view=powershell-5.1
- -OutFile menyimpan isi balasan ke berkas; balasan 404/500 menjadi error yang menghentikan → https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/invoke-webrequest?view=powershell-5.1
- Get-Help -Examples, -Full, -Online; contoh dan teks lengkap butuh berkas bantuan (Update-Help) → https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-help?view=powershell-5.1
- Execution policy: bawaan Restricted di Windows klien; RemoteSigned meminta tanda tangan untuk skrip dari internet; Scope CurrentUser; Undefined menghapus pengaturan → https://github.com/microsoftdocs/powershell-docs/blob/main/reference/7.7/Microsoft.PowerShell.Core/About/about_Execution_Policies.md
- curl: -f gagal dengan kode 22 pada HTTP >= 400; -sS, -o, -I, -L, -w → https://curl.se/docs/manpage.html
- Terbukti dengan dijalankan: alias curl -> Invoke-WebRequest; ls -la gagal di 5.1; Import-Csv membaca nilai sebagai string; tanpa -f curl keluar 0 pada 404.
