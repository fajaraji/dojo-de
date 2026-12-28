# Sumber tools-03 (tambahan 2026-12-28)

Docker tidak dijalankan. Semua contoh baru adalah contoh baca.

- Multi-stage: beberapa FROM, AS nama, COPY --from, --target; image jadi dari tahap terakhir → https://docs.docker.com/build/building/multi-stage/
- ENTRYPOINT/CMD: tabel gabungan, shell form mengabaikan CMD dan argumen docker run, --entrypoint, exec form tanpa shell → https://docs.docker.com/reference/dockerfile/
- HEALTHCHECK: kode 0/1, bawaan interval 30s, timeout 30s, retries 3, start-period 0; status starting/healthy/unhealthy → https://docs.docker.com/reference/dockerfile/
- Status kesehatan tampil di docker ps → https://github.com/docker/docs/blob/main/_vendor/github.com/docker/cli/docs/reference/run.md
- depends_on condition service_started/service_healthy/service_completed_successfully, contoh pg_isready, dolar ganda → https://docs.docker.com/compose/how-tos/startup-order/
- Kebijakan restart no/on-failure/always/unless-stopped → https://docs.docker.com/engine/containers/start-containers-automatically/
- Pengguna bawaan container root; --user → https://github.com/docker/docs/blob/main/_vendor/github.com/docker/cli/docs/reference/run.md
- USER, contoh groupadd/useradd --no-log-init, apt-get update && install, --no-cache, --pull → https://docs.docker.com/build/building/best-practices/
- Lapisan yang berubah membatalkan cache semua lapisan sesudahnya → https://docs.docker.com/build/cache/
- Bind mount: -v membuat folder yang belum ada, --mount error "bind source path does not exist", ro, menutupi isi folder → https://docs.docker.com/engine/storage/bind-mounts/
- prune: apa yang terhapus per perintah, volume prune -a, system prune --volumes hanya volume anonim, --filter until, buildx prune → https://docs.docker.com/engine/manage-resources/pruning/
- Contoh Dockerfile Python bertahap (venv disalin) disusun sendiri dari pola di atas, belum dijalankan.
