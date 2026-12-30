# Peta kode

Dibuat oleh `npm run map`, jangan diedit dengan tangan. Cari di sini sebelum menambah komponen, hook, atau fungsi ([RULE.md](../RULE.md) bagian 4).

- **Isi:** nama yang diekspor file itu.
- **Kegunaan:** baris pertama komentar di tingkat atas file.

## apps/web/app

| File | Isi | Kegunaan |
|---|---|---|
| `api/attractions/route.ts` | `GET` | – |
| `api/auth/[...all]/route.ts` | `GET`, `POST` | – |
| `api/chat/route.ts` | `maxDuration`, `POST` | Kirim pesan ke agen dan jawab dengan stream AI SDK (Docs/API.md, endpoint 17). |
| `api/chats/[chatId]/route.ts` | `GET` | Muat riwayat percakapan milik pengguna (Docs/API.md, endpoint 18). |
| `api/cities/route.ts` | `GET` | – |
| `api/health/route.ts` | `GET` | – |
| `api/hotels/route.ts` | `GET` | – |
| `api/me/route.ts` | `GET` | – |
| `api/plans/[planId]/pay/route.ts` | `POST` | – |
| `api/plans/[planId]/route.ts` | `GET`, `PUT` | – |
| `api/plans/bundle/route.ts` | `POST` | – |
| `api/plans/route.ts` | `GET`, `POST` | – |
| `api/transports/route.ts` | `GET` | – |
| `layout.tsx` | `metadata`, `viewport`, `RootLayout` | Root layout Next.js 16 memuat tipografi Plus Jakarta Sans & JetBrains Mono serta AppShell. |
| `login/page.tsx` | `LoginPage` | Halaman Masuk untuk memilih atau login dengan akun demo TRAVELWAEEE. |
| `page.tsx` | `Home` | Halaman beranda TRAVELWAEEE. |
| `plan/new/page.tsx` | `NewPlanPage` | Halaman Buat Rencana untuk menyusun 1 bundle perjalanan keluarga bersama agen AI. |
| `search/page.tsx` | `SearchPage` | Halaman Cari dan Pesan katalog transportasi, hotel, dan tempat wisata tanpa AI. |
| `trips/[planId]/confirm/page.tsx` | `ConfirmPage` | Halaman Konfirmasi & PIN untuk pembayaran bundle, perubahan perbaikan, dan refund. |
| `trips/[planId]/page.tsx` | `TripDetailPage` | Halaman detail satu rencana perjalanan beserta status penjagaan dan simulasi gangguan. |
| `trips/[planId]/repair/page.tsx` | `RepairPage` | Halaman Perbaikan rencana untuk meninjau dampak gangguan dan membandingkan opsi pengganti. |
| `trips/page.tsx` | `TripsPage` | Halaman daftar Perjalanan Saya. |

## apps/web/components

