# Sumber klaim tools-02 (ditambahkan 2026-12-28)

Keluaran contoh baru dicetak sungguhan oleh Git 2.56.0.windows.4 di repo percobaan sementara (user contoh "Sari"/"Rani", konfigurasi global terpisah lewat GIT_CONFIG_GLOBAL).

- git reset --soft / --mixed (bawaan) / --hard → https://git-scm.com/docs/git-reset
- git stash: -u menyertakan berkas belum dicatat; pop membuang entri kecuali konflik; apply mempertahankannya → https://git-scm.com/docs/git-stash
- Tag beranotasi vs lightweight → https://git-scm.com/docs/git-tag ; git push biasa tidak mengirim tag → https://git-scm.com/book/en/v2/Git-Basics-Tagging
- cherry-pick membuat commit baru dan butuh working tree bersih → https://git-scm.com/docs/git-cherry-pick
- reflog lokal; kedaluwarsa 90 hari, 30 hari untuk yang tidak terjangkau → https://git-scm.com/docs/git-reflog
- Trunk-based: branch berumur pendek, feature flag → https://trunkbaseddevelopment.com/
- Gitflow (Driessen, 2010), jenis branch, dan catatan 2020 → https://nvie.com/posts/a-successful-git-branching-model/
- Terbukti dengan dijalankan: stash@{0} tanpa kutip gagal di PowerShell (unknown switch `e'); pemasang Git for Windows di laptop perekaman mengisi pull.rebase=false di konfigurasi system.
