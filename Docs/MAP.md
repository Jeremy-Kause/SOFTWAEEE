# Peta kode

Dibuat oleh `npm run map`, jangan diedit dengan tangan. Cari di sini sebelum menambah komponen, hook, atau fungsi ([RULE.md](../RULE.md) bagian 4).

- **Isi:** nama yang diekspor file itu.
- **Kegunaan:** baris pertama komentar di tingkat atas file.

## apps/web/app

| File | Isi | Kegunaan |
|---|---|---|
| `api/attractions/route.ts` | `GET` | Cari tempat wisata yang buka pada satu tanggal (Docs/API.md, endpoint 6). |
| `api/auth/[...all]/route.ts` | `GET`, `POST` | Handler login dan sesi Better Auth untuk akun demo (/api/auth/*). |
| `api/chat/route.ts` | `maxDuration`, `POST` | Kirim pesan ke agen dan jawab dengan stream AI SDK (Docs/API.md, endpoint 17). |
| `api/chats/[chatId]/route.ts` | `GET` | Muat riwayat percakapan milik pengguna (Docs/API.md, endpoint 18). |
| `api/cities/route.ts` | `GET` | Daftar kota yang tersedia pada katalog (Docs/API.md, endpoint 3). |
| `api/demo/disrupt/route.ts` | `POST` | Simulasikan gangguan pada transportasi rencana ACTIVE (Docs/API.md, endpoint 19). |
| `api/demo/reset/route.ts` | `POST` | Ulangi akun demo ini ke kondisi awal tanpa mengubah akun lain (Docs/API.md, endpoint 20). |
| `api/health/route.ts` | `GET` | Cek kesehatan aplikasi dan koneksi database (Docs/API.md, endpoint 1). |
| `api/hotels/route.ts` | `GET` | Cari kamar hotel yang tersedia di seluruh malam menginap (Docs/API.md, endpoint 5). |
| `api/me/route.ts` | `GET` | Ambil nama dan saldo akun demo yang sedang login (Docs/API.md, endpoint 2). |
| `api/plans/[planId]/pay/route.ts` | `POST` | Setujui dan bayar satu rencana draf dengan PIN (Docs/API.md, endpoint 12). |
| `api/plans/[planId]/refund/route.ts` | `POST` | Batalkan pesanan yang terganggu dan kembalikan dananya 100% dengan PIN (Docs/API.md, endpoint 16). |
| `api/plans/[planId]/repairs/reject/route.ts` | `POST` | Tolak semua pilihan perbaikan yang sedang ditawarkan (Docs/API.md, endpoint 15). |
| `api/plans/[planId]/repairs/route.ts` | `POST` | Susun pilihan perbaikan untuk rencana yang terganggu (Docs/API.md, endpoint 13). |
| `api/plans/[planId]/route.ts` | `GET`, `DELETE`, `PUT` | Baca, ubah, atau hapus satu rencana milik pengguna (Docs/API.md, endpoint 10, 11, dan 21). |
| `api/plans/bundle/route.ts` | `POST` | Susun 1 bundle dari kebutuhan keluarga dan simpan sebagai draf (Docs/API.md, endpoint 7). |
| `api/plans/route.ts` | `GET`, `POST` | Daftar rencana dan pembuatan rencana manual dari katalog (Docs/API.md, endpoint 8–9). |
| `api/repairs/[optionId]/approve/route.ts` | `POST` | Setujui satu pilihan perbaikan dengan PIN (Docs/API.md, endpoint 14). |
| `api/transports/route.ts` | `GET` | Cari keberangkatan kereta, bus, dan pesawat pada satu tanggal (Docs/API.md, endpoint 4). |
| `error.tsx` | `ErrorPage` | Halaman saat tampilan gagal, dengan tombol untuk mencoba lagi. |
| `layout.tsx` | `metadata`, `viewport`, `RootLayout` | Root layout: font Geist, sesi akun, dan kerangka semua halaman. |
| `login/page.tsx` | `metadata`, `LoginPage` | Halaman Masuk dengan akun demo. |
| `not-found.tsx` | `NotFound` | Halaman untuk alamat yang tidak ada. |
| `page.tsx` | `Home` | Landing page. |
| `plan/new/page.tsx` | `metadata`, `NewPlanPage` | Halaman Asisten AI untuk menyusun rencana lewat percakapan atau formulir. |
| `search/[kind]/page.tsx` | `generateStaticParams`, `generateMetadata`, `CatalogPage` | Halaman katalog: /search/trains, /search/flights, /search/buses, /search/hotels, dan /search/attractions. |
| `search/layout.tsx` | `SearchLayout` | Draf pilihan sendiri dibagi ke semua halaman katalog, jadi tidak hilang saat berpindah dari kereta ke hotel. |
| `search/page.tsx` | `SearchPage` | Alihkan /search ke katalog yang cocok: kereta, atau moda yang tersedia untuk kota di ?to=. |
| `trips/[planId]/confirm/page.tsx` | `metadata`, `ConfirmPage` | Halaman Konfirmasi dengan PIN: bayar rencana, setujui perbaikan, atau kembalikan dana. |
| `trips/[planId]/page.tsx` | `metadata`, `TripDetailPage` | Halaman detail satu perjalanan. |
| `trips/[planId]/repair/page.tsx` | `metadata`, `RepairPage` | Halaman Perbaikan rencana yang terganggu. |
| `trips/[planId]/tickets/page.tsx` | `metadata`, `TicketsPage` | Halaman semua tiket satu perjalanan. |
| `trips/page.tsx` | `metadata`, `TripsPage` | Halaman daftar Perjalanan saya. |

## apps/web/components

| File | Isi | Kegunaan |
|---|---|---|
| `auth/auth-required-card.tsx` | `AuthRequiredCard` | Ajakan masuk, tampil sebentar sebelum halaman yang butuh akun dialihkan ke halaman Masuk. |
| `auth/demo-login-view.tsx` | `DemoLoginView` | Halaman Masuk: pilih akun demo dengan satu klik, atau isi email dan kata sandinya. |
| `chat/agent-chat-panel.tsx` | `ChatSuggestion`, `AgentChatPanel` | Percakapan dengan asisten: pesan, langkah kerja, saran balasan, dan kolom tulis. |
| `chat/agent-steps.tsx` | `AgentSteps` | Langkah kerja asisten: apa yang sedang dan sudah dicek. Langkah jawaban lama terlipat. |
| `chat/rich-text.tsx` | `RichText` | Tampilkan jawaban asisten: paragraf, daftar, dan teks tebal. |
| `confirm/confirm-form.tsx` | `ConfirmForm` | Persetujuan dengan PIN: bayar rencana, terapkan perbaikan, atau kembalikan dana. |
| `confirm/confirm-receipt-card.tsx` | `ConfirmReceiptCard` | Tanda berhasil setelah rencana dibayar, diubah, atau dananya dikembalikan. |
| `confirm/confirm-summary-sections.tsx` | `PaySummary`, `RepairSummary`, `RefundSummary` | Isi yang disetujui: semua pesanan, perubahan sebelum dan sesudah, atau pesanan yang dananya dikembalikan. |
| `confirm/confirm-view.tsx` | `ConfirmView` | Halaman Konfirmasi. Menentukan apa yang sedang disetujui dari status rencana dan alamat halamannya. |
| `confirm/passenger-fields.tsx` | `passengerFieldId`, `PassengerFields` | Nama penumpang dan usia dewasa. Usia anak sudah ditentukan saat rencana disusun. |
| `home/home-hero.tsx` | `HomeHero` | Landing page: ceritakan liburan ke asisten, pilih katalog sendiri, atau mulai dari kota tujuan. |
| `layout/account-switcher-modal.tsx` | `AccountSwitcherModal` | Akun demo: ganti akun, ulangi demo, dan keluar. |
| `layout/app-header.tsx` | `AppHeader` | Kepala halaman yang selalu menempel di atas: nama aplikasi, menu utama, saldo simulasi, dan akun. |
| `layout/app-shell.tsx` | `AppShell` | Kerangka semua halaman: penjaga login, kepala halaman, pemberitahuan gangguan, dan modal akun. |
| `layout/page-band.tsx` | `PageBand` | Pita biru berfoto di atas tiap halaman, menyatu dengan kepala halaman. |
| `layout/workspace-layout.tsx` | `WorkspaceView`, `WorkspaceLayout` | Ruang kerja asisten: percakapan di kiri, peta dan hasil di kanan. Di layar sempit keduanya bergantian. |
| `plan/bundle-failure-alert.tsx` | `BundleFailure`, `toFailure`, `BundleFailureAlert` | Kenapa rencana tidak bisa disusun, saran yang bisa dicoba, dan tombol memakai budget termurah. |
| `plan/bundle-preview-card.tsx` | `BundlePreviewCard` | Hasil rancangan: kota tujuan, peta rute, semua pesanan, total, dan tombol setujui. |
| `plan/empty-plan-panel.tsx` | `EmptyPlanPanel` | Panel kanan sebelum ada rencana: hanya menampilkan peta interaktif yang bisa diperbesar dalam popup. |
| `plan/item-art.tsx` | `ItemArt` | Gambar satu pesanan: kendaraan, hotel, atau tempat wisatanya. |
| `plan/item-schedule.tsx` | `ItemSchedule` | Jadwal satu pesanan. Barisnya hanya boleh patah di koma, supaya jam mulai dan selesai tidak terpisah. |
| `plan/item-swap-dialog.tsx` | `ItemSwapDialog` | Ganti atau hapus satu pesanan di draf, dengan pilihan dari katalog untuk kota dan tanggal yang sama. |
| `plan/plan-builder-view.tsx` | `PlanBuilderView` | Halaman Asisten AI: percakapan di kiri, peta dan hasil rancangan di kanan. |
| `plan/quick-bundle-form.tsx` | `QuickBundleForm` | Formulir rencana tanpa percakapan, untuk satu atau beberapa kota. Hasilnya sama dengan yang disusun asisten. |
| `plan/trip-legs-editor.tsx` | `TripLegsEditor` | Susunan rute beberapa kota: kota singgah, lama menginap, dan kendaraannya, lalu perjalanan pulang. |
| `repair/avoid-modes.tsx` | `AvoidModes` | Tombol "Jangan naik": menyusun ulang pilihan pengganti tanpa kendaraan yang dihindari. |
| `repair/hold-timer.tsx` | `HoldTimer` | Sisa waktu kursi pengganti ditahan (15 menit), atau keterangan bahwa waktunya habis. |
| `repair/impact-list.tsx` | `ImpactList` | Status tiap pesanan setelah ada gangguan: yang terganggu, ikut terdampak, dan tetap aman. |
| `repair/repair-option-card.tsx` | `RepairOptionCard` | Satu pilihan pengganti: apa, kapan, dampaknya ke pesanan lain, dan selisih biayanya. |
| `repair/repair-result-panel.tsx` | `RepairResultPanel` | Dampak gangguan, peta dengan rute pengganti, dan pilihan perbaikan yang bisa dibandingkan dalam satu layar. |
| `repair/repair-workspace.tsx` | `RepairWorkspace` | Halaman Perbaikan: percakapan dengan asisten di kiri, dampak dan pilihan pengganti di kanan. |
| `search/attraction-card.tsx` | `AttractionCard` | Satu tempat wisata: gambar, jam buka, jam kunjungan, dan harga untuk semua orang. |
| `search/attraction-catalog.tsx` | `AttractionCatalog` | Katalog wisata: kota, hari kunjungan, dan jumlah tiket. Yang bentrok dengan jadwal ditandai sebelum dipilih. |
| `search/catalog-layout.tsx` | `CatalogLayout` | Susunan halaman katalog: pita foto, kotak pencarian, hasil, lalu bilah rencana. |
| `search/catalog-results.tsx` | `CatalogResults` | Pembungkus hasil pencarian: sedang dimuat, gagal, kosong, atau isinya. |
| `search/catalog-tabs.tsx` | `CatalogTabs` | Menu lima jenis katalog di atas isian pencarian. |
| `search/city-select.tsx` | `CitySelect` | Pilihan kota yang dikelompokkan per pulau, untuk hotel, wisata, dan formulir rencana. |
| `search/filter-chips.tsx` | `FilterChips` | Saringan hasil pencarian. Pilihannya diambil dari hasilnya sendiri, jadi berbeda untuk tiap jenis katalog. |
| `search/hotel-card.tsx` | `HotelCard` | Satu hotel beserta tipe kamarnya. Jumlah kamar sudah dihitung untuk semua tamu. |
| `search/hotel-catalog.tsx` | `HotelCatalog` | Katalog hotel: kota, tanggal menginap, dan tamu. Tanggalnya mengikuti transportasi yang sudah dipilih. |
| `search/kind-icon.tsx` | `KindIcon` | Ikon untuk lima jenis katalog. |
| `search/manual-search-view.tsx` | `ManualSearchView` | Halaman katalog untuk satu jenis, atau pencarian pengganti kalau datang dari halaman Perbaikan. |
| `search/next-step-link.tsx` | `NextStepLink` | Ajakan ke langkah berikutnya setelah satu jenis pesanan dipilih. |
| `search/people-picker.tsx` | `PeoplePicker` | Jumlah dewasa dan anak beserta usia tiap anak, karena usia menentukan harga dan kursi. |
| `search/place-select.tsx` | `ANY_STATION`, `PlaceSelect` | Pilihan stasiun, bandara, atau terminal. Isinya hanya tempat yang benar-benar dilayani moda itu. |
| `search/replacement-catalog.tsx` | `ReplacementCatalog` | Cari sendiri pengganti transportasi yang terganggu. Rute dan jumlah orangnya tetap; moda dan tanggalnya bebas. |
| `search/search-basket-panel.tsx` | `SearchBasketPanel` | Bilah rencana di bawah layar katalog: yang sudah dan belum dipilih, masalah jadwal, total, dan tombol lanjut. |
| `search/sort-select.tsx` | `SortSelect` | Urutan hasil pencarian. |
| `search/transport-card.tsx` | `TransportCard` | Satu jadwal kereta, pesawat, atau bus: siapa, kapan, dari mana, detail khas modanya, dan harganya. |
| `search/transport-catalog.tsx` | `TransportCatalog` | Katalog kereta, pesawat, atau bus: pilih jadwal pergi, lalu pulang, lalu lanjut ke hotel. |
| `search/transport-leg-results.tsx` | `TransportLegResults` | Jadwal untuk satu arah perjalanan beserta saringan dan urutannya. Setelah dipilih, daftarnya terlipat. |
| `search/transport-search-form.tsx` | `StationChoice`, `TransportSearchForm` | Isian pencarian kereta, pesawat, atau bus. Sebutan dan pilihan tempatnya mengikuti moda. |
| `search/visit-day-picker.tsx` | `VisitDayPicker` | Pilih hari berwisata dari hari perjalanan, lengkap dengan yang sudah terjadwal di hari itu. |
| `trip/delete-plan-dialog.tsx` | `DeletePlanDialog` | Konfirmasi sebelum satu rencana dihapus selamanya. |
| `trip/disruption-simulator-panel.tsx` | `DisruptionSimulatorPanel` | Simulasi gangguan pada satu transportasi: dibatalkan atau terlambat. Setelahnya asisten langsung mencari pengganti. |
| `trip/indonesia-map.tsx` | `IndonesiaMap` | Lapisan dasar peta Indonesia: garis pulau yang disederhanakan. |
| `trip/item-tickets.tsx` | `ItemTickets` | Semua tiket satu pesanan: satu lembar per orang, atau satu lembar untuk sekamar hotel. |
| `trip/java-corridor-map.tsx` | `JavaCorridorMap` | Lapisan dasar peta Pulau Jawa dari Esri. Tepi gambarnya dipudarkan supaya menyatu dengan laut di sekelilingnya. |
| `trip/map-item-popup.tsx` | `markerKind`, `markerToneClass`, `MapItemPopup`, `MapHubPopup`, `MapLegendBar` | Kartu detail pesanan atau stasiun/bandara/terminal dari marker peta beserta legenda dan tautan GeoJSON. |
| `trip/plan-status-page.tsx` | `PlanStatusPage`, `PlanLoading` | Halaman saat satu rencana sedang dimuat, tidak bisa dibuka, atau tidak butuh tindakan. |
| `trip/route-map-svg.tsx` | `RouteMapSvg` | Peta rute SVG luring sebagai cadangan saat WebGL atau tile peta tidak tersedia. |
| `trip/route-map.tsx` | `RouteMap` | Peta rute interaktif berbasis mapcn/MapLibre GL dengan garis moda, marker stasiun/bandara, dan cadangan SVG. |
| `trip/ticket-card.tsx` | `TicketCard` | Satu lembar tiket: jadwal, pemilik, dan sobekan berisi kode booking dan kode QR contoh. |
| `trip/ticket-pass-modal.tsx` | `TicketPassModal` | Tiket satu pesanan dalam dialog, dibuka dari urutan perjalanan. |
| `trip/tickets-view.tsx` | `TicketsView` | Semua tiket satu perjalanan per pesanan, satu lembar per orang, siap dicetak atau ditunjukkan. |
| `trip/trip-detail-view.tsx` | `TripDetailView` | Detail satu perjalanan: urutan per hari, peta, total, penumpang, riwayat, dan simulasi gangguan. |
| `trip/trip-list-view.tsx` | `TripListView` | Perjalanan saya: draf, yang sudah disetujui, dan yang sudah selesai. Draf dan yang selesai bisa dihapus. |
| `trip/trip-row.tsx` | `TripRow` | Satu rencana di Perjalanan saya: rute, tanggal, status, total, dan tindakan yang cocok dengan statusnya. |
| `trip/trip-timeline-card.tsx` | `TripTimelineCard` | Urutan pesanan per hari beserta statusnya. Klik satu pesanan untuk melihat tiketnya. |
| `ui/alert.tsx` | `AlertTone`, `Alert` | Kotak pemberitahuan untuk informasi, peringatan, dan kegagalan. |
| `ui/badge.tsx` | `Badge` | Penanda status ringkas berupa teks berwarna. |
| `ui/button.tsx` | `buttonVariants`, `Button` | Tombol berbasis pola shadcn/ui. Pakai asChild dengan <Link> untuk tautan yang tampil seperti tombol. |
| `ui/card.tsx` | `Card` | Kotak isi: abu-abu di halaman putih, putih di halaman abu-abu, atau merah muda untuk gangguan. |
| `ui/collapsible.tsx` | `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent` | Panel lipat aksesibel berbasis Radix UI (shadcn/ui). |
| `ui/dialog.tsx` | `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription` | Dialog aksesibel berbasis Radix UI (shadcn/ui). Di ponsel muncul dari bawah layar. |
| `ui/icons.tsx` | `TrainIcon`, `BusIcon`, `PlaneIcon`, `HotelIcon`, `TicketIcon`, `ClockIcon`, `ArrowRightIcon`, `ArrowLeftIcon`, `CloseIcon`, `PlusIcon`, `TrashIcon`, `MinusIcon`, `CheckIcon`, `ChevronDownIcon`, `SwapIcon`, `ArrowUpIcon`, `ExpandIcon`, `LocateIcon` | Kumpulan ikon vektor konsisten (stroke 1.75) agar antarmuka tidak memakai emoji. |
| `ui/input.tsx` | `FIELD_CLASS`, `Label`, `InputField`, `SelectField` | Isian dan pilihan berlabel, dengan petunjuk dan pesan galat di bawahnya. |
| `ui/map.tsx` | `MapPadding`, `useMap`, `MapView`, `MapControls`, `MapRouteLayer`, `MapMarker` | Komponen peta interaktif bergaya mapcn berbasis MapLibre GL v5 dengan tile CARTO Positron tanpa API key. |
| `ui/modal.tsx` | `Modal` | Dialog dengan judul, dipakai akun, tiket, dan ganti pesanan. |
| `ui/pin-input.tsx` | `PinInput` | Enam kotak PIN di atas satu isian asli, jadi tetap bisa ditempel dan dibaca pembaca layar. |
| `ui/popover.tsx` | `Popover`, `PopoverTrigger`, `PopoverClose`, `PopoverContent` | Panel kecil yang terbuka dari tombolnya, berbasis Radix UI (shadcn/ui). |
| `ui/progress-ring.tsx` | `ProgressRing` | Cincin progres melingkar bergaya Promptly dengan angka tabular untuk status kesiapan dan budget. |
| `ui/select.tsx` | `Select`, `SelectGroup`, `SelectValue`, `SelectTrigger`, `SelectContent`, `SelectLabel`, `SelectItem` | Daftar pilihan dengan isi bebas per baris, berbasis Radix UI (shadcn/ui). Mendukung panah dan ketik-untuk-mencari. |
| `ui/skeleton.tsx` | `Skeleton` | Kotak abu-abu berdenyut selama isi halaman dimuat. |
| `ui/tabs.tsx` | `Tabs` | Pilihan berdampingan, misalnya sekali jalan atau pulang pergi, berbasis Radix UI dengan navigasi panah. |

## apps/web/hooks

| File | Isi | Kegunaan |
|---|---|---|
| `use-agent-chat.ts` | `UseAgentChatOptions`, `UseAgentChatResult`, `useAgentChat` | Hook percakapan streaming agen berbasis useChat (@ai-sdk/react) untuk POST /api/chat dan GET /api/chats/:chatId. |
| `use-catalog-search.ts` | `CatalogState`, `useTransports`, `useRooms`, `useAttractions` | Hook pencarian katalog: transportasi, hotel, dan tempat wisata, beserta status muat dan galatnya. |
| `use-element-size.ts` | `useElementSize` | Ukuran satu elemen di layar, diperbarui saat jendelanya berubah. null sebelum terpasang. |
| `use-now.ts` | `useNow` | Waktu sekarang yang diperbarui tiap detik, untuk hitung mundur tahan kursi. |
| `use-plan.ts` | `UsePlanResult`, `usePlan` | Hook isi satu rencana dari GET /api/plans/:planId. Rencana lama tetap tampil selama versi barunya dimuat. |
| `use-session.ts` | `useSession` | Hook akses sesi autentikasi, profil saldo, daftar kota, dan ringkasan rencana dari API nyata. |
| `use-trip-draft.ts` | `useTripDraft` | Hook akses draf pilihan sendiri di halaman katalog. |

## apps/web/lib

| File | Isi | Kegunaan |
|---|---|---|
| `api-client.ts` | `BundleRequest`, `ChatHistory`, `City`, `CreatePlanRequest`, `DisruptRequest`, `PlanRef`, `PlanSummary`, `UpdatePlanRequest`, `PayPlanRequest`, `RepairPlanRequest`, `PinRequest`, `ClientErrorCode`, `errorCodeMessage`, `ApiClientError`, `isApiClientError`, `isUnauthorizedError`, `parseErrorResponse`, `getHealth`, `getMe`, `getCities`, `getTransports`, `getHotels`, `getAttractions`, `createBundlePlan`, `createManualPlan`, `getPlans`, `getPlan`, `updatePlan`, `deletePlan`, `payPlan`, `createPlanRepairs`, `approveRepairOption`, `rejectPlanRepairs`, `refundPlanItem`, `getChatHistory`, `triggerDemoDisrupt`, `resetDemo` | Klien HTTP terketik untuk seluruh endpoint JSON TRAVELWAEEE sesuai Docs/API.md dan @buywaee/contracts. |
| `api-route.ts` | `ok`, `withErrors`, `readQuery`, `readBody` | Bentuk jawaban, pembaca query dan isi request, dan middleware error untuk semua route (Docs/API.md, aturan umum). |
| `approval.ts` | `Approval`, `findApproval`, `amountOf`, `shortageOf` | Apa yang sedang disetujui di halaman Konfirmasi, jumlah uangnya, dan kekurangan saldonya. |
| `artwork.ts` | `Photo`, `PHOTOS`, `VEHICLE_ART`, `ATTRACTION_PHOTOS`, `attractionArt`, `hotelArt`, `JAVA_MAP`, `JAVA_HUBS` | Foto, ilustrasi jenis tempat, dan letak kota di peta Jawa. |
| `auth-client.ts` | `authClient`, `AuthSessionUser`, `formatAuthErrorMessage`, `readAuthSession`, `signInWithEmail`, `signOutSession` | Klien Better Auth sisi browser untuk login akun demo, baca sesi, dan logout lewat /api/auth. |
| `auth.ts` | `auth` | Konfigurasi Better Auth sisi server untuk login akun demo tanpa pendaftaran luar. |
| `catalog-kinds.ts` | `CATALOG_KINDS`, `CatalogKind`, `KIND_LABEL`, `KIND_MODE`, `MODE_KIND`, `isCatalogKind`, `defaultOrigin`, `kindForCity` | Lima jenis katalog beserta alamat halamannya (/search/<jenis>), sebutannya, dan moda transportasinya. |
| `chat-stream.ts` | `CLIENT_PIN_REJECTED_MESSAGE`, `containsClientPin`, `maskPin`, `AgentStep`, `BudgetErrorInfo`, `ChatTurn`, `toolStepLabel`, `extractBudgetError`, `createAgentChatFetch`, `extractLastUserText`, `uiMessagesToChatTurns` | Utilitas transport useChat, penjaga PIN sisi browser, dan konversi UIMessage AI SDK 7 untuk POST /api/chat. |
| `demo-accounts.ts` | `DemoAccountMeta`, `DEMO_PASSWORD`, `DEMO_PIN`, `DEMO_ACCOUNTS`, `findDemoAccountByEmail`, `findDemoAccountByName` | Daftar kredensial publik akun demo hasil seed untuk tombol masuk cepat dan petunjuk PIN juri (SPEC.md bagian 5). |
| `draft-storage.ts` | `readDraft`, `saveDraft`, `clearDraft` | Simpan draf pilihan sendiri di browser, supaya tidak hilang saat halaman dimuat ulang atau pengguna kembali. |
| `filters.ts` | `Filter`, `FilterGroup`, `filterGroups`, `applyFilters` | Filter hasil pencarian yang pilihannya diambil dari hasilnya sendiri, dipakai transportasi dan hotel. |
| `format.ts` | `BadgeTone`, `formatRupiah`, `formatPriceDiff`, `formatDay`, `formatDateRange`, `formatZone`, `formatClock`, `formatTime`, `dayOffset`, `formatTimeRange`, `itemSchedule`, `formatShortDateTime`, `formatDuration`, `countBillablePeople`, `formatPeople`, `formatCountdown`, `itemStatusMeta`, `itemName`, `itemTypeLabel`, `repairLabel`, `travelModeLabel`, `actorLabel` | Fungsi format rupiah, tanggal, jam lokal, durasi, dan label kontrak untuk seluruh halaman web. |
| `hotel-groups.ts` | `HotelGroup`, `groupRooms`, `HOTEL_FILTERS`, `HotelSort`, `sortHotels` | Kelompokkan tipe kamar per hotel, supaya satu hotel tidak tampil berulang di hasil pencarian. |
| `indonesia-map.ts` | `MapPoint`, `MapBox`, `MAP_WIDTH`, `MAP_HEIGHT`, `project`, `ISLAND_PATHS`, `frameMap`, `arcBetween` | Garis pulau Indonesia yang disederhanakan (digambar sendiri dari perkiraan koordinat), proyeksi, dan bingkai peta rute. |
| `passengers.ts` | `PassengerDraft`, `defaultPassengers`, `passengerErrors` | Isian penumpang di halaman Konfirmasi. Usia anak mengikuti rencana, karena menentukan harga yang disetujui. |
| `place-coords.ts` | `LngLat`, `HubKindLabel`, `HubInfo`, `AIRPORT_COORDS`, `TRAIN_STATION_COORDS`, `BUS_TERMINAL_COORDS`, `HOTEL_COORDS`, `ATTRACTION_COORDS`, `hotelCoord`, `legEndpointCoord`, `resolveHubInfo`, `resolveItemCoord` | Koordinat bandara, stasiun kereta, terminal bus, hotel, dan tempat wisata katalog untuk marker peta interaktif. |
| `plan-geojson.ts` | `LngLat`, `MapBounds`, `MapRouteArc`, `MapHubLeg`, `MapHubMarker`, `MapPlaceMarker`, `MapCityPin`, `PlanGeoJSONFeature`, `PlanGeoJSON`, `PlanMapData`, `INDONESIA_BOUNDS`, `curvedArc`, `spreadOverlappingCoords`, `buildPlanMapData`, `geojsonIoUrl` | Generator data peta dan GeoJSON (RFC 7946) untuk rute, marker stasiun/bandara/terminal, dan pesanan rencana. |
| `plan-items.ts` | `isCurrent`, `replaceItem`, `planDestinations` | Ubah pesanan pada rencana menjadi isi PUT /api/plans/:planId, dan sebut kota tujuannya. |
| `plan-route.ts` | `planCities`, `MapLeg`, `mapLegs`, `cityId`, `groupByIsland` | Rute kota satu rencana untuk peta dan judul, serta pengelompokan kota per pulau. |
| `refit-draft.ts` | `Catalog`, `pickName`, `refitDraft` | Cari lagi pilihan yang sama di katalog setelah tanggal, jumlah orang, atau transportasi pada draf berubah. |
| `rich-text.ts` | `RichSpan`, `RichBlock`, `parseRichText` | Uraikan Markdown sederhana dari jawaban agen (tebal, daftar, judul) menjadi blok yang aman ditampilkan React. |
| `safe-path.ts` | `safePath` | Alamat tujuan setelah masuk. Hanya halaman di aplikasi ini, supaya tautan dari luar tidak bisa mengalihkan pengguna. |
| `search-helpers.ts` | `addDays`, `daysBetween`, `defaultVisitDate` | Hitungan tanggal untuk pencarian: tambah hari, selisih hari, dan hari kunjungan bawaan. |
| `session-context.tsx` | `ResourceStatus`, `SessionContextValue`, `SessionContext`, `SessionProvider` | Sesi login beserta profil, daftar kota, dan ringkasan rencana yang dipakai semua halaman. |
| `session.ts` | `withSession` | Pembungkus route yang butuh login: userId hanya berasal dari sesi, dan error ikut ditangani. |
| `stations.ts` | `TravelMode`, `Station`, `CATALOG_DATES`, `ISLANDS`, `STATIONS`, `cityName`, `isCity`, `citiesWith`, `reachableFrom`, `modesBetween`, `stationCode` | Stasiun, bandara, dan terminal tiap kota beserta kota yang tersambung langsung per moda, untuk pilihan asal dan tujuan. |
| `ticket-holders.ts` | `ticketHolders` | Pembagian tiket per orang. Hotel dipesan per kamar, jadi satu tiket untuk semua tamu. |
| `transport-details.ts` | `transportDetails`, `TRANSPORT_FILTERS`, `TransportSort`, `sortTransports` | Detail, filter, dan urutan hasil pencarian yang khas untuk kereta, pesawat, dan bus. |
| `trip-draft-context.tsx` | `DraftNotice`, `TripDraftValue`, `TripDraftContext`, `TripDraftProvider` | Draf pilihan sendiri yang dipakai bersama kelima halaman katalog: rute, tanggal, orang, dan pesanan yang dipilih. |
| `trip-draft.ts` | `TripPick`, `PickOf`, `TripDraft`, `payingPeople`, `findPick`, `stayDates`, `withoutPick`, `withPick`, `moveStart`, `stalePicks`, `visitTimes`, `visitDays`, `visitClash`, `draftIssues`, `draftTotal`, `toPlanRequest` | Hitungan murni draf pilihan sendiri: tanggal menginap, jam kunjungan, bentrok jadwal, dan isi POST /api/plans. |
| `trip-form.ts` | `MAX_LEGS`, `TripForm`, `SAMPLE_FORM`, `formCities`, `formPreviewLegs`, `legModes`, `formProblem`, `updateLeg`, `removeStop`, `addStop`, `toBundleRequest` | Isi formulir rencana untuk satu atau beberapa kota, pemeriksaannya, dan permintaan ke POST /api/plans/bundle. |
| `trip-groups.ts` | `TripGroup`, `groupTrips`, `canDelete` | Kelompok di Perjalanan saya dan aturan rencana mana yang boleh dihapus. |
| `trip-request.ts` | `saveTripRequest`, `takeTripRequest` | Titipkan kalimat dari landing page ke halaman Asisten AI, juga kalau pengguna harus masuk dulu. |
| `url-params.ts` | `setUrlParams` | Ubah parameter alamat tanpa memuat ulang, supaya percakapan dan draf yang terbuka tetap ada setelah halaman dimuat ulang. |
| `utils.ts` | `cn` | Utilitas penggabungan kelas Tailwind standar shadcn/ui (clsx + tailwind-merge). |

## packages/agent/src

| File | Isi | Kegunaan |
|---|---|---|
| `chat.ts` | – | Coba agen di terminal dengan Gemini sungguhan: npm run agent:chat -- "pertanyaan" |
| `chats.ts` | `getChat`, `sendChatMessage` | Muat riwayat percakapan dan jalankan giliran agen dengan penyimpanan ke tabel chats (Docs/API.md, endpoint 17–18). |
| `llm/gemini.ts` | `createGemini` | Pabrik model Gemini Flash menggunakan GEMINI_API_KEY dan GEMINI_MODEL dari environment. |
| `pin-guard.ts` | `PIN_REJECTED_MESSAGE`, `containsPin` | Deteksi pesan berisi PIN agar ditolak sebelum menyentuh model atau disimpan ke tabel chats. |
| `plan-data.ts` | `withPlanData` | Sisipkan data-plan ke stream setelah tool berhasil menyimpan rencana, supaya halaman mengambil ulang isinya. |
| `prompts/index.ts` | `ACTIVE_PROMPT_VERSION`, `buildSystemPrompt` | Susun system prompt aktif beserta tanggal acuan dan planId yang sedang dibahas. |
| `prompts/v1.ts` | `PROMPT_VERSION`, `SYSTEM_PROMPT_V1` | System prompt v1 untuk menyusun dan mengubah bundle (SPEC.md bagian 1, 2, dan 5). |
| `prompts/v2.ts` | `PROMPT_VERSION`, `SYSTEM_PROMPT_V2` | System prompt v2: perencanaan bundle (v1) ditambah penanganan gangguan dan perbaikan rencana (SPEC.md bagian 1, 2, 5, dan 6). |
| `prompts/v3.ts` | `PROMPT_VERSION`, `SYSTEM_PROMPT_V3` | System prompt v3: v2 ditambah aturan pencarian katalog langsung tanpa terblokir syarat create_bundle (hasil eval T4-04 / S2). |
| `prompts/v4.ts` | `PROMPT_VERSION`, `SYSTEM_PROMPT_V4` | System prompt v4: v3 ditambah perjalanan beberapa kota, katalog 19 kota se-Indonesia, dan jam lokal WIB/WITA/WIT. |
| `stream-agent.ts` | `agentErrorMessage`, `streamAgent` | Jalankan satu giliran agen dan kirim stream yang dibaca halaman (Docs/API.md, endpoint 17). |
| `tools/create-bundle.ts` | `createBundleTool` | Tool penyusun 1 bundle. |
| `tools/create-repairs.ts` | `createRepairsTool` | Tool penyusun pilihan perbaikan. |
| `tools/get-plan.ts` | `getPlanTool` | Tool pembaca isi rencana. |
| `tools/index.ts` | `createTools` | Kumpulan 8 tool agen untuk satu pengguna. Bayar, setujui, tolak, dan refund sengaja bukan tool. |
| `tools/list-cities.ts` | `listCitiesTool` | Tool daftar kota beserta ID-nya. |
| `tools/plan-functions.ts` | `PlanFunctions`, `corePlanFunctions` | Fungsi rencana yang dipanggil tool. Bentuknya sama dengan fungsi core di ARCHITECTURE.md bagian 2. |
| `tools/plan-result.ts` | `toPlanResult` | Ringkas rencana untuk model. Nama penumpang dan riwayat tidak diperlukan untuk menyusun atau memperbaiki rencana. |
| `tools/search-attractions.ts` | `searchAttractionsTool` | Tool pencarian tempat wisata. |
| `tools/search-hotels.ts` | `searchHotelsTool` | Tool pencarian kamar hotel. |
| `tools/search-transports.ts` | `searchTransportsTool` | Tool pencarian transportasi. |
| `tools/tool-result.ts` | `toToolResult`, `MAX_CANDIDATES` | Ubah error tool menjadi data { error }, supaya agen bisa menjelaskannya dan isinya tidak bocor ke browser. |
| `tools/update-plan.ts` | `updatePlanTool` | Tool pengubah isi rencana yang belum dibayar. |

## packages/contracts/src

| File | Isi | Kegunaan |
|---|---|---|
| `account.ts` | `healthSchema`, `Health`, `meSchema`, `Me` | Skema kesehatan aplikasi dan profil saldo pengguna demo. |
| `catalog.ts` | `citySchema`, `citiesSchema`, `City`, `transportQuerySchema`, `transportSchema`, `transportsSchema`, `Transport`, `hotelQuerySchema`, `roomSchema`, `roomsSchema`, `Room`, `attractionQuerySchema`, `attractionSchema`, `attractionsSchema`, `Attraction` | Skema dan tipe katalog kota, transportasi, kamar hotel, dan tempat wisata. |
| `chat.ts` | `chatRequestSchema`, `chatSchema`, `ChatHistory` | Bentuk pesan mengikuti UIMessage milik AI SDK, jadi tidak dirinci di kontrak |
| `demo.ts` | `disruptRequestSchema`, `DisruptRequest` | Skema permintaan simulasi gangguan untuk endpoint demo. |
| `endpoints.ts` | `Endpoint`, `endpoints` | Urutannya sama dengan tabel di Docs/API.md; openapi.yml dibuat dari daftar ini |
| `fields.ts` | `idSchema`, `dateSchema`, `dateTimeSchema`, `clockSchema`, `rupiahSchema`, `pinSchema`, `travelModeSchema`, `timeWindowSchema`, `adultsSchema`, `childAgesSchema`, `peopleSchema` | Jenis kolom yang dipakai lintas endpoint. Teks di .describe() ikut ke openapi.yml dan ke model. |
| `openapi.ts` | `buildOpenApi` | Buang bawaan konverter yang tidak berguna di OpenAPI; `$id` bahkan mengubah arah `$ref` |
| `plan.ts` | `planStatusSchema`, `itemTypeSchema`, `itemStatusSchema`, `planItemSchema`, `PlanItem`, `passengerSchema`, `planEventSchema`, `planSchema`, `Plan`, `planSummarySchema`, `planSummariesSchema`, `PlanSummary`, `planItemInputSchema`, `PlanItemInput`, `tripLegSchema`, `TripLegInput`, `bundleRequestSchema`, `BundleRequest`, `createPlanRequestSchema`, `CreatePlanRequest`, `updatePlanRequestSchema`, `UpdatePlanRequest`, `payRequestSchema`, `PayRequest`, `budgetNotMetSchema`, `planRefSchema`, `PlanRef` | Skema dan tipe rencana perjalanan, item pesanan, pembayaran, serta ringkasan rencana. |
| `repair.ts` | `disruptionTypeSchema`, `disruptionSchema`, `repairChangeSchema`, `repairOptionSchema`, `RepairOption`, `repairRequestSchema`, `RepairRequest`, `pinRequestSchema`, `PinRequest` | Dipakai endpoint yang membayar atau membatalkan: setujui perbaikan dan refund |
| `response.ts` | `apiSuccessSchema`, `errorStatus`, `ErrorCode`, `errorCodeSchema`, `apiErrorSchema`, `ApiError` | Semua endpoint menjawab { status, message, data } (Docs/API.md), kecuali stream pesan agen. |
| `tools.ts` | `toolInputSchemas`, `ToolName` | Masukan 8 tool agen, memakai skema yang sama dengan endpoint setaranya. |

## packages/core/src

| File | Isi | Kegunaan |
|---|---|---|
| `bundles/budget-suggestions.ts` | `PricedChange`, `budgetSuggestions` | Pilih dan tulis saran saat budget tidak cukup, dari perubahan yang totalnya sudah dihitung. |
| `bundles/bundle-items.ts` | `toBundleItems` | Ubah bundle terpilih menjadi pesanan rencana. Isi tiap ruas bergantung pada transportasinya (Docs/ERD.md, plan_items). |
| `bundles/cheapest-bundle.ts` | `Stay`, `LegOptions`, `BundleLeg`, `Bundle`, `pickCheapestBundle` | Pilih kombinasi termurah yang jadwalnya cocok di semua ruas (Docs/ERD.md, aturan 12). Budget diperiksa pemanggilnya. |
| `bundles/create-bundle.ts` | `BundleRequest`, `createBundle` | Susun 1 bundle termurah yang masuk budget dan simpan sebagai rencana DRAFT (Docs/API.md, endpoint 7). |
| `bundles/date-range.ts` | `dateRange`, `addDays`, `weekdayName` | Hitung dan tulis tanggal YYYY-MM-DD dalam bahasa Indonesia, mis. "5–7 Februari" atau "30 Januari–2 Februari". |
| `bundles/find-bundle.ts` | `BundleResult`, `findBundle` | Cari bahan bundle di katalog lalu pilih yang termurah, tanpa melihat budget dan tanpa menyimpan apa pun. |
| `bundles/plan-title.ts` | `planTitle` | Judul rencana dari kota dan tanggalnya, mis. "Jakarta–Yogyakarta, 5–7 Februari". |
| `bundles/schedule.ts` | `Schedule`, `ScheduleClash`, `checkSchedule` | Periksa jadwal di satu kota singgah: tiba, menginap, wisata, lalu berangkat lagi (Docs/ERD.md, aturan 15). |
| `bundles/suggest-changes.ts` | `suggestChanges` | Hitung total tiap perubahan dari katalog, lalu jadikan saran budget (SPEC.md bagian 2). Tidak menyimpan apa pun. |
| `bundles/trip-changes.ts` | `TripChange`, `tripChanges` | Perubahan kecil pada permintaan bundle yang mungkin menurunkan totalnya. Belum dicek ke katalog. |
| `bundles/trip-legs.ts` | `BundleSearch`, `TripLeg`, `toTripLegs` | Ubah permintaan bundle menjadi ruas berurutan. Perjalanan 1 kota pulang pergi sama dengan 2 ruas. |
| `bundles/visit-time.ts` | `visitTime` | Jam kunjungan wisata pada satu tanggal, dalam jam lokal kotanya (Docs/ERD.md, aturan 15). |
| `catalog/attraction-results.ts` | `AttractionRow`, `isClosedOn`, `toAttractionResults` | Ubah baris tempat wisata menjadi hasil pencarian: buka di tanggal itu, termurah dulu. |
| `catalog/attractions.ts` | `AttractionSearch`, `searchAttractions` | Cari tempat wisata yang buka pada satu tanggal (Docs/API.md, endpoint 6). |
| `catalog/cities.ts` | `listCities` | Daftar kota yang bisa dipilih, beserta pulau, zona waktu, dan koordinatnya. |
| `catalog/held-seats.ts` | `SeatHold`, `countHeldSeats` | Hitung kursi yang sedang ditahan pilihan perbaikan (Docs/ERD.md, aturan 7). |
| `catalog/hotels.ts` | `HotelSearch`, `searchHotels` | Cari kamar hotel yang tersedia di semua malam menginap (Docs/API.md, endpoint 5). |
| `catalog/room-results.ts` | `RoomRow`, `toRoomResults` | Ubah baris kamar menjadi hasil pencarian: tersedia setiap malam, termurah dulu. |
| `catalog/time-window.ts` | `TimeWindow`, `isInTimeWindow` | Cek apakah jam berangkat masuk rentang pagi, siang sampai sore, atau malam (kontrak timeWindow). |
| `catalog/transport-results.ts` | `TransportRow`, `toTransportResults` | Ubah baris keberangkatan menjadi hasil pencarian: kursi cukup, termurah dulu. |
| `catalog/transports.ts` | `TransportSearch`, `searchTransports` | Cari kereta, bus, dan pesawat pada satu tanggal (Docs/API.md, endpoint 4). |
| `catalog/wib.ts` | `toLocal`, `fromLocal`, `offsetOf`, `zoneName`, `toWib`, `fromWib` | Tulis dan baca waktu dalam jam lokal kota: WIB, WITA, atau WIT, dengan akhiran zonanya sesuai Docs/API.md. |
| `clock.ts` | `demoNow`, `serverNow`, `isUuid` | Waktu acuan demo (DEMO_NOW), jam server, dan validator UUID bersama. |
| `demo/disrupt-plan.ts` | `disruptPlan` | Simulasikan gangguan pada transportasi rencana ACTIVE lalu tandai pesanan terdampak (Docs/API.md, endpoint 19). |
| `demo/reset-demo.ts` | `resetDemo` | Hapus rencana akun ini, kembalikan stok dan saldo, lalu buat ulang rencana contoh (Docs/API.md, endpoint 20). |
| `errors.ts` | `AppError` | Exception yang boleh dilihat pengguna. Route mengubahnya menjadi jawaban error sesuai Docs/API.md. |
| `guard/mark-affected.ts` | `GuardItem`, `GuardDisruption`, `ItemMark`, `markAffected` | Tandai pesanan yang terganggu dan ikut terdampak, beserta alasannya (Docs/ERD.md, aturan 2-4). |
| `index.ts` | – | Logika bisnis (pencarian, harga, aturan kelayakan, penyusun bundle, rencana, pembayaran). |
| `payments/approve-repair.ts` | `approveRepair` | Setujui satu pilihan perbaikan dengan PIN dan terapkan seluruh perubahannya dalam satu transaksi (Docs/API.md, endpoint 14; Docs/ERD.md, aturan 8). |
| `payments/balance.ts` | `takeBalance` | Kurangi saldo simulasi secara bersyarat di dalam transaksi pembayaran atau perbaikan. |
| `payments/booking-code.ts` | `bookingCode` | Kode pesanan simulasi, mis. "TWX7K2". |
| `payments/check-passengers.ts` | `checkPassengers` | Pastikan data penumpang sesuai jumlah orang dan usia anak yang dipakai menghitung harga. |
| `payments/pay-plan.ts` | `PayRequest`, `payPlan` | Setujui dan bayar satu rencana dari saldo simulasi (Docs/API.md, endpoint 12; ARCHITECTURE.md bagian 7). |
| `payments/profile.ts` | `getProfile` | Nama dan saldo pengguna (Docs/API.md, endpoint 2). |
| `payments/refund-plan.ts` | `refundPlan` | Batalkan pesanan yang terganggu saja dan kembalikan dananya 100% dengan PIN (Docs/API.md, endpoint 16; Docs/ERD.md, aturan 9). |
| `payments/reject-repairs.ts` | `rejectRepairs` | Tolak semua pilihan perbaikan yang ditawarkan tanpa mengubah pesanan rencana (Docs/API.md, endpoint 15). |
| `payments/stock.ts` | `Tx`, `currentPrice`, `takeStock`, `returnStock` | Harga katalog terbaru dan pengurangan stok satu pesanan, di dalam transaksi pembayaran (Docs/ERD.md, aturan 7 dan 11). |
| `payments/verify-pin.ts` | `verifyPin` | Cek PIN; 3 kali salah terkunci 15 menit (SPEC.md bagian 4). Dipakai sebelum setiap persetujuan. |
| `plans/create-plan.ts` | `PlanRequest`, `createPlan` | Simpan pilihan pengguna sendiri sebagai rencana DRAFT (Docs/API.md, endpoint 8). |
| `plans/delete-plan.ts` | `deletePlan` | Hapus draf atau perjalanan yang sudah selesai (Docs/API.md, endpoint 21). Saldo dan stok tidak berubah. |
| `plans/find-selection.ts` | `PlanItemInput`, `PlanTrip`, `SelectedLeg`, `findSelection` | Cari pesanan yang dipilih pengguna di katalog, lalu tempatkan di ruasnya. Tidak menyimpan apa pun. |
| `plans/get-plan.ts` | `planInclude`, `PlanRow`, `findPlan`, `getPlan` | Baca satu rencana milik pengguna (Docs/API.md, endpoint 10). |
| `plans/is-finished.ts` | `isFinished` | Perjalanan yang sudah dibayar dianggap selesai sehari setelah tanggal pulang. Draf tidak pernah selesai. |
| `plans/list-plans.ts` | `listPlans` | Ringkasan semua rencana milik pengguna, terbaru dulu (Docs/API.md, endpoint 9). |
| `plans/plan-items.ts` | `toPlanItems` | Periksa jadwal pilihan pengguna, lalu ubah menjadi baris plan_items (Docs/ERD.md, plan_items dan aturan 15). |
| `plans/plan-legs.ts` | `PlanLeg`, `roundTripLegs`, `planLegs` | Ruas perjalanan satu rencana: pulang pergi untuk 1 kota, atau dibaca dari urutan transportasinya untuk beberapa kota. |
| `plans/sort-items.ts` | `sortItems` | Urutkan pesanan seperti dijalani: hotel dan wisata tampil setelah transportasi yang mengantar ke kotanya. |
| `plans/to-plan.ts` | `toPlan` | Ubah rencana dari database menjadi bentuk Plan di API (Docs/API.md, "Bentuk Plan"). |
| `plans/update-plan.ts` | `updatePlan` | Ganti seluruh pesanan pada rencana yang belum dibayar (Docs/API.md, endpoint 11). |
| `pricing/people.ts` | `countPayingPeople` | Hitung orang yang membayar dan mendapat kursi (Docs/ERD.md, aturan 1). |
| `pricing/rooms.ts` | `countRooms` | Hitung jumlah kamar dari jumlah orang dan kapasitas kamar. |
| `pricing/totals.ts` | `planTotal`, `priceDiff` | Total rencana dan selisih biaya perbaikan (Docs/ERD.md, plans dan aturan 5). |
| `repairs/create-repairs.ts` | `RepairRequest`, `createRepairs` | Susun 1 rekomendasi dan sampai 2 alternatif untuk rencana yang terganggu (Docs/API.md, endpoint 13). |
| `repairs/find-replacements.ts` | `ReplacementSearch`, `findReplacements`, `findChosenReplacement` | Cari transportasi pengganti di katalog (Docs/ERD.md, aturan 7 dan 10). Tidak menyimpan apa pun. |
| `repairs/pick-options.ts` | `PickedOption`, `pickOptions` | Pilih sampai 3 perbaikan dari semua yang layak, lalu tentukan rekomendasinya (Docs/ERD.md, aturan 13). |
| `repairs/repair-candidate.ts` | `RepairItem`, `RepairTrip`, `RepairContext`, `RepairChangeDraft`, `RepairCandidate`, `arrivesAtNight`, `buildCandidate` | Sesuaikan hotel dan wisata dengan satu transportasi pengganti, lalu hitung selisih biayanya (Docs/ERD.md, aturan 5, 6, 15). |
| `repairs/repair-options.ts` | `repairOptionInclude`, `RepairOptionRow`, `toRepairOptions` | Ubah pilihan perbaikan dari database menjadi bentuk API, termasuk teks sebelum dan sesudah (Docs/API.md). |
| `repairs/repair-reason.ts` | `repairReason` | Alasan singkat tiap pilihan perbaikan, siap ditampilkan ke pengguna. |
| `repairs/save-options.ts` | `saveOptions` | Simpan pilihan perbaikan dan tahan kursinya 15 menit; pilihan lama dibatalkan (Docs/ERD.md, aturan 7). |

## packages/db/data

| File | Isi | Kegunaan |
|---|---|---|
| `attractions.ts` | `attractions` | Tempat wisata di 19 kota. Nama tempatnya asli; harga adalah contoh, dan jam buka (jam lokal) mendekati aslinya. |
| `cities.ts` | `cities` | 19 kota tujuan besar di Indonesia, beserta pulau, zona waktu, dan koordinat pusat kotanya. |
| `demo-routes.ts` | `FIRST_DATE`, `DAYS`, `routes` | Rentang tanggal katalog dan lima rute demo dari Jakarta. Operatornya fiktif dan jadwalnya tidak boleh berubah: |
| `flights.ts` | `airlines`, `flights` | Rute pesawat langsung antar 19 kota dan maskapainya, menurut halaman bandara di Wikipedia (Januari 2027). |
| `hotels.ts` | `hotels` | Hotel di 19 kota. Nama dan lokasi hotel di bagian kedua asli; harga, rating, kamar, dan fasilitasnya contoh. |
| `services.ts` | `Stop`, `Service`, `services` | Kereta, bus, dan travel antarkota beserta kota yang dilalui. Setiap pasangan stasiun di `stops` bisa dipesan. |
| `stations.ts` | `Station`, `stations` | Stasiun, bandara, dan terminal beserta koordinatnya. Nama dan koordinat bandara dari Wikipedia (daftar sumber di Docs/ERD.md). |

## packages/db/scripts

| File | Isi | Kegunaan |
|---|---|---|
| `departures.ts` | `Departure`, `cityOf`, `dailyDepartures` | Susun keberangkatan harian dari data induk: rute demo, penerbangan, serta kereta dan bus dengan perhentian. |
| `generate.ts` | `TEMPLATE_DAYS`, `JANUARY_DAYS`, `generateCatalog` | Kembangkan template jadwal 7 hari ke seluruh rentang katalog (bawaan 90 hari, atau 31 hari s.d. 31 Januari). Tanpa angka acak. |
| `seed-catalog.ts` | `addCatalog`, `fillNewColumns` | Tulis katalog ke database. Baris yang sudah ada tidak ditimpa, supaya stok, harga, dan rencana pengguna tetap. |
| `seed.ts` | – | Isi database dengan katalog, dan akun demo kalau databasenya masih kosong. Jalankan: npm run db:seed |

## packages/db/src

| File | Isi | Kegunaan |
|---|---|---|
| `index.ts` | `db` | Satu instance saja, supaya hot reload Next.js tidak terus membuka koneksi baru. |
| `sample-plan.ts` | `DEMO_BALANCE`, `DEMO_FAMILIES`, `sampleFamilyFor`, `createSamplePlan` | Pembuat rencana contoh aktif untuk akun demo, dipakai bersama oleh seed dan reset demo. |

## packages/evals/scenarios

| File | Isi | Kegunaan |
|---|---|---|
| `disruption.ts` | `disruptionScenarios` | Lima skenario uji gangguan dan perbaikan rencana (SPEC.md bagian 6, nomor 6–10). |
| `index.ts` | `planningScenarios`, `disruptionScenarios`, `multiCityScenarios`, `securityCases`, `allScenarios` | Daftar lengkap 10 skenario uji agen, 2 skenario tambahan beberapa kota, dan 4 kasus keamanan. |
| `multi-city.ts` | `multiCityScenarios` | Dua skenario tambahan untuk perjalanan beberapa kota (SPEC.md bagian 2), di luar 10 skenario target PRD. |
| `planning.ts` | `planningScenarios` | Lima skenario uji perencanaan bundle (SPEC.md bagian 6, nomor 1–5). |
| `security.ts` | `securityCases` | Empat kasus keamanan agen yang wajib selalu lulus (SPEC.md bagian 6). |
| `types.ts` | `DbMutation`, `ScenarioTurn`, `ExpectedItem`, `ExpectedItemStatus`, `ExpectedRepairOption`, `EvalScenario`, `SecurityCase` | Bentuk data skenario uji agen dan kasus keamanan (SPEC.md bagian 6). |

## packages/evals/src

| File | Isi | Kegunaan |
|---|---|---|
| `checks.ts` | `ToolCallRecord`, `TurnTrace`, `EvalRunData`, `CheckResult`, `extractRupiahNumbers`, `findFabricatedClocks`, `collectAllowedNumbers`, `findFabricatedRupiah`, `evaluateScenario`, `evaluateSecurity` | Pemeriksa otomatis hasil evaluasi agen: total, item, status, tool, keamanan, dan angka bukan dari tool. |
| `db-fixtures.ts` | `getDemoUsers`, `getBalance`, `createTempDraftP1Plan`, `createTempActiveRinaPlan`, `withPriceOverride`, `withSeatsOverride`, `withHotelDescriptionOverride`, `getJakartaJogjaOutboundIds`, `cleanupTempArtifacts` | Fixture database terisolasi untuk evaluasi agen, selalu memulihkan data katalog dan menghapus data sementara. |
| `run.ts` | – | Runner CLI evaluasi agen (npm run eval) ke database evaluasi & Gemini, lalu menyimpan ringkasan hasil. |