| File | Isi | Kegunaan |
|---|---|---|
| `auth/auth-required-card.tsx` | `AuthRequiredCard` | Kartu permintaan login yang dipakai bersama pada halaman yang memerlukan sesi akun demo. |
| `auth/demo-login-view.tsx` | `DemoLoginView` | Halaman Masuk Akun Demo terhubung langsung ke Better Auth (/api/auth/sign-in/email) dan profil backend. |
| `chat/agent-chat-panel.tsx` | `PromptChip`, `StarterCard`, `AgentChatPanel` | Percakapan agen AI dengan streaming langkah kerja tool nyata dari POST /api/chat dan kartu mulai cepat. |
| `confirm/confirm-receipt-card.tsx` | `ConfirmReceiptCard` | Kartu tanda terima setelah pembayaran, perbaikan, atau refund disetujui dengan PIN. |
| `confirm/confirm-summary-sections.tsx` | `ConfirmSummarySections` | Bagian rincian konfirmasi untuk pembayaran bundle, perbandingan perbaikan sebelum/sesudah, dan refund 100%. |
| `confirm/confirm-view.tsx` | `ConfirmView` | Halaman Konfirmasi & PIN dengan guard status rencana, hitung mundur tahan kursi 15 menit, dan persetujuan nyata. |
| `home/home-hero.tsx` | `HomeHero` | Beranda TRAVELWAEEE terhubung langsung ke API sesi, kota, rencana, dan simulasi gangguan backend. |
| `layout/account-switcher-modal.tsx` | `AccountSwitcherModal` | Modal ganti akun demo, tampilkan saldo dari GET /api/me, ulang simulasi, dan keluar sesi. |
| `layout/app-shell.tsx` | `AppShell` | Shell aplikasi bersih dengan sesi Better Auth nyata, saldo dari GET /api/me, dan label simulasi selalu terlihat. |
| `plan/bundle-preview-card.tsx` | `BundlePreviewCard` | Manifes 1 bundle berdimensi dengan fitur tukar leg langsung lewat PUT /api/plans/:planId dan katalog nyata. |
| `plan/plan-builder-view.tsx` | `PlanBuilderView` | Ruang kerja Buat Rencana dengan sinkronisasi chatId di URL, pengalih draf, dan form bundle cepat. |
| `plan/quick-bundle-form.tsx` | `QuickBundleForm` | Formulir penyusun cepat 1 bundle yang langsung memanggil POST /api/plans/bundle beserta saran saat budget kurang. |
| `repair/repair-option-card.tsx` | `RepairOptionCard` | Kartu satu pilihan perbaikan berdimensi dengan bilah perbandingan budget dan pratinjau hover peta. |
| `repair/repair-workspace.tsx` | `RepairWorkspace` | Ruang kerja Perbaikan terhubung langsung ke POST /api/plans/:planId/repairs, /reject, dan POST /api/chat. |
| `search/catalog-results.tsx` | `CatalogResults` | Daftar kartu hasil pencarian katalog transportasi, hotel, dan tempat wisata dengan status muat, kosong, dan galat. |
| `search/manual-search-view.tsx` | `ManualSearchView` | Halaman Cari & Pesan terhubung langsung ke katalog backend (pergi/pulang, hotel, wisata) dengan usia anak nyata. |
| `search/search-basket-panel.tsx` | `SearchBasketPanel` | Panel keranjang pilihan manual (desktop sticky & dok mengambang mobile) beserta cek kecocokan jadwal. |
| `trip/disruption-simulator-panel.tsx` | `DisruptionSimulatorPanel` | Panel simulasi gangguan terhubung langsung ke POST /api/demo/disrupt. |
| `trip/java-corridor-map.tsx` | `JavaCorridorMap` | Peta geografis asli Pulau Jawa interaktif: hover/klik hub, animasi rute, fokus zoom, dan pratinjau opsi perbaikan. |
| `trip/ticket-pass-modal.tsx` | `TicketPassModal` | Modal E-Ticket / Boarding Pass digital dengan kode QR deterministik, rincian penumpang, dan status penjagaan. |
| `trip/trip-detail-view.tsx` | `TripDetailView` | Detail satu rencana perjalanan dari GET /api/plans/:planId lengkap dengan peta, urutan tiket, dan simulasi gangguan. |
| `trip/trip-list-view.tsx` | `TripListView` | Daftar Perjalanan Saya terhubung langsung ke GET /api/plans dengan status muat, kosong, dan galat. |
| `trip/trip-timeline-card.tsx` | `TripTimelineCard` | Garis waktu pesanan terhubung dengan klik-langsung untuk membuka E-Ticket digital dan QR booking. |
| `ui/alert.tsx` | `AlertTone`, `Alert` | Kotak pemberitahuan semantik datar dan tenang untuk peringatan maupun ringkasan status. |
| `ui/badge.tsx` | `badgeVariants`, `Badge` | Penanda status ringkas dan terdesaturasi dengan pasangan titik/ikon serta teks. |
| `ui/button.tsx` | `buttonVariants`, `Button` | Tombol taktil berdimensi (cahaya atas + bayangan + umpan balik tekan scale 0.98) berbasis pola shadcn/ui. |
| `ui/card.tsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Kartu permukaan berlapis dengan highlight tepi atas dan bayangan ambient halus. |
| `ui/dialog.tsx` | `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogClose`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription` | Primitif dialog aksesibel berbasis Radix UI (shadcn/ui) dengan gaya visual Lunar-Earthrise. |
| `ui/icons.tsx` | `OrbitShieldIcon`, `SparklesIcon`, `CompassIcon`, `SearchIcon`, `TrainIcon`, `BusIcon`, `PlaneIcon`, `HotelIcon`, `TicketIcon`, `ShieldCheckIcon`, `AlertTriangleIcon`, `CheckCircleIcon`, `XCircleIcon`, `ClockIcon`, `WalletIcon`, `UsersIcon`, `LockIcon`, `ArrowRightIcon`, `ArrowLeftIcon`, `SendIcon`, `RefreshIcon`, `MapPinIcon`, `CalendarIcon`, `LinkChainIcon`, `StarIcon`, `HomeIcon`, `LogOutIcon`, `WrenchIcon`, `HistoryIcon`, `CloseIcon`, `PlusIcon`, `TrashIcon` | Kumpulan ikon vektor konsisten (stroke 1.75) agar antarmuka tidak memakai emoji. |
| `ui/input.tsx` | `Label`, `Input`, `InputField`, `SelectField`, `TextareaField` | Kontrol masukan cekung (inset shadow) berbasis primitif shadcn/ui dengan label ringkas dan galat aksesibel. |
| `ui/modal.tsx` | `Modal` | Modal overlay aksesibel di atas Dialog Radix UI (shadcn/ui) dengan API prop kompatibel. |
| `ui/pin-input.tsx` | `PinInput` | Input PIN 6 kotak taktil yang mendukung pengetikan, tempel, dan tombol isi cepat PIN demo. |
| `ui/progress-ring.tsx` | `ProgressRing` | Cincin progres melingkar bergaya Promptly dengan angka tabular untuk status kesiapan dan budget. |
| `ui/skeleton.tsx` | `Skeleton` | Kerangka muat sementara dengan permukaan kawah halus tanpa lompatan tata letak. |
| `ui/tabs.tsx` | `TabOption`, `Tabs` | Tab tersegmentasi berdimensi berbasis Radix UI Tabs (shadcn/ui) dengan navigasi keyboard WAI-ARIA. |

## apps/web/hooks

| File | Isi | Kegunaan |
|---|---|---|
| `use-agent-chat.ts` | `UseAgentChatOptions`, `UseAgentChatResult`, `useAgentChat` | Hook percakapan streaming agen berbasis useChat (@ai-sdk/react) untuk POST /api/chat dan GET /api/chats/:chatId. |
| `use-catalog-search.ts` | `CatalogSearchParams`, `ResourceSlice`, `UseCatalogSearchResult`, `useCatalogSearch` | Hook pencarian katalog transportasi (pergi/pulang), hotel, dan tempat wisata langsung ke API backend nyata. |
| `use-plan.ts` | `UsePlanResult`, `usePlan` | Hook pengambilan detail satu rencana perjalanan dari GET /api/plans/:planId. |
| `use-session.ts` | `useSession` | Hook akses sesi autentikasi, profil saldo, daftar kota, dan ringkasan rencana dari API nyata. |

## apps/web/lib

| File | Isi | Kegunaan |
|---|---|---|
| `api-client.ts` | `City`, `PlanSummary`, `PlanRef`, `ChatHistory`, `BundleRequest`, `CreatePlanRequest`, `UpdatePlanRequest`, `PayPlanRequest`, `RepairPlanRequest`, `PinRequest`, `DisruptRequest`, `ClientErrorCode`, `errorCodeMessage`, `ApiClientError`, `isApiClientError`, `isEndpointUnavailable`, `isUnauthorizedError`, `getHealth`, `getMe`, `getCities`, `getTransports`, `getHotels`, `getAttractions`, `createBundlePlan`, `createManualPlan`, `getPlans`, `getPlan`, `updatePlan`, `payPlan`, `createPlanRepairs`, `approveRepairOption`, `rejectPlanRepairs`, `refundPlanItem`, `getChatHistory`, `triggerDemoDisrupt`, `resetDemo` | Klien HTTP terketik untuk seluruh endpoint JSON TRAVELWAEEE sesuai Docs/API.md dan @buywaee/contracts. |
| `api-route.ts` | `ok`, `withErrors`, `readQuery`, `readBody` | Bentuk jawaban, pembaca query dan isi request, dan middleware error untuk semua route (Docs/API.md, aturan umum). |
| `artwork.ts` | `ARTWORK`, `HubMeta`, `JAVA_HUBS`, `getHubMeta` | Aset peta Pulau Jawa gelap asli (Esri Dark Gray) dan koordinat proyeksi Web Mercator 6 kota. |
| `auth-client.ts` | `authClient`, `AuthSessionUser`, `formatAuthErrorMessage`, `readAuthSession`, `signInWithEmail`, `signOutSession` | Klien Better Auth sisi browser untuk login akun demo, baca sesi, dan logout lewat /api/auth. |
| `auth.ts` | `auth` | – |
| `chat-stream.ts` | `AgentStep`, `BudgetErrorInfo`, `ChatTurn`, `StreamHandlers`, `toolStepLabel`, `extractBudgetError`, `parseSseEventLine`, `applySseChunk`, `consumeAgentStream`, `createAgentChatFetch`, `extractLastUserText`, `sendChatStream`, `uiMessagesToChatTurns` | Klien, utilitas transport useChat, dan parser SSE streaming untuk POST /api/chat (AI SDK 7 UIMessageStream + data-plan). |
| `demo-accounts.ts` | `DemoAccountMeta`, `DEMO_PASSWORD`, `DEMO_PIN`, `DEMO_ACCOUNTS`, `findDemoAccountByEmail`, `findDemoAccountByName` | Daftar kredensial publik akun demo hasil seed untuk tombol masuk cepat dan petunjuk PIN juri (SPEC.md bagian 5). |
| `format.ts` | `BadgeTone`, `formatRupiah`, `formatPriceDiff`, `formatDateId`, `formatDateRange`, `formatTimeWib`, `formatShortDateTime`, `formatDuration`, `countBillablePeople`, `formatCountdown`, `planStatusMeta`, `itemStatusMeta`, `repairLabelMeta`, `travelModeLabel`, `actorLabel` | Fungsi format rupiah, tanggal WIB, durasi, dan label kontrak untuk seluruh halaman web. |
| `search-helpers.ts` | `PlanItemInput`, `SearchBasketEntry`, `parseChildAges`, `nextDateIso`, `clampEndDate`, `defaultVisitDate`, `resolveTransportLegQuery`, `detectManualScheduleIssue` | Fungsi bantu murni untuk pencarian manual: parsing usia anak, arah pergi/pulang, dan cek jadwal cepat. |
| `session-context.tsx` | `ResourceStatus`, `SessionContextValue`, `SessionContext`, `SessionProvider` | Penyedia sesi autentikasi Better Auth serta profil, daftar kota, dan ringkasan rencana dari API backend nyata. |
| `session.ts` | `withSession` | Pembungkus route yang butuh login: userId hanya berasal dari sesi, dan error ikut ditangani. |
| `utils.ts` | `cn` | Utilitas penggabungan kelas Tailwind standar shadcn/ui (clsx + tailwind-merge). |

