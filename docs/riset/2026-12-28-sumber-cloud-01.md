# Sumber tambahan bab cloud-01 (dibaca 2026-12-28)

- Availability zone: pusat data terpisah dalam region; umumnya dalam 100 km; zonal dan zone-redundant; transfer antarzona tidak ditagih → https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview
- LRS, ZRS, GRS, GZRS, RA-: letak salinan, sinkron/asinkron, perubahan dan penghapusan ikut ke semua salinan → https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy
- Spot VM: pemberitahuan 30 detik, tanpa SLA, kebijakan deallocate (bawaan) atau delete → https://learn.microsoft.com/en-us/azure/virtual-machines/spot-vms
- Ganti ukuran VM membuat restart, kadang harus deallocate → https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/resize-vm
- Scale set menambah/mengurangi VM menurut beban atau jadwal → https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/overview
- Public, private, hybrid, multicloud, Azure Arc → https://learn.microsoft.com/en-us/training/modules/describe-cloud-compute/5-define-cloud-models
- Tag: maksimal 50 (sebagian 15), tidak diwarisi, teks biasa, nilai peka huruf besar → https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources
- Tag inheritance menempelkan tag induk ke catatan pemakaian → https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance
- Peringatan actual dan forecasted, sampai lima ambang, evaluasi 24 jam → https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets
