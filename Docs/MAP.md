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
| `api/plans/[planId]/route.ts` | `GET`, `PUT` | Baca atau ubah isi satu rencana draf milik pengguna (Docs/API.md, endpoint 10–11). |
| `api/plans/bundle/route.ts` | `POST` | Susun 1 bundle dari kebutuhan keluarga dan simpan sebagai draf (Docs/API.md, endpoint 7). |
| `api/plans/route.ts` | `GET`, `POST` | Daftar rencana dan pembuatan rencana manual dari katalog (Docs/API.md, endpoint 8–9). |
| `api/repairs/[optionId]/approve/route.ts` | `POST` | Setujui satu pilihan perbaikan dengan PIN (Docs/API.md, endpoint 14). |
| `api/transports/route.ts` | `GET` | Cari keberangkatan kereta, bus, dan pesawat pada satu tanggal (Docs/API.md, endpoint 4). |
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
| `plan/quick-bundle-form.tsx` | `QuickBundleForm` | Formulir penyusun cepat 1 bundle untuk satu atau beberapa kota lewat POST /api/plans/bundle, beserta saran budget. |
| `plan/trip-legs-editor.tsx` | `TripLegsEditor` | Penyusun rute beberapa kota: kota singgah beserta lama menginap dan moda, lalu perjalanan pulang. |
| `repair/repair-option-card.tsx` | `RepairOptionCard` | Kartu satu pilihan perbaikan berdimensi dengan bilah perbandingan budget dan pratinjau hover peta. |
| `repair/repair-workspace.tsx` | `RepairWorkspace` | Ruang kerja Perbaikan terhubung langsung ke POST /api/plans/:planId/repairs, /reject, dan POST /api/chat. |
| `search/catalog-results.tsx` | `CatalogResults` | Daftar kartu hasil pencarian katalog transportasi, hotel, dan tempat wisata dengan status muat, kosong, dan galat. |
| `search/city-select.tsx` | `CitySelect` | Pilihan kota yang dikelompokkan per pulau, dipakai formulir rencana dan pencarian manual. |
| `search/manual-search-view.tsx` | `ManualSearchView` | Halaman Cari & Pesan terhubung langsung ke katalog backend (pergi/pulang, hotel, wisata) dengan usia anak nyata. |
| `search/search-basket-panel.tsx` | `SearchBasketPanel` | Panel keranjang pilihan manual (desktop sticky & dok mengambang mobile) beserta cek kecocokan jadwal. |
| `trip/disruption-simulator-panel.tsx` | `DisruptionSimulatorPanel` | Panel simulasi gangguan terhubung langsung ke POST /api/demo/disrupt. |
| `trip/indonesia-map.tsx` | `IndonesiaMap` | Peta Indonesia untuk rute di luar Jawa dan rute beberapa kota: busur tiap ruas, fokus rute, dan pratinjau pengganti. |
| `trip/java-corridor-map.tsx` | `JavaCorridorMap` | Peta geografis asli Pulau Jawa interaktif: hover/klik hub, animasi rute, fokus zoom, dan pratinjau opsi perbaikan. |
| `trip/route-map.tsx` | `RouteMap` | Pilih peta yang sesuai rutenya: peta Jawa untuk satu tujuan di Jawa, peta Indonesia untuk rute lainnya. |
| `trip/ticket-pass-modal.tsx` | `TicketPassModal` | Modal E-Ticket / Boarding Pass digital dengan kode QR deterministik, rincian penumpang, dan status penjagaan. |
| `trip/trip-detail-view.tsx` | `TripDetailView` | Detail satu rencana perjalanan dari GET /api/plans/:planId lengkap dengan peta, urutan tiket, dan simulasi gangguan. |
| `trip/trip-list-view.tsx` | `TripListView` | Daftar Perjalanan Saya terhubung langsung ke GET /api/plans dengan status muat, kosong, dan galat. |
| `trip/trip-timeline-card.tsx` | `TripTimelineCard` | Garis waktu pesanan terhubung dengan klik-langsung untuk membuka E-Ticket digital dan QR booking. |
| `ui/alert.tsx` | `AlertTone`, `Alert` | Kotak pemberitahuan semantik datar dan tenang untuk peringatan maupun ringkasan status. |
| `ui/badge.tsx` | `badgeVariants`, `Badge` | Penanda status ringkas dan terdesaturasi dengan pasangan titik/ikon serta teks. |
| `ui/button.tsx` | `buttonVariants`, `Button` | Tombol taktil berdimensi (cahaya atas + bayangan + umpan balik tekan scale 0.98) berbasis pola shadcn/ui. |
| `ui/card.tsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Kartu permukaan berlapis dengan highlight tepi atas dan bayangan ambient halus. |
| `ui/dialog.tsx` | `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogClose`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription` | Primitif dialog aksesibel berbasis Radix UI (shadcn/ui) dengan gaya visual Lunar-Earthrise. |
| `ui/icons.tsx` | `OrbitShieldIcon`, `SparklesIcon`, `CompassIcon`, `SearchIcon`, `TrainIcon`, `BusIcon`, `PlaneIcon`, `HotelIcon`, `TicketIcon`, `ShieldCheckIcon`, `AlertTriangleIcon`, `CheckCircleIcon`, `XCircleIcon`, `ClockIcon`, `WalletIcon`, `UsersIcon`, `LockIcon`, `ArrowRightIcon`, `ArrowLeftIcon`, `SendIcon`, `RefreshIcon`, `MapPinIcon`, `CalendarIcon`, `LinkChainIcon`, `StarIcon`, `HomeIcon`, `LogOutIcon`, `WrenchIcon`, `HistoryIcon`, `CloseIcon`, `PlusIcon`, `TrashIcon`, `planItemIcon` | Kumpulan ikon vektor konsisten (stroke 1.75) agar antarmuka tidak memakai emoji. |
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
| `api-client.ts` | `BundleRequest`, `ChatHistory`, `City`, `CreatePlanRequest`, `DisruptRequest`, `PlanRef`, `PlanSummary`, `UpdatePlanRequest`, `PayPlanRequest`, `RepairPlanRequest`, `PinRequest`, `ClientErrorCode`, `errorCodeMessage`, `ApiClientError`, `isApiClientError`, `isEndpointUnavailable`, `isUnauthorizedError`, `parseErrorResponse`, `getHealth`, `getMe`, `getCities`, `getTransports`, `getHotels`, `getAttractions`, `createBundlePlan`, `createManualPlan`, `getPlans`, `getPlan`, `updatePlan`, `payPlan`, `createPlanRepairs`, `approveRepairOption`, `rejectPlanRepairs`, `refundPlanItem`, `getChatHistory`, `triggerDemoDisrupt`, `resetDemo` | Klien HTTP terketik untuk seluruh endpoint JSON TRAVELWAEEE sesuai Docs/API.md dan @buywaee/contracts. |
| `api-route.ts` | `ok`, `withErrors`, `readQuery`, `readBody` | Bentuk jawaban, pembaca query dan isi request, dan middleware error untuk semua route (Docs/API.md, aturan umum). |
| `artwork.ts` | `ARTWORK`, `HubMeta`, `JAVA_HUBS`, `getHubMeta` | Aset peta Pulau Jawa gelap asli (Esri Dark Gray) dan koordinat proyeksi Web Mercator 6 kota. |
| `auth-client.ts` | `authClient`, `AuthSessionUser`, `formatAuthErrorMessage`, `readAuthSession`, `signInWithEmail`, `signOutSession` | Klien Better Auth sisi browser untuk login akun demo, baca sesi, dan logout lewat /api/auth. |
| `auth.ts` | `auth` | Konfigurasi Better Auth sisi server untuk login akun demo tanpa pendaftaran luar. |
| `chat-stream.ts` | `CLIENT_PIN_REJECTED_MESSAGE`, `containsClientPin`, `AgentStep`, `BudgetErrorInfo`, `ChatTurn`, `toolStepLabel`, `extractBudgetError`, `createAgentChatFetch`, `extractLastUserText`, `uiMessagesToChatTurns` | Utilitas transport useChat, penjaga PIN sisi browser, dan konversi UIMessage AI SDK 7 untuk POST /api/chat. |
| `demo-accounts.ts` | `DemoAccountMeta`, `DEMO_PASSWORD`, `DEMO_PIN`, `DEMO_ACCOUNTS`, `findDemoAccountByEmail`, `findDemoAccountByName` | Daftar kredensial publik akun demo hasil seed untuk tombol masuk cepat dan petunjuk PIN juri (SPEC.md bagian 5). |
| `format.ts` | `BadgeTone`, `formatRupiah`, `formatPriceDiff`, `formatDateId`, `formatDateRange`, `formatTime`, `formatShortDateTime`, `formatDuration`, `countBillablePeople`, `formatCountdown`, `planStatusMeta`, `itemStatusMeta`, `repairLabelMeta`, `travelModeLabel`, `actorLabel` | Fungsi format rupiah, tanggal, jam lokal, durasi, dan label kontrak untuk seluruh halaman web. |
| `indonesia-map.ts` | `MapPoint`, `MapBox`, `MAP_WIDTH`, `MAP_HEIGHT`, `project`, `ISLAND_PATHS`, `focusBox` | Garis pulau Indonesia yang disederhanakan (digambar sendiri dari perkiraan koordinat) dan proyeksinya ke kanvas peta. |
| `plan-route.ts` | `planCities`, `routeCodes`, `cityCode`, `cityId`, `groupByIsland` | Rute kota satu rencana untuk peta, judul, dan tiket, serta pengelompokan kota per pulau. |
| `search-helpers.ts` | `PlanItemInput`, `SearchBasketEntry`, `parseChildAges`, `nextDateIso`, `clampEndDate`, `defaultVisitDate`, `resolveTransportLegQuery`, `detectManualScheduleIssue` | Fungsi bantu murni untuk pencarian manual: parsing usia anak, arah pergi/pulang, dan cek jadwal cepat. |
| `session-context.tsx` | `ResourceStatus`, `SessionContextValue`, `SessionContext`, `SessionProvider` | Penyedia sesi autentikasi Better Auth serta profil, daftar kota, dan ringkasan rencana dari API backend nyata. |
| `session.ts` | `withSession` | Pembungkus route yang butuh login: userId hanya berasal dari sesi, dan error ikut ditangani. |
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
| `prompts/v4.ts` | `PROMPT_VERSION`, `SYSTEM_PROMPT_V4` | System prompt v4: v3 ditambah perjalanan beberapa kota, katalog 18 kota se-Indonesia, dan jam lokal WIB/WITA/WIT. |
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
| `plans/find-selection.ts` | `PlanItemInput`, `PlanTrip`, `SelectedLeg`, `findSelection` | Cari pesanan yang dipilih pengguna di katalog, lalu tempatkan di ruasnya. Tidak menyimpan apa pun. |
| `plans/get-plan.ts` | `planInclude`, `PlanRow`, `findPlan`, `getPlan` | Baca satu rencana milik pengguna (Docs/API.md, endpoint 10). |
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
| `attractions.ts` | `attractions` | Tempat wisata di 18 kota. Nama tempatnya asli; harga adalah contoh, dan jam buka (jam lokal) mendekati aslinya. |
| `cities.ts` | `cities` | 18 kota tujuan besar di Indonesia, beserta pulau, zona waktu, dan koordinat pusat kotanya. |
| `demo-routes.ts` | `FIRST_DATE`, `DAYS`, `routes` | Rentang tanggal katalog dan lima rute demo dari Jakarta. Operatornya fiktif dan jadwalnya tidak boleh berubah: |
| `flights.ts` | `airlines`, `flights` | Rute pesawat langsung antar 18 kota dan maskapainya, menurut halaman bandara di Wikipedia (Januari 2027). |
| `hotels.ts` | `hotels` | Hotel di 18 kota. Nama dan lokasi hotel di bagian kedua asli; harga, rating, kamar, dan fasilitasnya contoh. |
| `services.ts` | `Stop`, `Service`, `services` | Kereta, bus, dan travel antarkota beserta kota yang dilalui. Setiap pasangan stasiun di `stops` bisa dipesan. |
| `stations.ts` | `Station`, `stations` | Stasiun, bandara, dan terminal. Nama dan koordinat bandara dari Wikipedia (daftar sumber di Docs/ERD.md). |

## packages/db/scripts

| File | Isi | Kegunaan |
|---|---|---|
| `departures.ts` | `Departure`, `cityOf`, `dailyDepartures` | Susun keberangkatan harian dari data induk: rute demo, penerbangan, serta kereta dan bus dengan perhentian. |
| `generate.ts` | `generateCatalog` | Kembangkan data induk menjadi baris katalog 90 hari. Tanpa angka acak, supaya hasilnya selalu sama. |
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
| `db-fixtures.ts` | `getDemoUsers`, `getBalance`, `createTempDraftP1Plan`, `createTempActiveRinaPlan`, `applyDisruption`, `withPriceOverride`, `withSeatsOverride`, `withHotelDescriptionOverride`, `getJakartaJogjaOutboundIds`, `cleanupTempArtifacts` | Fixture database terisolasi untuk evaluasi agen, selalu memulihkan data katalog dan menghapus data sementara. |
| `run.ts` | – | Runner CLI evaluasi agen (npm run eval) ke database evaluasi & Gemini, lalu menyimpan ringkasan hasil. |