## packages/agent/src

| File | Isi | Kegunaan |
|---|---|---|
| `chat.ts` | – | Coba agen di terminal dengan Gemini sungguhan: npm run agent:chat -- "pertanyaan" |
| `chats.ts` | `getChat`, `sendChatMessage` | Muat riwayat percakapan dan jalankan giliran agen dengan penyimpanan ke tabel chats (Docs/API.md, endpoint 17–18). |
| `llm/gemini.ts` | `createGemini` | – |
| `plan-data.ts` | `withPlanData` | Sisipkan data-plan ke stream setelah tool berhasil menyimpan rencana, supaya halaman mengambil ulang isinya. |
| `prompts/index.ts` | `ACTIVE_PROMPT_VERSION`, `buildSystemPrompt` | Susun system prompt aktif beserta tanggal acuan dan planId yang sedang dibahas. |
| `prompts/v1.ts` | `PROMPT_VERSION`, `SYSTEM_PROMPT_V1` | System prompt v1 untuk menyusun dan mengubah bundle (SPEC.md bagian 1, 2, dan 5). |
| `prompts/v2.ts` | `PROMPT_VERSION`, `SYSTEM_PROMPT_V2` | System prompt v2 untuk perencanaan bundle dan penanganan gangguan/perbaikan (SPEC.md bagian 1, 2, 4, dan 5). |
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
| `account.ts` | `healthSchema`, `Health`, `meSchema`, `Me` | – |
| `catalog.ts` | `citySchema`, `citiesSchema`, `transportQuerySchema`, `transportSchema`, `transportsSchema`, `Transport`, `hotelQuerySchema`, `roomSchema`, `roomsSchema`, `Room`, `attractionQuerySchema`, `attractionSchema`, `attractionsSchema`, `Attraction` | – |
| `chat.ts` | `chatRequestSchema`, `chatSchema` | Bentuk pesan mengikuti UIMessage milik AI SDK, jadi tidak dirinci di kontrak |
| `demo.ts` | `disruptRequestSchema` | – |
| `endpoints.ts` | `Endpoint`, `endpoints` | Urutannya sama dengan tabel di Docs/API.md; openapi.yml dibuat dari daftar ini |
| `fields.ts` | `idSchema`, `dateSchema`, `dateTimeSchema`, `clockSchema`, `rupiahSchema`, `pinSchema`, `travelModeSchema`, `adultsSchema`, `childAgesSchema`, `peopleSchema` | Jenis kolom yang dipakai lintas endpoint. Teks di .describe() ikut ke openapi.yml dan ke model. |
| `openapi.ts` | `buildOpenApi` | Buang bawaan konverter yang tidak berguna di OpenAPI; `$id` bahkan mengubah arah `$ref` |
| `plan.ts` | `planStatusSchema`, `itemTypeSchema`, `itemStatusSchema`, `planItemSchema`, `PlanItem`, `passengerSchema`, `planEventSchema`, `planSchema`, `Plan`, `planSummarySchema`, `planSummariesSchema`, `planItemInputSchema`, `bundleRequestSchema`, `createPlanRequestSchema`, `updatePlanRequestSchema`, `payRequestSchema`, `budgetNotMetSchema`, `planRefSchema` | – |
| `repair.ts` | `disruptionTypeSchema`, `disruptionSchema`, `repairChangeSchema`, `repairOptionSchema`, `RepairOption`, `repairRequestSchema`, `pinRequestSchema` | Dipakai endpoint yang membayar atau membatalkan: setujui perbaikan dan refund |
| `response.ts` | `apiSuccessSchema`, `errorStatus`, `ErrorCode`, `errorCodeSchema`, `apiErrorSchema`, `ApiError` | Semua endpoint menjawab { status, message, data } (Docs/API.md), kecuali stream pesan agen. |
| `tools.ts` | `toolInputSchemas`, `ToolName` | Masukan 8 tool agen, memakai skema yang sama dengan endpoint setaranya. |

