import type { LabPart, LabProject, LabScreen } from '../../core/lab.ts';
import { simrsChatbotShots } from './simrsChatbotShots.generated.ts';

const API = 'apps/api/src/ai-assistant';
const KB = 'apps/api/src/master/ai-knowledge';

export const simrsChatbotParts: LabPart[] = [
  {
    id: 'widgetHeader',
    title: { en: 'Widget Header & Access Guard', id: 'Header Widget & Izin Akses' },
    what: {
      en: 'Top bar of `AppAiChatWidget.vue` displaying the active audience (`INTERNAL`) and whether Hybrid RAG + LLM is enabled. **Category: UI & Access Control (Non-AI).**',
      id: 'Bar atas `AppAiChatWidget.vue` yang menampilkan audiens aktif (`INTERNAL`) dan status apakah Hybrid RAG + LLM aktif. **Kategori: UI & Kontrol Akses (Non-AI).**',
    },
    why: {
      en: 'Before rendering the widget, `useQuery` calls `GET /ai-assistant/widget-access` so only authorized staff roles see the chat button.',
      id: 'Sebelum merender widget, `useQuery` memanggil `GET /ai-assistant/widget-access` agar hanya role staf yang berhak yang melihat tombol chat.',
    },
    component: 'AppAiChatWidget.vue (Header)',
    focus: 'simrs-chat-spa',
    files: [
      {
        path: 'apps/web/components/ai-assistant/AppAiChatWidget.vue',
        role: { en: 'Checks widget permission via TanStack Query before showing the chat panel.', id: 'Mengecek izin widget lewat TanStack Query sebelum menampilkan panel chat.' },
      },
      {
        path: `${API}/ai-config.service.ts`,
        role: { en: 'Reads `AI_ASSISTANT_CONFIG` (`llmEnabled`) from `m_sysparam` and menu access.', id: 'Membaca `AI_ASSISTANT_CONFIG` (`llmEnabled`) dari `m_sysparam` dan hak akses menu.' },
      },
    ],
  },
  {
    id: 'ragAnswer',
    title: { en: 'RAG-Generated Answer with Citation [1]', id: 'Jawaban RAG dengan Sitasi [1]' },
    what: {
      en: 'Bot reply synthesized by `LlmService.chat()` from the top-5 retrieved SOP chunks under `RAG_SYSTEM_PROMPT`. **Category: RAG (Retrieval + Pre-trained LLM Generation).**',
      id: 'Balasan bot yang dirangkai oleh `LlmService.chat()` dari top-5 chunk SOP hasil retrieval di bawah aturan `RAG_SYSTEM_PROMPT`. **Kategori: RAG (Retrieval + Generasi LLM Pre-trained).**',
    },
    why: {
      en: 'When `llmEnabled` is `true`, the LLM turns raw SOP chunks into a concise answer while being locked to the retrieved context. When `false`, `buildExtractiveAnswer()` returns `chunks[0]` directly without calling an LLM.',
      id: 'Saat `llmEnabled` bernilai `true`, LLM merangkum chunk SOP menjadi jawaban singkat sambil dikunci hanya ke konteks tersebut. Saat `false`, `buildExtractiveAnswer()` langsung mengembalikan `chunks[0]` tanpa memanggil LLM.',
    },
    component: 'AppAiChatWidget.vue (Bot Bubble)',
    focus: 'simrs-chat-rag-workflow',
    files: [
      {
        path: `${API}/ai-assistant.service.ts`,
        role: { en: 'Orchestrates retrieval, `minScore` gating, and LLM vs extractive generation.', id: 'Mengatur retrieval, gerbang `minScore`, dan generasi LLM vs ekstraktif.' },
      },
      {
        path: `${API}/llm/llm.service.ts`,
        role: { en: 'Calls DeepSeek / OpenAI-compatible `/chat/completions` via `fetch`.', id: 'Memanggil DeepSeek / OpenAI-compatible `/chat/completions` lewat `fetch`.' },
      },
    ],
    examples: [
      {
        file: 'staff-widget',
        value: 'Skor Hybrid: 0.86 >= minScore (0.55) -> LlmService.chat() dengan [1]',
        note: { en: 'LLM only runs after retrieval passes `minScore`.', id: 'LLM hanya dipanggil setelah retrieval lolos `minScore`.' },
      },
    ],
  },
  {
    id: 'ragSources',
    title: { en: 'RAG Source Citations (`sumber`)', id: 'Sitasi Sumber RAG (`sumber`)' },
    what: {
      en: 'Footer inside the bot bubble listing the exact `m_ai_knowledge_doc` titles (`[1] Alur Pendaftaran BPJS`) and scores used to answer. **Category: Core RAG Traceability.**',
      id: 'Footer di dalam bubble bot yang menampilkan judul dokumen `m_ai_knowledge_doc` (`[1] Alur Pendaftaran BPJS`) dan skor yang dipakai menjawab. **Kategori: Inti Auditabilitas RAG.**',
    },
    why: {
      en: 'Citations let hospital staff and patients verify every claim back to the official SOP instead of trusting an opaque model.',
      id: 'Sitasi memungkinkan staf RS dan pasien memverifikasi setiap klaim ke SOP resmi, bukan percaya mentah-mentah pada model.',
    },
    component: 'AppAiChatWidget.vue (Sources)',
    focus: 'simrs-chat-overview',
    files: [
      {
        path: `${API}/ai-assistant.service.ts`,
        role: { en: 'Maps retrieved chunks into `sumber` DTO (`toSources(chunks)`).', id: 'Memetakan chunk hasil retrieval ke DTO `sumber` (`toSources(chunks)`).' },
      },
    ],
  },
  {
    id: 'quickActions',
    title: { en: 'Quick-Reply Follow-up Actions', id: 'Tombol Aksi Lanjutan' },
    what: {
      en: 'Deterministic pill buttons (`RAG_FOLLOWUP_ACTIONS`: return to help menu or end session). **Category: Deterministic UI (Non-AI).**',
      id: 'Tombol cepat deterministik (`RAG_FOLLOWUP_ACTIONS`: kembali ke menu bantuan atau akhiri sesi). **Kategori: UI Deterministik (Non-AI).**',
    },
    why: {
      en: 'Predefined buttons reduce typing errors and guide users cleanly to the next valid step or human CS.',
      id: 'Tombol siap klik mengurangi salah ketik dan mengarahkan user dengan rapi ke langkah berikutnya atau petugas CS.',
    },
    component: 'AppAiChatWidget.vue (Actions)',
    focus: 'simrs-chat-spa',
    files: [
      {
        path: `${API}/ai-assistant.constant.ts`,
        role: { en: 'Defines `RAG_FOLLOWUP_ACTIONS` and `HELP_MENU_ACTIONS`.', id: 'Mendefinisikan `RAG_FOLLOWUP_ACTIONS` dan `HELP_MENU_ACTIONS`.' },
      },
    ],
  },
  {
    id: 'chatInput',
    title: { en: 'REST API Chat Input (`POST /ai-assistant/ask`)', id: 'Input Chat REST API (`POST /ai-assistant/ask`)' },
    what: {
      en: 'Message composer sending `{ pertanyaan, conversationId }` to NestJS over REST API. **Category: Thin-Client Transport (Non-AI).**',
      id: 'Kolom ketik pesan yang mengirim `{ pertanyaan, conversationId }` ke NestJS lewat REST API. **Kategori: Transport Thin-Client (Non-AI).**',
    },
    why: {
      en: 'No prompts, keys, or vector queries run in the browser; `conversationId` keeps multi-turn context in PostgreSQL (`t_ai_conversation`).',
      id: 'Tidak ada prompt, API key, atau query vektor di browser; `conversationId` menjaga riwayat percakapan tetap tersimpan di PostgreSQL (`t_ai_conversation`).',
    },
    component: 'AppAiChatWidget.vue (Input Form)',
    focus: 'simrs-chat-spa',
    files: [
      {
        path: `${API}/ai-assistant.controller.ts`,
        role: { en: 'Exposes `POST /ai-assistant/ask` endpoint.', id: 'Menyediakan endpoint `POST /ai-assistant/ask`.' },
      },
    ],
  },
  {
    id: 'portalHeader',
    title: { en: 'Patient Portal Header & Verified Session', id: 'Header Portal Pasien & Sesi Terverifikasi' },
    what: {
      en: 'Top bar of `apps/portal/pages/chat.vue` bound to `AUDIENS = PASIEN`, persistent `conversationId`, and `verifiedNoRm`. **Category: Auth & Tenant Isolation.**',
      id: 'Bar atas `apps/portal/pages/chat.vue` yang terkunci ke `AUDIENS = PASIEN`, `conversationId` persisten, dan `verifiedNoRm`. **Kategori: Autentikasi & Isolasi Tenant.**',
    },
    why: {
      en: 'Locking `AUDIENS` to `PASIEN` ensures internal staff SOPs never leak to patients, and `verifiedNoRm` prevents looking up another patient’s data.',
      id: 'Mengunci `AUDIENS` ke `PASIEN` menjamin SOP internal staf tidak bocor ke pasien, dan `verifiedNoRm` mencegah pengintipan data pasien lain.',
    },
    component: 'apps/portal/pages/chat.vue (Header)',
    focus: 'simrs-chat-guardrails',
    files: [
      {
        path: 'apps/portal/pages/chat.vue',
        role: { en: 'Persists `conversationId` in client storage and sends chat requests.', id: 'Menyimpan `conversationId` di storage klien dan mengirim request chat.' },
      },
      {
        path: 'apps/api/src/portal-pasien/portal-pasien-chat.controller.ts',
        role: { en: 'Injects `AUDIENS = PASIEN` and `verifiedNoRm` from patient JWT.', id: 'Menyuntikkan `AUDIENS = PASIEN` dan `verifiedNoRm` dari JWT pasien.' },
      },
    ],
  },
  {
    id: 'domainLookup',
    title: { en: 'Exact SQL Domain Lookup (`AiDomainService`)', id: 'Lookup SQL Eksak (`AiDomainService`)' },
    what: {
      en: 'Answers live data questions (queue status, `noRegistrasi`, `noRM`, doctor schedule, prescriptions, invoices) via Prisma/SQL **before** RAG. **Category: Deterministic SQL (NOT pgvector / NOT ML).**',
      id: 'Menjawab pertanyaan data live (status antrean, `noRegistrasi`, `noRM`, jadwal dokter, resep, tagihan) lewat Prisma/SQL **sebelum** masuk RAG. **Kategori: SQL Deterministik (BUKAN pgvector / BUKAN ML).**',
    },
    why: {
      en: 'Exact IDs like `REG-001` or `No. RM 00-12-34` require 100% exact `WHERE` matching; approximate vector similarity (`pgvector`) would risk returning another patient’s record.',
      id: 'ID eksak seperti `REG-001` atau `No. RM 00-12-34` butuh pencocokan `WHERE` 100% persis; kemiripan vektor aproksimasi (`pgvector`) berisiko mengembalikan data pasien lain.',
    },
    component: 'AiDomainService.tryHandle()',
    focus: 'simrs-chat-guardrails',
    files: [
      {
        path: `${API}/ai-domain.service.ts`,
        role: { en: 'Extracts identifiers and runs exact Prisma queries scoped to `verifiedNoRm`.', id: 'Mengekstrak pengenal dan menjalankan query Prisma eksak sesuai `verifiedNoRm`.' },
      },
    ],
  },
  {
    id: 'emergencyGuard',
    title: { en: 'Medical Emergency Guardrail (`isEmergency`)', id: 'Guardrail Darurat Medis (`isEmergency`)' },
    what: {
      en: 'Keyword guard for `PASIEN` (`nyeri dada`, `sesak napas`, `kejang`, `pendarahan`) that immediately replies with IGD / 119 instructions. **Category: Rule-Based Safety Guardrail (No LLM).**',
      id: 'Penjaga kata kunci untuk `PASIEN` (`nyeri dada`, `sesak napas`, `kejang`, `pendarahan`) yang langsung membalas instruksi IGD / 119. **Kategori: Guardrail Keamanan Berbasis Aturan (Tanpa LLM).**',
    },
    why: {
      en: 'Emergency symptoms cannot wait for vector search or LLM latency, and must never receive improvised medical advice.',
      id: 'Gejala gawat darurat tidak boleh menunggu pencarian vektor atau latensi LLM, dan tidak boleh mendapat saran medis improvisasi.',
    },
    component: 'isEmergency() Guard',
    focus: 'simrs-chat-guardrails',
    files: [
      {
        path: `${API}/ai-assistant.constant.ts`,
        role: { en: 'Defines `EMERGENCY_KEYWORDS` and `EMERGENCY_REPLY`.', id: 'Mendefinisikan `EMERGENCY_KEYWORDS` dan `EMERGENCY_REPLY`.' },
      },
    ],
  },
  {
    id: 'handoffBanner',
    title: { en: 'Human CS Escalation (`HANDOFF` Polling)', id: 'Eskalasi Petugas CS (`HANDOFF` Polling)' },
    what: {
      en: 'Switches conversation status to `HANDOFF` when `isHandoffRequest()` matches or RAG falls below `minScore`, then starts polling for human CS replies. **Category: Workflow Fallback (Non-AI).**',
      id: 'Mengubah status percakapan ke `HANDOFF` saat `isHandoffRequest()` cocok atau skor RAG di bawah `minScore`, lalu memulai polling balasan petugas CS. **Kategori: Fallback Alur Kerja (Non-AI).**',
    },
    why: {
      en: 'A safe hospital chatbot must fail gracefully to a human operator whenever the user asks for staff or the knowledge base lacks confidence.',
      id: 'Chatbot rumah sakit yang aman harus turun mulus ke operator manusia kapan pun user meminta petugas atau knowledge base kurang yakin.',
    },
    component: 'chat.vue (startPolling)',
    focus: 'simrs-chat-spa',
    files: [
      {
        path: 'apps/portal/pages/chat.vue',
        role: { en: 'Activates `startPolling()` when `res.handoff` is true.', id: 'Menyalakan `startPolling()` saat `res.handoff` bernilai true.' },
      },
    ],
  },
  {
    id: 'startActions',
    title: { en: 'Starter Menu Chips (`START_ACTIONS`)', id: 'Tombol Pilihan Awal (`START_ACTIONS`)' },
    what: {
      en: 'Quick-start prompt chips guiding patients to common hospital topics. **Category: Guided UX (Non-AI).**',
      id: 'Chip pilihan awal yang mengarahkan pasien ke topik umum rumah sakit. **Kategori: UX Terarah (Non-AI).**',
    },
    why: {
      en: 'Gives new users clear entry points so queries align with verified SOPs and domain handlers.',
      id: 'Memberi titik masuk jelas bagi pasien baru agar pertanyaan selaras dengan SOP dan handler domain yang terverifikasi.',
    },
    component: 'chat.vue (Starter Chips)',
    focus: 'simrs-chat-spa',
    files: [
      {
        path: 'apps/portal/pages/chat.vue',
        role: { en: 'Renders `START_ACTIONS` before the first user turn.', id: 'Merender `START_ACTIONS` sebelum pesan pertama user.' },
      },
    ],
  },
  {
    id: 'docMarkdown',
    title: { en: 'Knowledge Source (`m_ai_knowledge_doc`)', id: 'Sumber Pengetahuan (`m_ai_knowledge_doc`)' },
    what: {
      en: 'Published Markdown SOP stored in PostgreSQL with `COMPANY_ID`, `AUDIENS`, and `STATUS = PUBLISHED`. **Category: RAG Knowledge Store.**',
      id: 'SOP Markdown berstatus `PUBLISHED` di PostgreSQL dengan kolom `COMPANY_ID` dan `AUDIENS`. **Kategori: Penyimpanan Pengetahuan RAG.**',
    },
    why: {
      en: 'Separating `DRAFT` and `PUBLISHED` lets admins review SOP updates before they become searchable by the chatbot.',
      id: 'Memisahkan `DRAFT` dan `PUBLISHED` membuat admin bisa meninjau pembaruan SOP sebelum bisa dicari oleh chatbot.',
    },
    component: 'MAiKnowledgeService',
    focus: 'simrs-chat-indexing',
    files: [
      {
        path: `${KB}/m-ai-knowledge.service.ts`,
        role: { en: 'Manages CRUD, `publish(id)`, and `republishAll()`.', id: 'Mengelola CRUD, `publish(id)`, dan `republishAll()`.' },
      },
    ],
  },
  {
    id: 'chunkList',
    title: { en: 'Markdown Chunking (`chunkMarkdown`)', id: 'Pemecahan Dokumen (`chunkMarkdown`)' },
    what: {
      en: 'Splits Markdown by heading and paragraph (~800 chars, 1-paragraph overlap) and prepends `Title > Heading`. **Category: Core RAG Preprocessing.**',
      id: 'Memecah Markdown per heading dan paragraf (~800 karakter, overlap 1 paragraf) serta menempelkan `Judul > Heading`. **Kategori: Pra-pemrosesan Inti RAG.**',
    },
    why: {
      en: 'Keeps retrieved passages focused and self-contained so neither embeddings nor prompts lose heading context.',
      id: 'Menjaga potongan teks tetap fokus dan utuh sehingga embedding maupun prompt tidak kehilangan konteks heading.',
    },
    component: 'chunkMarkdown()',
    focus: 'simrs-chat-indexing',
    files: [
      {
        path: `${API}/rag/chunker.ts`,
        role: { en: 'Pure TypeScript Markdown splitter and `toPgVector()` formatter.', id: 'Pemecah Markdown TypeScript murni dan formatter `toPgVector()`.' },
      },
    ],
  },
  {
    id: 'vectorIndex',
    title: { en: 'What is ML/NLP vs Pattern Matching Here?', id: 'Mana ML/NLP vs Pencocokan Pola di Sini?' },
    what: {
      en: 'Clearly separates **Pre-trained Deep Learning/NLP** (`bge-m3` 1024-dim embeddings + `deepseek-chat` LLM via API) from **Non-ML String Pattern Matching** (`pg_trgm >= 0.4` typo correction + `SEARCH_TSV` GIN FTS). **Note: No custom `scikit-learn` or `PyTorch` model training exists in this repo.**',
      id: 'Membedakan secara tegas **Deep Learning/NLP Pre-trained** (embedding `bge-m3` 1024-dim + LLM `deepseek-chat` via API) dari **Pencocokan Pola String Non-ML** (koreksi typo `pg_trgm >= 0.4` + FTS GIN `SEARCH_TSV`). **Catatan: Tidak ada training model `scikit-learn` atau `PyTorch` custom di repo ini.**',
    },
    why: {
      en: 'Being honest about which parts are pre-trained neural models vs deterministic PostgreSQL string algorithms prevents overclaiming in technical reviews and interviews.',
      id: 'Jujur membedakan mana model neural pre-trained dan mana algoritma string PostgreSQL mencegah klaim berlebihan saat review teknis maupun wawancara.',
    },
    component: 'PostgreSQL pgvector + LlmService',
    focus: 'simrs-chat-indexing',
    files: [
      {
        path: 'apps/api/prisma/supabase/ai_assistant_setup.sql',
        role: { en: 'Creates `vector(1024)` HNSW index, `SEARCH_TSV` GIN index, and `fn_ai_rag_search`.', id: 'Membuat index HNSW `vector(1024)`, index GIN `SEARCH_TSV`, dan `fn_ai_rag_search`.' },
      },
      {
        path: `${API}/llm/llm.service.ts`,
        role: { en: 'Sends embedding & chat requests to pre-trained models.', id: 'Mengirim request embedding & chat ke model pre-trained.' },
      },
    ],
  },
  {
    id: 'hybridScore',
    title: { en: 'Hybrid RAG Scoring & `minScore` Gate', id: 'Skor Hybrid RAG & Gerbang `minScore`' },
    what: {
      en: 'Combines pgvector cosine similarity (`1 - (EMBEDDING <=> v)`) with `0.2 * ts_rank_cd` and blocks anything below `minScore` (`0.55` vector / `0.15` FTS). **Category: Core RAG Retrieval & Hallucination Gate.**',
      id: 'Menggabungkan cosine similarity pgvector (`1 - (EMBEDDING <=> v)`) dengan `0.2 * ts_rank_cd` dan menolak hasil di bawah `minScore` (`0.55` vector / `0.15` FTS). **Kategori: Inti Retrieval RAG & Gerbang Halusinasi.**',
    },
    why: {
      en: 'Combining semantic vectors with exact keyword ranking handles both paraphrased questions and exact hospital codes, while `minScore` stops the LLM from answering out-of-scope questions.',
      id: 'Menggabungkan vektor makna dengan ranking kata kunci menangani pertanyaan parafrase maupun kode istilah RS, sementara `minScore` mencegah LLM menjawab pertanyaan di luar cakupan.',
    },
    component: 'retrieveHybrid() + minScore',
    focus: 'simrs-chat-rag-workflow',
    files: [
      {
        path: `${API}/ai-assistant.service.ts`,
        role: { en: 'Implements `retrieveHybrid()`, `retrieveVector()`, `retrieveFullText()`, and `minScore` check.', id: 'Mengimplementasikan `retrieveHybrid()`, `retrieveVector()`, `retrieveFullText()`, dan cek `minScore`.' },
      },
    ],
  },
];