## packages/core/src

| File | Isi | Kegunaan |
|---|---|---|
| `bundles/budget-suggestions.ts` | `PricedChange`, `budgetSuggestions` | Pilih dan tulis saran saat budget tidak cukup, dari perubahan yang totalnya sudah dihitung. |
| `bundles/bundle-items.ts` | `BundleTrip`, `toBundleItems` | Ubah bundle terpilih menjadi pesanan rencana, semuanya bergantung pada transportasi pergi (Docs/ERD.md, plan_items). |
| `bundles/cheapest-bundle.ts` | `BundleOptions`, `Bundle`, `pickCheapestBundle` | Pilih kombinasi termurah yang jadwalnya cocok (Docs/ERD.md, aturan 12). Budget diperiksa pemanggilnya. |
| `bundles/create-bundle.ts` | `BundleRequest`, `createBundle` | Susun 1 bundle termurah yang masuk budget dan simpan sebagai rencana DRAFT (Docs/API.md, endpoint 7). |
| `bundles/date-range.ts` | `dateRange`, `addDays`, `weekdayName` | Hitung dan tulis tanggal YYYY-MM-DD dalam bahasa Indonesia, mis. "5–7 Februari" atau "30 Januari–2 Februari". |
| `bundles/find-bundle.ts` | `BundleSearch`, `BundleResult`, `findBundle` | Cari bahan bundle di katalog lalu pilih yang termurah, tanpa melihat budget dan tanpa menyimpan apa pun. |
| `bundles/plan-title.ts` | `planTitle` | Judul rencana dari kota dan tanggalnya, mis. "Jakarta–Yogyakarta, 5–7 Februari". |
| `bundles/schedule.ts` | `Schedule`, `ScheduleClash`, `checkSchedule` | Periksa apakah jadwal pesanan dalam satu rencana cocok, beserta alasan tiap bentrok (Docs/ERD.md, aturan 15). |
| `bundles/suggest-changes.ts` | `suggestChanges` | Hitung total tiap perubahan dari katalog, lalu jadikan saran budget (SPEC.md bagian 2). Tidak menyimpan apa pun. |
| `bundles/trip-changes.ts` | `TripChange`, `tripChanges` | Perubahan kecil pada permintaan bundle yang mungkin menurunkan totalnya. Belum dicek ke katalog. |
| `bundles/visit-time.ts` | `visitTime` | Jam kunjungan wisata pada satu tanggal WIB (Docs/ERD.md, aturan 15). |
| `catalog/attraction-results.ts` | `AttractionRow`, `isClosedOn`, `toAttractionResults` | Ubah baris tempat wisata menjadi hasil pencarian: buka di tanggal itu, termurah dulu. |
| `catalog/attractions.ts` | `AttractionSearch`, `searchAttractions` | Cari tempat wisata yang buka pada satu tanggal (Docs/API.md, endpoint 6). |
| `catalog/cities.ts` | `listCities` | Daftar kota yang bisa dipilih. |
| `catalog/held-seats.ts` | `SeatHold`, `countHeldSeats` | Hitung kursi yang sedang ditahan pilihan perbaikan (Docs/ERD.md, aturan 7). |
| `catalog/hotels.ts` | `HotelSearch`, `searchHotels` | Cari kamar hotel yang tersedia di semua malam menginap (Docs/API.md, endpoint 5). |
| `catalog/room-results.ts` | `RoomRow`, `toRoomResults` | Ubah baris kamar menjadi hasil pencarian: tersedia setiap malam, termurah dulu. |
| `catalog/transport-results.ts` | `TransportRow`, `toTransportResults` | Ubah baris keberangkatan menjadi hasil pencarian: kursi cukup, termurah dulu. |
| `catalog/transports.ts` | `TransportSearch`, `searchTransports` | Cari kereta, bus, dan pesawat pada satu tanggal (Docs/API.md, endpoint 4). |
| `catalog/wib.ts` | `toWib`, `fromWib` | Tulis waktu dalam WIB dengan akhiran +07:00, sesuai Docs/API.md. |
| `errors.ts` | `AppError` | Exception yang boleh dilihat pengguna. Route mengubahnya menjadi jawaban error sesuai Docs/API.md. |
| `guard/mark-affected.ts` | `GuardItem`, `GuardDisruption`, `ItemMark`, `markAffected` | Tandai pesanan yang terganggu dan ikut terdampak, beserta alasannya (Docs/ERD.md, aturan 2-4). |
| `index.ts` | – | Logika bisnis (pencarian, harga, aturan kelayakan, penyusun bundle, rencana, pembayaran). |
| `payments/booking-code.ts` | `bookingCode` | Kode pesanan simulasi, mis. "TWX7K2". |
| `payments/check-passengers.ts` | `checkPassengers` | Pastikan data penumpang sesuai jumlah orang dan usia anak yang dipakai menghitung harga. |
| `payments/pay-plan.ts` | `PayRequest`, `payPlan` | Setujui dan bayar satu rencana dari saldo simulasi (Docs/API.md, endpoint 12; ARCHITECTURE.md bagian 7). |
| `payments/profile.ts` | `getProfile` | Nama dan saldo pengguna (Docs/API.md, endpoint 2). |
| `payments/stock.ts` | `Tx`, `currentPrice`, `takeStock` | Harga katalog terbaru dan pengurangan stok satu pesanan, di dalam transaksi pembayaran (Docs/ERD.md, aturan 7 dan 11). |
| `payments/verify-pin.ts` | `verifyPin` | Cek PIN; 3 kali salah terkunci 15 menit (SPEC.md bagian 4). Dipakai sebelum setiap persetujuan. |
| `plans/create-plan.ts` | `PlanRequest`, `createPlan` | Simpan pilihan pengguna sendiri sebagai rencana DRAFT (Docs/API.md, endpoint 8). |
| `plans/find-selection.ts` | `PlanItemInput`, `PlanTrip`, `Selection`, `findSelection` | Cari pesanan yang dipilih pengguna di katalog, beserta ketersediaannya. Tidak menyimpan apa pun. |
| `plans/get-plan.ts` | `planInclude`, `PlanRow`, `findPlan`, `getPlan` | Baca satu rencana milik pengguna (Docs/API.md, endpoint 10). |
| `plans/list-plans.ts` | `listPlans` | Ringkasan semua rencana milik pengguna, terbaru dulu (Docs/API.md, endpoint 9). |
| `plans/plan-items.ts` | `toPlanItems` | Periksa jadwal pilihan pengguna, lalu ubah menjadi baris plan_items (Docs/ERD.md, plan_items dan aturan 15). |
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
| `catalog.ts` | `FIRST_DATE`, `DAYS`, `cities`, `stations`, `routes`, `hotels`, `attractions` | Data induk katalog sintetis. Harga, operator, dan hotel fiktif; nama stasiun, bandara, |