export const simrsChatbotScreens: LabScreen[] = [
  {
    id: 'staff-widget',
    title: { en: 'Staff Chat Widget (RAG Flow)', id: 'Widget Chat Staf (Alur RAG)' },
    intro: {
      en: 'Internal SIMRS web widget (`AppAiChatWidget.vue`) answering a paraphrased BPJS question through Hybrid RAG (`pgvector` + FTS) and returning source citation `[1]`.',
      id: 'Widget web internal SIMRS (`AppAiChatWidget.vue`) menjawab pertanyaan parafrase BPJS melalui Hybrid RAG (`pgvector` + FTS) dan mengembalikan sitasi sumber `[1]`.',
    },
    spots: [
      { part: 'widgetHeader', box: 'widgetHeader' },
      { part: 'ragAnswer', box: 'ragAnswer' },
      { part: 'ragSources', box: 'ragSources' },
      { part: 'quickActions', box: 'quickActions' },
      { part: 'chatInput', box: 'chatInput' },
    ],
    quiz: [
      {
        q: {
          en: 'Which part on this screen is the core RAG output that prevents unverified answers?',
          id: 'Bagian mana di layar ini yang merupakan output inti RAG untuk mencegah jawaban tanpa dasar?',
        },
        options: [
          { en: 'The quick-reply pill buttons', id: 'Tombol pilihan cepat (quick actions)' },
          { en: 'The bot answer locked to `RAG_SYSTEM_PROMPT` together with the cited SOP `[1]` in `sumber`', id: 'Jawaban bot yang dikunci `RAG_SYSTEM_PROMPT` beserta sitasi SOP `[1]` di `sumber`' },
          { en: 'The REST API text input box', id: 'Kotak input teks REST API' },
        ],
        answer: 1,
        explain: {
          en: 'RAG grounds the LLM reply in retrieved SOP chunks and attaches `sumber` (`[1] Alur Pendaftaran BPJS`) so every answer can be audited.',
          id: 'RAG menambatkan jawaban LLM pada chunk SOP hasil retrieval dan melampirkan `sumber` (`[1] Alur Pendaftaran BPJS`) agar setiap jawaban bisa diaudit.',
        },
      },
    ],
  },
  {
    id: 'portal-guardrail',
    title: { en: 'Patient Portal (Guardrails & Exact SQL)', id: 'Portal Pasien (Guardrail & SQL Eksak)' },
    intro: {
      en: 'Patient PWA (`apps/portal/pages/chat.vue`) showing the three non-RAG paths: exact SQL lookup (`AiDomainService`), emergency guardrail (`isEmergency`), and CS `HANDOFF` polling.',
      id: 'PWA Pasien (`apps/portal/pages/chat.vue`) memperlihatkan tiga jalur non-RAG: lookup SQL eksak (`AiDomainService`), guardrail darurat (`isEmergency`), dan polling `HANDOFF` CS.',
    },
    spots: [
      { part: 'portalHeader', box: 'portalHeader' },
      { part: 'domainLookup', box: 'domainLookup' },
      { part: 'emergencyGuard', box: 'emergencyGuard' },
      { part: 'handoffBanner', box: 'handoffBanner' },
      { part: 'startActions', box: 'startActions' },
    ],
    quiz: [
      {
        q: {
          en: 'Does checking a patient’s queue or `noRegistrasi` use `pgvector` similarity search?',
          id: 'Apakah pengecekan antrean pasien atau `noRegistrasi` memakai pencarian kemiripan `pgvector`?',
        },
        options: [
          { en: 'Yes, all user messages go through `pgvector` first', id: 'Ya, semua pesan user masuk ke `pgvector` lebih dulu' },
          { en: 'No—`AiDomainService` handles it with exact SQL/Prisma queries locked to `verifiedNoRm`', id: 'Tidak—`AiDomainService` menanganinya dengan query SQL/Prisma eksak yang dikunci ke `verifiedNoRm`' },
          { en: 'It uses `chunkMarkdown()` on the `t_pendaftaran` table', id: 'Sistem menjalankan `chunkMarkdown()` pada tabel `t_pendaftaran`' },
        ],
        answer: 1,
        explain: {
          en: 'Exact identifiers (`noRegistrasi`, `noRM`) must match 100% deterministically in SQL, never via approximate vector similarity.',
          id: 'Pengenal eksak (`noRegistrasi`, `noRM`) harus cocok 100% deterministik di SQL, bukan lewat kemiripan vektor aproksimasi.',
        },
      },
      {
        q: {
          en: 'What happens when a patient types `"saya nyeri dada dan sesak napas"`?',
          id: 'Apa yang terjadi saat pasien mengetik `"saya nyeri dada dan sesak napas"`?',
        },
        options: [
          { en: 'The LLM diagnoses the symptom from medical SOPs', id: 'LLM mendiagnosis gejala tersebut dari SOP medis' },
          { en: '`isEmergency()` intercepts the message before RAG/LLM and immediately returns IGD / 119 instructions', id: '`isEmergency()` mencegat pesan sebelum RAG/LLM dan langsung membalas instruksi IGD / 119' },
          { en: 'The message is ignored until `minScore` passes', id: 'Pesan diabaikan sampai `minScore` lolos' },
        ],
        answer: 1,
        explain: {
          en: 'Safety guardrails run before retrieval and generation so critical symptoms get an immediate IGD / 119 directive.',
          id: 'Guardrail keselamatan berjalan sebelum retrieval dan generasi agar gejala kritis langsung mendapat arahan IGD / 119.',
        },
      },
    ],
  },
  {
    id: 'rag-pipeline',
    title: { en: 'RAG vs ML/NLP Breakdown', id: 'Bedah RAG vs ML/NLP di Balik Layar' },
    intro: {
      en: 'Inside `m_ai_knowledge_doc`, `m_ai_knowledge_chunk`, and `ai-assistant.service.ts`: see exactly which piece is RAG, which uses pre-trained Deep Learning/NLP (`bge-m3` & LLM), and which is deterministic PostgreSQL string matching.',
      id: 'Di balik `m_ai_knowledge_doc`, `m_ai_knowledge_chunk`, dan `ai-assistant.service.ts`: lihat mana bagian RAG, mana yang memakai Deep Learning/NLP pre-trained (`bge-m3` & LLM), dan mana pencocokan string PostgreSQL deterministik.',
    },
    spots: [
      { part: 'docMarkdown', box: 'docMarkdown' },
      { part: 'chunkList', box: 'chunkList' },
      { part: 'vectorIndex', box: 'vectorIndex' },
      { part: 'hybridScore', box: 'hybridScore' },
    ],
    quiz: [
      {
        q: {
          en: 'Which component in this chatbot actually uses Neural Network / Deep Learning (pre-trained)?',
          id: 'Komponen mana di chatbot ini yang benar-benar memakai Neural Network / Deep Learning (pre-trained)?',
        },
        options: [
          { en: 'The `bge-m3` embedding model (1024-dim vectors) and the chat LLM (`deepseek-chat` / Ollama) called via API', id: 'Model embedding `bge-m3` (vektor 1024-dim) dan chat LLM (`deepseek-chat` / Ollama) yang dipanggil lewat API' },
          { en: 'Custom PyTorch and scikit-learn models trained inside NestJS', id: 'Model PyTorch dan scikit-learn custom yang dilatih di dalam NestJS' },
          { en: '`isEmergency()` keyword matching', id: 'Pencocokan kata kunci `isEmergency()`' },
        ],
        answer: 0,
        explain: {
          en: 'There is no custom ML training in this repo; semantic understanding comes from pre-trained Transformer models (embedding + chat LLM) paired with PostgreSQL `pgvector`, FTS, and `pg_trgm`.',
          id: 'Tidak ada training ML custom di repo ini; pemahaman makna berasal dari model Transformer pre-trained (embedding + chat LLM) yang dipadukan dengan `pgvector`, FTS, dan `pg_trgm` di PostgreSQL.',
        },
      },
    ],
  },
];

export const simrsChatbotLab: LabProject = {
  id: 'simrs-chatbot',
  tab: { en: 'SIMRS Chatbot & RAG', id: 'Chatbot SIMRS & RAG' },
  icon: 'sparkles',
  title: {
    en: 'SIMRS Chatbot & Hybrid RAG (Experimental Lab)',
    id: 'Chatbot SIMRS & Hybrid RAG (Lab Eksperimental)',
  },
  intro: {
    en: 'Interactive visual breakdown of the SIMRS Chatbot: inspect the staff widget, patient portal guardrails, and backend RAG pipeline to see clearly what is RAG, what is pre-trained ML/NLP, and what is deterministic SQL.',
    id: 'Bedah visual interaktif Chatbot SIMRS: jelajahi widget staf, guardrail portal pasien, dan pipeline RAG backend untuk melihat mana yang merupakan RAG, mana ML/NLP pre-trained, dan mana SQL deterministik.',
  },
  repo: 'https://github.com/maeshataruna99-lgtm/core-fore-simrs',
  imageDir: '/lab/simrs-chatbot',
  captures: simrsChatbotShots,
  parts: simrsChatbotParts,
  screens: simrsChatbotScreens,
};