## packages/db/scripts

| File | Isi | Kegunaan |
|---|---|---|
| `generate.ts` | `generateCatalog` | Kembangkan data induk menjadi baris katalog 90 hari. Tanpa angka acak, supaya hasilnya selalu sama. |
| `seed.ts` | – | Isi database kosong dengan katalog sintetis dan akun demo. Jalankan: npm run db:seed |

## packages/db/src

| File | Isi | Kegunaan |
|---|---|---|
| `index.ts` | `db` | Satu instance saja, supaya hot reload Next.js tidak terus membuka koneksi baru. |

## packages/evals/scenarios

| File | Isi | Kegunaan |
|---|---|---|
| `disruption.ts` | `disruptionScenarios` | Lima skenario uji gangguan dan perbaikan rencana (SPEC.md bagian 6, nomor 6–10). |
| `index.ts` | `planningScenarios`, `disruptionScenarios`, `securityCases`, `allScenarios` | Daftar lengkap 10 skenario uji agen dan 4 kasus keamanan. |
| `planning.ts` | `planningScenarios` | Lima skenario uji perencanaan bundle (SPEC.md bagian 6, nomor 1–5). |
| `security.ts` | `securityCases` | Empat kasus keamanan agen yang wajib selalu lulus (SPEC.md bagian 6). |
| `types.ts` | `DbMutation`, `ScenarioTurn`, `ExpectedItem`, `ExpectedItemStatus`, `ExpectedRepairOption`, `EvalScenario`, `SecurityCase` | Bentuk data skenario uji agen dan kasus keamanan (SPEC.md bagian 6). |

## packages/evals/src

| File | Isi | Kegunaan |
|---|---|---|
| `cli.ts` | – | CLI evaluasi agen: npm run eval -w @buywaee/evals -- [--ids=P1,G1] [--allow-db-mutation] [--base-url=https://...] |
| `live-executor.ts` | `createLocalExecutor`, `createHttpExecutor` | Pelaksana evaluasi langsung terhadap @buywaee/agent + Gemini + Neon, atau aplikasi ter-deploy via HTTP. |
| `runner.ts` | `runScenario`, `runSecurityCase`, `runEvalSuite`, `formatEvalSummary` | Pelari suite evaluasi 10 skenario dan 4 kasus keamanan beserta laporan ringkas dan status target PRD. |
| `types.ts` | `MAX_TURN_LATENCY_MS`, `MIN_SCENARIO_PASS`, `ApiTurnResult`, `ChatTurnResult`, `EvalCheckResult`, `EvalTrace`, `ScenarioEvalResult`, `SecurityEvalResult`, `EvalSuiteSummary`, `EvalContext`, `EvalExecutor` | Tipe hasil, batas latensi 30 detik, dan antarmuka pelaksana evaluasi agen (SPEC.md bagian 4 & 6). |
| `verify.ts` | `verifyScenarioOutcome`, `verifySecurityOutcome` | Verifikasi deterministik hasil eksekusi skenario perencanaan, gangguan, dan kasus keamanan terhadap kunci jawaban. |
