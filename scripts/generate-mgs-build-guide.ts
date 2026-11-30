// Generates the step-by-step "build it yourself" guide for core-learn-technical from one spec:
//   - <tech>/docs/build-guide.md                  (English, every file in full)
//   - src/content/focus/mgsBuild.generated.ts     (bilingual Focus topics with the same code)
//   - <tech>/docs/build-guide.json                (bilingual steps as plain data, for other apps)
// Code is read with `git show <commit>:<path>`, so each step shows the file exactly as it was
// committed at that step, not the final version.
//
// Usage: node scripts/generate-mgs-build-guide.ts [path/to/core-learn-technical]
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const TECH = resolve(process.argv[2] ?? '../core-learn-technical');
const OUT_TS = 'src/content/focus/mgsBuild.generated.ts';
const OUT_MD = join(TECH, 'docs/build-guide.md');
const OUT_JSON = join(TECH, 'docs/build-guide.json');

type Bi = { en: string; id: string };
const bi = (en: string, id: string): Bi => ({ en, id });

/** A file as committed at a step, or a hand-written block (commands, folder tree). */
type Block = { commit: string; path: string; lang?: string; note?: Bi } | { title: Bi; lang: string; code: string };

interface Step {
  slug: string;
  title: Bi;
  /** What you build or do in this step. */
  what: Bi;
  /** Why it comes now. */
  why: Bi;
  /** Ordered actions. */
  todo: Bi[];
  blocks: Block[];
  /** How you know the step is done. */
  check: Bi;
  question: { q: Bi; a: Bi };
}

const cmd = (en: string, id: string, code: string, lang = 'bash'): Block => ({ title: bi(en, id), lang, code });

const steps: Step[] = [
  {
    slug: 'stack',
    title: bi('Step 1: The stack you need', 'Langkah 1: Stack yang dibutuhkan'),
    what: bi(
      'Install the tools and decide the libraries before writing code. Tools: Node.js 24 (comes with npm 11), Git, a GitHub account (and optionally the GitHub CLI `gh`), and an editor. Libraries, installed later in the step that needs them: TypeScript 5.7, ESLint + Prettier, NestJS 11, Prisma 6 with SQLite, class-validator + class-transformer, Jest 29 + ts-jest + supertest 7.',
      'Pasang tools dan tentukan library sebelum menulis kode. Tools: Node.js 24 (sudah termasuk npm 11), Git, akun GitHub (opsional GitHub CLI `gh`), dan editor. Library dipasang nanti di langkah yang membutuhkannya: TypeScript 5.7, ESLint + Prettier, NestJS 11, Prisma 6 dengan SQLite, class-validator + class-transformer, Jest 29 + ts-jest + supertest 7.',
    ),
    why: bi(
      'Each library has one job: TypeScript catches mistakes before running, NestJS gives controllers, modules and pipes, Prisma talks to the database with types, SQLite needs no server, class-validator checks input, Jest + supertest call the real API in tests. Node 24 also runs .ts files directly, which Part 1 uses.',
      'Setiap library punya satu tugas: TypeScript menangkap kesalahan sebelum dijalankan, NestJS memberi controller, module, dan pipe, Prisma berbicara ke database dengan tipe, SQLite tidak butuh server, class-validator memeriksa input, Jest + supertest memanggil API asli di test. Node 24 juga bisa menjalankan file .ts langsung, yang dipakai Part 1.',
    ),
    todo: [
      bi('Install Node.js 24 through fnm (a Node version manager), so you get exactly v24 and can switch versions later. The installer from nodejs.org also works if you pick a 24.x release.', 'Pasang Node.js 24 lewat fnm (pengelola versi Node), supaya mendapat persis v24 dan bisa ganti versi nanti. Installer dari nodejs.org juga bisa asal memilih rilis 24.x.'),
      bi('Install Git, the GitHub CLI (optional) and an editor such as VS Code with the commands for your OS below. Open a new terminal afterwards so the PATH is updated.', 'Pasang Git, GitHub CLI (opsional), dan editor seperti VS Code dengan perintah sesuai OS di bawah. Buka terminal baru setelahnya agar PATH diperbarui.'),
      bi('Set your Git name and email once, and log in to GitHub with `gh auth login`.', 'Atur nama dan email Git sekali, lalu login ke GitHub dengan `gh auth login`.'),
      bi('Check the versions. Libraries (NestJS, Prisma, Jest...) are not installed globally: npm adds them to the project in the step that needs them.', 'Cek versinya. Library (NestJS, Prisma, Jest...) tidak dipasang global: npm menambahkannya ke proyek di langkah yang membutuhkannya.'),
    ],
    blocks: [
      cmd(
        'Windows (PowerShell, winget)',
        'Windows (PowerShell, winget)',
        'winget install Schniz.fnm\nwinget install Git.Git\nwinget install GitHub.cli                  # optional\nwinget install Microsoft.VisualStudioCode   # optional editor\n\n# open a NEW PowerShell, then make fnm load in every shell:\nif (!(Test-Path $PROFILE)) { New-Item -Path $PROFILE -ItemType File -Force }\nAdd-Content $PROFILE \'fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression\'\n# if PowerShell says "running scripts is disabled", allow your own profile once:\n# Set-ExecutionPolicy -Scope CurrentUser RemoteSigned\n. $PROFILE\n\nfnm install 24\nfnm default 24',
        'powershell',
      ),
      cmd(
        'macOS (Homebrew)',
        'macOS (Homebrew)',
        '# Homebrew itself, if missing: https://brew.sh\nbrew install fnm git gh\nbrew install --cask visual-studio-code     # optional editor\n\necho \'eval "$(fnm env --use-on-cd)"\' >> ~/.zshrc\nsource ~/.zshrc\nfnm install 24\nfnm default 24',
      ),
      cmd(
        'Linux (Ubuntu / Debian)',
        'Linux (Ubuntu / Debian)',
        'sudo apt update\nsudo apt install -y git curl unzip gh     # gh: optional\ncurl -fsSL https://fnm.vercel.app/install | bash\nsource ~/.bashrc\nfnm install 24\nfnm default 24',
      ),
      cmd('Check the tools and set up Git (any OS)', 'Cek tools dan atur Git (semua OS)', 'node -v        # v24.x\nnpm -v         # 11.x\ngit --version\ngh --version   # optional\n\ngit config --global user.name "Your Name"\ngit config --global user.email "you@example.com"\ngh auth login  # optional: browser login, lets you create and clone repos'),
      { commit: 'HEAD', path: 'package.json', lang: 'json', note: bi('The finished dependency list, for reference: you add them step by step.', 'Daftar dependency akhir, sebagai rujukan: dipasang bertahap per langkah.') },
    ],
    check: bi('In a new terminal `node -v` prints v24.x, `npm -v` prints 11.x and `git --version` works.', 'Di terminal baru `node -v` menampilkan v24.x, `npm -v` menampilkan 11.x, dan `git --version` berjalan.'),
    question: {
      q: bi('Why SQLite instead of PostgreSQL for this project?', 'Kenapa SQLite, bukan PostgreSQL, untuk proyek ini?'),
      a: bi('It is a file, so there is no server to install or start: `npm ci` and one migrate command make it run anywhere, which matters in a 90-minute test. Prisma keeps the code portable to Postgres later.', 'SQLite berupa file, jadi tidak ada server yang perlu dipasang atau dijalankan: `npm ci` dan satu perintah migrate sudah cukup untuk jalan di mana saja, dan itu penting di tes 90 menit. Prisma menjaga kodenya tetap bisa dipindah ke Postgres nanti.'),
    },
  },
  {
    slug: 'git',
    title: bi('Step 2: Start Git', 'Langkah 2: Memulai Git'),
    what: bi(
      'Create the repository, clone it, and commit the two files that protect the repo from day one: .gitignore (never commit node_modules, .env or *.db) and .gitattributes (same line endings on every OS).',
      'Buat repository, clone, lalu commit dua file yang melindungi repo sejak hari pertama: .gitignore (jangan pernah commit node_modules, .env, atau *.db) dan .gitattributes (line ending sama di semua OS).',
    ),
    why: bi(
      'Secrets and databases committed once stay in the history forever, so .gitignore comes before any code. Small commits with clear messages (Conventional Commits: feat, fix, docs, chore, test, ci, build) make every step reviewable and easy to undo.',
      'Secret dan database yang pernah ter-commit akan tetap ada di history selamanya, jadi .gitignore dibuat sebelum kode apa pun. Commit kecil dengan pesan jelas (Conventional Commits: feat, fix, docs, chore, test, ci, build) membuat setiap langkah mudah direview dan mudah dibatalkan.',
    ),
    todo: [
      bi('Create an empty repository on GitHub (private is fine), then clone it. Without GitHub: `git init -b main`.', 'Buat repository kosong di GitHub (private boleh), lalu clone. Tanpa GitHub: `git init -b main`.'),
      bi('Add .gitignore and .gitattributes first.', 'Tambahkan .gitignore dan .gitattributes lebih dulu.'),
      bi('Commit with a Conventional Commit message; push at the end of each milestone.', 'Commit dengan pesan Conventional Commit; push di akhir setiap milestone.'),
    ],
    blocks: [
      cmd('Create and clone', 'Buat dan clone', 'gh repo create core-learn-technical --private\ngh repo clone <you>/core-learn-technical\ncd core-learn-technical\n\n# or, without GitHub\nmkdir core-learn-technical && cd core-learn-technical\ngit init -b main'),
      { commit: 'a439c2b', path: '.gitignore' },
      { commit: 'a439c2b', path: '.gitattributes' },
      cmd('Commit messages used in this repo', 'Pesan commit yang dipakai di repo ini', '# In this repo the two files went into the first commit together with package.json (step 3):\ngit add .gitignore .gitattributes package.json package-lock.json tsconfig.base.json .editorconfig\ngit commit -m "chore: init package with strict TypeScript base config"\n\n# later examples\n# feat(part1): add sliding window rate limiter\n# feat(api): validate environment and fail fast at startup\n# docs: add ADRs for SQLite, global filters and atomic status update\ngit push origin main'),
    ],
    check: bi('`git status` is clean and `git log` shows your first commit.', '`git status` bersih dan `git log` menampilkan commit pertamamu.'),
    question: {
      q: bi('Why is .gitignore committed before any code?', 'Kenapa .gitignore di-commit sebelum kode apa pun?'),
      a: bi('Because a file that was committed once stays in history even after deletion. Ignoring .env and *.db from the first commit means a secret or a local database can never slip in.', 'Karena file yang pernah ter-commit tetap ada di history walaupun sudah dihapus. Mengabaikan .env dan *.db sejak commit pertama berarti secret atau database lokal tidak akan pernah ikut masuk.'),
    },
  },
  {
    slug: 'foundation',
    title: bi('Step 3: Foundation and folder structure', 'Langkah 3: Fondasi awal dan struktur folder'),
    what: bi(
      'Create package.json, a strict TypeScript base config that every part extends, ESLint + Prettier, .editorconfig, and the folder layout: one folder per test part plus docs.',
      'Buat package.json, config TypeScript ketat yang di-extend setiap part, ESLint + Prettier, .editorconfig, dan struktur folder: satu folder per bagian tes plus docs.',
    ),
    why: bi(
      'Rules set before code apply to all code. One root package.json means one `npm ci`, one lint and one test command for all three parts. noUncheckedIndexedAccess makes arr[0] possibly undefined, which catches empty-input bugs at compile time.',
      'Aturan yang dipasang sebelum kode berlaku untuk semua kode. Satu package.json di root berarti satu `npm ci`, satu perintah lint, dan satu perintah test untuk ketiga part. noUncheckedIndexedAccess membuat arr[0] bisa undefined, sehingga bug input kosong tertangkap saat compile.',
    ),
    todo: [
      bi('`npm init -y`, then install the TypeScript and lint tooling.', '`npm init -y`, lalu pasang tooling TypeScript dan lint.'),
      bi('Create tsconfig.base.json, eslint.config.mjs, .prettierrc.json, .prettierignore, .editorconfig.', 'Buat tsconfig.base.json, eslint.config.mjs, .prettierrc.json, .prettierignore, .editorconfig.'),
      bi('Create the folders below; each part gets its own tsconfig later.', 'Buat folder di bawah; setiap part nanti punya tsconfig sendiri.'),
    ],
    blocks: [
      cmd('Install the tooling', 'Pasang tooling', 'npm init -y\nnpm i -D typescript@~5.7 @types/node@^24 eslint@^9 @eslint/js@^9 typescript-eslint@^8 \\\n  eslint-config-prettier@^10 prettier@^3 globals\nmkdir -p docs/decisions part1-algorithm/{src,test} part2-api/{src,prisma,test} \\\n  part3-review/{vulnerable,fixed,test} .github/workflows'),
      cmd('Folder structure', 'Struktur folder', 'core-learn-technical/\n  part1-algorithm/   src/, test/     Part 1: algorithm (20 min)\n  part2-api/         src/, prisma/, test/   Part 2: REST API (40 min)\n  part3-review/      vulnerable/, fixed/, test/   Part 3: code review (25 min)\n  docs/              roadmap, decisions/, cases/\n  .github/workflows/ CI', 'text'),
      { commit: 'a439c2b', path: 'package.json', lang: 'json' },
      { commit: 'a439c2b', path: 'tsconfig.base.json', lang: 'json' },
      { commit: 'ee6d0c9', path: 'eslint.config.mjs', lang: 'javascript' },
      { commit: 'ee6d0c9', path: '.prettierrc.json', lang: 'json' },
      { commit: 'a439c2b', path: '.editorconfig' },
    ],
    check: bi('`npm run lint` and `npm run format:check` pass.', '`npm run lint` dan `npm run format:check` lulus.'),
    question: {
      q: bi('What does noUncheckedIndexedAccess change?', 'Apa yang diubah oleh noUncheckedIndexedAccess?'),
      a: bi('Indexing an array or record gives T | undefined, so code must handle "missing", for example the first element of an empty list. Without it, TypeScript assumes the element exists.', 'Mengakses array atau record dengan index menghasilkan T | undefined, jadi kode harus menangani "tidak ada", misalnya elemen pertama dari list kosong. Tanpa flag ini, TypeScript menganggap elemennya selalu ada.'),
    },
  },
  {
    slug: 'ci',
    title: bi('Step 4: CI and the roadmap', 'Langkah 4: CI dan roadmap'),
    what: bi('Add a GitHub Actions job that runs install, lint, format check, typecheck and tests on every push, plus a README skeleton and a roadmap with checkboxes.', 'Tambahkan job GitHub Actions yang menjalankan install, lint, cek format, typecheck, dan test di setiap push, plus kerangka README dan roadmap dengan checkbox.'),
    why: bi('From now on a milestone is done only when CI is green. Adding CI before code means every later step is checked the same way on a clean machine.', 'Mulai sekarang milestone dianggap selesai hanya jika CI hijau. Menambahkan CI sebelum kode berarti setiap langkah berikutnya dicek dengan cara yang sama di mesin bersih.'),
    todo: [
      bi('Create .github/workflows/ci.yml.', 'Buat .github/workflows/ci.yml.'),
      bi('Write README.md (what the repo is) and docs/roadmap.md (milestones as checkboxes).', 'Tulis README.md (apa isi repo) dan docs/roadmap.md (milestone sebagai checkbox).'),
      bi('Commit and push; open the Actions tab and watch the run.', 'Commit dan push; buka tab Actions dan lihat run-nya.'),
    ],
    blocks: [{ commit: '1869733', path: '.github/workflows/ci.yml', lang: 'yaml' }],
    check: bi('The Actions run on GitHub is green.', 'Run di tab Actions GitHub berwarna hijau.'),
    question: {
      q: bi('Why `npm ci` in CI instead of `npm install`?', 'Kenapa `npm ci` di CI, bukan `npm install`?'),
      a: bi('`npm ci` installs exactly what package-lock.json says and fails if it does not match package.json, so CI tests the same dependency versions you committed.', '`npm ci` memasang persis sesuai package-lock.json dan gagal jika tidak cocok dengan package.json, jadi CI menguji versi dependency yang sama dengan yang kamu commit.'),
    },
  },
  {
    slug: 'algorithm',
    title: bi('Step 5: Part 1 algorithms, tests first', 'Langkah 5: Algoritma Part 1, test dulu'),
    what: bi('Three functions without a framework: total PAID amount per user (HashMap + sort), a sliding-window rate limiter, and bracket matching with a stack. Write the edge-case tests first, see them fail, then implement.', 'Tiga fungsi tanpa framework: total PAID per user (HashMap + sort), rate limiter sliding window, dan pencocokan kurung dengan stack. Tulis test edge case dulu, lihat gagal, lalu implementasi.'),
    why: bi('In the test this is a fixed 20-minute block. Tests named after edge cases (empty input, wrong status, ties, window boundary) show the examiner what you considered, since there is no discussion.', 'Di tes ini blok 20 menit yang tetap. Test yang dinamai sesuai edge case (input kosong, status salah, seri, batas window) menunjukkan ke penguji apa yang kamu pertimbangkan, karena tidak ada diskusi.'),
    todo: [
      bi('Add part1-algorithm/package.json with "type": "module" so Node 24 runs the .ts tests directly.', 'Tambahkan part1-algorithm/package.json dengan "type": "module" agar Node 24 menjalankan test .ts langsung.'),
      bi('Write each test file, run `npm run test:algo` and see it fail.', 'Tulis tiap file test, jalankan `npm run test:algo`, dan lihat gagal.'),
      bi('Implement until green; put the complexity in a comment.', 'Implementasi sampai hijau; tulis kompleksitas di komentar.'),
    ],
    blocks: [
      { commit: '1956d0a', path: 'part1-algorithm/package.json', lang: 'json' },
      { commit: '1956d0a', path: 'part1-algorithm/tsconfig.json', lang: 'json' },
      { commit: '1956d0a', path: 'part1-algorithm/test/summarize-payments.test.ts', lang: 'ts' },
      { commit: '1956d0a', path: 'part1-algorithm/src/summarize-payments.ts', lang: 'ts' },
      { commit: '08da6ed', path: 'part1-algorithm/test/rate-limiter.test.ts', lang: 'ts' },
      { commit: '08da6ed', path: 'part1-algorithm/src/rate-limiter.ts', lang: 'ts' },
      { commit: 'c3bc90b', path: 'part1-algorithm/test/brackets.test.ts', lang: 'ts' },
      { commit: 'c3bc90b', path: 'part1-algorithm/src/brackets.ts', lang: 'ts' },
    ],
    check: bi('`npm run test:algo` shows 16 pass, 0 fail; `npm run typecheck` is clean.', '`npm run test:algo` menampilkan 16 lulus, 0 gagal; `npm run typecheck` bersih.'),
    question: {
      q: bi('Why must the rate limiter not record rejected requests?', 'Kenapa rate limiter tidak boleh mencatat request yang ditolak?'),
      a: bi('A client that keeps retrying would keep its window full forever and never get back in. Recording only allowed hits lets the window empty as time passes.', 'Klien yang terus mencoba akan membuat window-nya penuh selamanya dan tidak pernah bisa masuk lagi. Hanya mencatat hit yang diizinkan membuat window mengosong seiring waktu.'),
    },
  },
  {
    slug: 'api-setup',
    title: bi('Step 6: API tooling and a separate test database', 'Langkah 6: Tooling API dan database test terpisah'),
    what: bi('Install NestJS, Prisma and Jest, give part2-api its own tsconfig (decorators on), add a Prisma datasource without models yet, and a Jest setup that migrates a separate test.db before the tests.', 'Pasang NestJS, Prisma, dan Jest, beri part2-api tsconfig sendiri (decorator aktif), tambahkan datasource Prisma tanpa model dulu, dan setup Jest yang memigrasi test.db terpisah sebelum test berjalan.'),
    why: bi('Tests must never touch your dev data. globalSetup runs `prisma migrate deploy` on test.db once per run, and setup-env points DATABASE_URL at it, so `npm test` needs no .env and no running server.', 'Test tidak boleh menyentuh data dev. globalSetup menjalankan `prisma migrate deploy` ke test.db sekali per run, dan setup-env mengarahkan DATABASE_URL ke sana, jadi `npm test` tidak butuh .env dan tidak butuh server yang berjalan.'),
    todo: [
      bi('Install the runtime and dev dependencies below.', 'Pasang dependency runtime dan dev di bawah.'),
      bi('Create part2-api/tsconfig.json and tsconfig.build.json.', 'Buat part2-api/tsconfig.json dan tsconfig.build.json.'),
      bi('Create the Prisma datasource, .env.example, jest.config.js and the three test helpers.', 'Buat datasource Prisma, .env.example, jest.config.js, dan tiga helper test.'),
    ],
    blocks: [
      cmd('Install', 'Pasang', 'npm i @nestjs/common@^11 @nestjs/core@^11 @nestjs/platform-express@^11 @prisma/client@^6 \\\n  class-transformer@^0.5 class-validator@^0.15 reflect-metadata@^0.2 rxjs@^7\nnpm i -D @nestjs/testing@^11 prisma@^6 jest@^29 ts-jest@^29 @types/jest@^29 \\\n  supertest@^7 @types/supertest @types/express@^5 ts-node@^10\ncp .env.example .env   # PowerShell: Copy-Item .env.example .env'),
      { commit: '179cc07', path: 'part2-api/tsconfig.json', lang: 'json' },
      { commit: '179cc07', path: 'part2-api/tsconfig.build.json', lang: 'json' },
      { commit: '179cc07', path: 'part2-api/prisma/schema.prisma' },
      { commit: '179cc07', path: '.env.example' },
      { commit: '179cc07', path: 'jest.config.js', lang: 'javascript' },
      { commit: '179cc07', path: 'part2-api/test/test-db.ts', lang: 'ts' },
      { commit: '179cc07', path: 'part2-api/test/global-setup.ts', lang: 'ts' },
      { commit: '179cc07', path: 'part2-api/test/setup-env.ts', lang: 'ts' },
    ],
    check: bi('`npx prisma generate` works and `npm run typecheck` is clean.', '`npx prisma generate` berjalan dan `npm run typecheck` bersih.'),
    question: {
      q: bi('migrate dev or migrate deploy in tests and CI?', 'migrate dev atau migrate deploy di test dan CI?'),
      a: bi('migrate deploy: it only applies migrations that already exist and never creates or resets anything. migrate dev is for creating a new migration on your machine.', 'migrate deploy: hanya menerapkan migrasi yang sudah ada dan tidak pernah membuat atau mereset apa pun. migrate dev untuk membuat migrasi baru di mesinmu.'),
    },
  },
  {
    slug: 'env',
    title: bi('Step 7: Fail fast on bad config', 'Langkah 7: Gagal cepat saat config salah'),
    what: bi('validateEnv checks DATABASE_URL (a SQLite file URL) and PORT (1-65535, default 3000) with class-validator, and main.ts calls it before creating the app.', 'validateEnv memeriksa DATABASE_URL (URL file SQLite) dan PORT (1-65535, default 3000) dengan class-validator, dan main.ts memanggilnya sebelum membuat app.'),
    why: bi('A wrong config should stop the deploy at once with a clear message, not fail on the first request. The message names the variable, never its value, because values can be secrets.', 'Config yang salah harus menghentikan deploy saat itu juga dengan pesan jelas, bukan gagal di request pertama. Pesannya menyebut nama variabel, tidak pernah nilainya, karena nilai bisa berupa secret.'),
    todo: [bi('Write env.spec.ts first.', 'Tulis env.spec.ts dulu.'), bi('Implement src/config/env.ts until green.', 'Implementasi src/config/env.ts sampai hijau.')],
    blocks: [
      { commit: '444d972', path: 'part2-api/test/env.spec.ts', lang: 'ts' },
      { commit: '444d972', path: 'part2-api/src/config/env.ts', lang: 'ts' },
    ],
    check: bi('`npx jest --runInBand part2-api/test/env.spec.ts` is green.', '`npx jest --runInBand part2-api/test/env.spec.ts` hijau.'),
    question: {
      q: bi('Why does env.ts import reflect-metadata itself?', 'Kenapa env.ts meng-import reflect-metadata sendiri?'),
      a: bi('It runs before Nest is loaded, and class-transformer decorators need the metadata API. Without the import, the first decorator throws.', 'File ini berjalan sebelum Nest dimuat, dan decorator class-transformer butuh API metadata. Tanpa import itu, decorator pertama akan error.'),
    },
  },
  {
    slug: 'errors',
    title: bi('Step 8: One error shape, no leaks', 'Langkah 8: Satu bentuk error, tanpa bocor'),
    what: bi('errorBody() builds { statusCode, error, message }. AllExceptionsFilter keeps the status and message of Nest HttpExceptions and turns anything else into a generic 500, with the stack only in the server log.', 'errorBody() menyusun { statusCode, error, message }. AllExceptionsFilter mempertahankan status dan pesan HttpException Nest dan mengubah yang lain menjadi 500 generik, dengan stack hanya di log server.'),
    why: bi('Examiners look for consistent errors and no stack traces. Doing it once, globally, means no endpoint can forget it.', 'Penguji mencari error yang konsisten dan tanpa stack trace. Mengerjakannya sekali secara global berarti tidak ada endpoint yang bisa lupa.'),
    todo: [bi('Write the filter spec with a mocked ArgumentsHost.', 'Tulis spec filter dengan ArgumentsHost tiruan.'), bi('Implement error-body.ts and all-exceptions.filter.ts.', 'Implementasi error-body.ts dan all-exceptions.filter.ts.')],
    blocks: [
      { commit: '0bcbd7b', path: 'part2-api/test/mock-http-host.ts', lang: 'ts' },
      { commit: '0bcbd7b', path: 'part2-api/test/all-exceptions.filter.spec.ts', lang: 'ts' },
      { commit: '0bcbd7b', path: 'part2-api/src/common/filters/error-body.ts', lang: 'ts' },
      { commit: '0bcbd7b', path: 'part2-api/src/common/filters/all-exceptions.filter.ts', lang: 'ts' },
    ],
    check: bi('The filter spec is green: 400 keeps its message, an unknown error becomes a generic 500 and the detail is logged.', 'Spec filter hijau: 400 mempertahankan pesannya, error tak dikenal menjadi 500 generik dan detailnya dicatat di log.'),
    question: {
      q: bi('Why never send err.stack to the client?', 'Kenapa err.stack tidak boleh dikirim ke klien?'),
      a: bi('It reveals file paths, library versions and sometimes query text, which help an attacker. Log it and return a generic message.', 'Stack membocorkan path file, versi library, dan kadang teks query, yang membantu penyerang. Catat di log dan kembalikan pesan generik.'),
    },
  },
  {
    slug: 'skeleton',
    title: bi('Step 9: App skeleton: /health, /api/v1, ValidationPipe', 'Langkah 9: Kerangka app: /health, /api/v1, ValidationPipe'),
    what: bi('PrismaService, /health with a SELECT 1, AppModule, main.ts, and configureApp: the /api/v1 prefix (health excluded), the global ValidationPipe (whitelist, forbidNonWhitelisted, transform) and the filter. Tests boot the same app through createApp.', 'PrismaService, /health dengan SELECT 1, AppModule, main.ts, dan configureApp: prefix /api/v1 (health dikecualikan), ValidationPipe global (whitelist, forbidNonWhitelisted, transform), dan filter. Test menjalankan app yang sama lewat createApp.'),
    why: bi('These guardrails apply to every endpoint you add later. Sharing configureApp between main.ts and the tests means the tests check the real setup, not a copy.', 'Guardrail ini berlaku untuk setiap endpoint yang ditambahkan nanti. Memakai configureApp yang sama di main.ts dan test berarti test mengecek setup asli, bukan salinannya.'),
    todo: [
      bi('Write app.spec.ts: /health is 200 at the root, 404 under /api/v1, unknown routes give the uniform shape, 503 when the DB is down.', 'Tulis app.spec.ts: /health 200 di root, 404 di bawah /api/v1, route tak dikenal memberi bentuk seragam, 503 saat DB mati.'),
      bi('Add the Prisma module, health controller, configure-app.ts, app.module.ts, main.ts.', 'Tambahkan module Prisma, health controller, configure-app.ts, app.module.ts, main.ts.'),
    ],
    blocks: [
      { commit: '96ca7e4', path: 'part2-api/src/prisma/prisma.service.ts', lang: 'ts' },
      { commit: '96ca7e4', path: 'part2-api/src/prisma/prisma.module.ts', lang: 'ts' },
      { commit: '96ca7e4', path: 'part2-api/src/health/health.controller.ts', lang: 'ts' },
      { commit: '96ca7e4', path: 'part2-api/src/configure-app.ts', lang: 'ts' },
      { commit: '96ca7e4', path: 'part2-api/src/app.module.ts', lang: 'ts' },
      { commit: '96ca7e4', path: 'part2-api/src/main.ts', lang: 'ts' },
      { commit: '96ca7e4', path: 'part2-api/test/create-app.ts', lang: 'ts' },
      { commit: '96ca7e4', path: 'part2-api/test/app.spec.ts', lang: 'ts' },
    ],
    check: bi('`npm test` is green, and `npm run build` then `DATABASE_URL=postgres://x node part2-api/dist/main.js` exits 1 with "Invalid environment".', '`npm test` hijau, dan `npm run build` lalu `DATABASE_URL=postgres://x node part2-api/dist/main.js` keluar dengan kode 1 dan pesan "Invalid environment".'),
    question: {
      q: bi('Why keep /health outside /api/v1?', 'Kenapa /health di luar /api/v1?'),
      a: bi('Load balancers and Kubernetes probes call it; they must not break when the API version changes to /v2.', 'Load balancer dan probe Kubernetes memanggilnya; probe itu tidak boleh rusak saat versi API berubah ke /v2.'),
    },
  },
  {
    slug: 'schema',
    title: bi('Step 10: Schema, migration and seed', 'Langkah 10: Schema, migrasi, dan seed'),
    what: bi('Model User and Ticket (enums, relation with onDelete: SetNull, @@index([status, createdAt]), @@index([assigneeId])), create the init migration, and an idempotent seed with db:setup.', 'Model User dan Ticket (enum, relasi dengan onDelete: SetNull, @@index([status, createdAt]), @@index([assigneeId])), buat migrasi init, dan seed idempoten dengan db:setup.'),
    why: bi('The list filters by status and sorts newest first, so that index; SQLite does not index foreign keys itself. The seed runs again and again (resets, CI, new teammates), so it must be safe to repeat.', 'Daftar memfilter status dan mengurutkan terbaru, jadi index itu; SQLite tidak meng-index foreign key sendiri. Seed dijalankan berulang (reset, CI, anggota baru), jadi harus aman diulang.'),
    todo: [
      bi('Write prisma-schema.spec.ts and reset-db.ts first.', 'Tulis prisma-schema.spec.ts dan reset-db.ts dulu.'),
      bi('Add the models, then run `npx prisma migrate dev --name init`.', 'Tambahkan model, lalu jalankan `npx prisma migrate dev --name init`.'),
      bi('Write seed.ts (upsert users, tickets only when empty) and the db scripts.', 'Tulis seed.ts (upsert user, ticket hanya saat kosong) dan script db.'),
    ],
    blocks: [
      { commit: '30c2301', path: 'part2-api/prisma/schema.prisma' },
      cmd('Create the migration', 'Buat migrasinya', 'npx prisma migrate dev --name init\n# writes part2-api/prisma/migrations/<time>_init/migration.sql and regenerates the client'),
      { commit: '30c2301', path: 'part2-api/test/reset-db.ts', lang: 'ts' },
      { commit: '30c2301', path: 'part2-api/test/prisma-schema.spec.ts', lang: 'ts' },
      { commit: 'bfc884a', path: 'part2-api/prisma/seed.ts', lang: 'ts' },
    ],
    check: bi('Tests are green, and `npm run db:setup` twice leaves the same counts (2 users, 4 tickets).', 'Test hijau, dan `npm run db:setup` dua kali menghasilkan jumlah yang sama (2 user, 4 ticket).'),
    question: {
      q: bi('What makes the seed idempotent?', 'Apa yang membuat seed idempoten?'),
      a: bi('Users are upserted on their unique email, and tickets are only created when the table is empty. Running it twice changes nothing.', 'User di-upsert pada email uniknya, dan ticket hanya dibuat saat tabel kosong. Menjalankannya dua kali tidak mengubah apa pun.'),
    },
  },
  {
    slug: 'prisma-filter',
    title: bi('Step 11: Map Prisma errors in one place', 'Langkah 11: Petakan error Prisma di satu tempat'),
    what: bi('PrismaExceptionFilter maps P2025 to 404, P2002 to 409 and P2003 to 400 with generic messages, logs any other code and answers 500. It is registered after the catch-all filter.', 'PrismaExceptionFilter memetakan P2025 ke 404, P2002 ke 409, dan P2003 ke 400 dengan pesan generik, mencatat kode lain dan membalas 500. Didaftarkan setelah filter catch-all.'),
    why: bi('Services stay free of database error codes; a delete is one call and a missing row becomes 404 on its own. Nest tries the last registered global filter first, so the specific one goes last.', 'Service bebas dari kode error database; delete cukup satu panggilan dan baris yang tidak ada otomatis menjadi 404. Nest mencoba filter global yang terakhir didaftarkan lebih dulu, jadi yang spesifik ditaruh terakhir.'),
    todo: [bi('Write the filter spec for each code.', 'Tulis spec filter untuk setiap kode.'), bi('Implement the filter and register it in configureApp.', 'Implementasi filter dan daftarkan di configureApp.')],
    blocks: [
      { commit: 'c0bc758', path: 'part2-api/test/prisma-exception.filter.spec.ts', lang: 'ts' },
      { commit: 'c0bc758', path: 'part2-api/src/common/filters/prisma-exception.filter.ts', lang: 'ts' },
      { commit: 'c0bc758', path: 'part2-api/src/configure-app.ts', lang: 'ts' },
    ],
    check: bi('The filter spec is green and the body never contains table or column names.', 'Spec filter hijau dan body tidak pernah memuat nama tabel atau kolom.'),
    question: {
      q: bi('When is 409 right instead of 400?', 'Kapan 409 lebih tepat daripada 400?'),
      a: bi('400 means the request itself is wrong. 409 means it is valid but conflicts with the current state, such as a duplicate unique value or an illegal status move.', '400 berarti request-nya sendiri salah. 409 berarti request valid tetapi bertentangan dengan state saat ini, misalnya nilai unik yang duplikat atau perpindahan status yang ilegal.'),
    },
  },
  {
    slug: 'dtos',
    title: bi('Step 12: DTOs: the input rules', 'Langkah 12: DTO: aturan input'),
    what: bi('CreateTicketDto (title trimmed, 3-100 chars; optional priority and assigneeId), ListTicketsQuery (status, page, limit max 50) and UpdateStatusDto, all with class-validator.', 'CreateTicketDto (title di-trim, 3-100 karakter; priority dan assigneeId opsional), ListTicketsQuery (status, page, limit maks 50), dan UpdateStatusDto, semuanya dengan class-validator.'),
    why: bi('With whitelist + forbidNonWhitelisted, the DTO is an allowlist: any field it does not declare is a 400, which stops mass assignment. The enums come from the Prisma schema, so there is one source of truth.', 'Dengan whitelist + forbidNonWhitelisted, DTO menjadi allowlist: field yang tidak dideklarasikan dibalas 400, yang menghentikan mass assignment. Enum-nya diambil dari schema Prisma, jadi hanya ada satu sumber kebenaran.'),
    todo: [bi('Create the three DTO files under src/tickets/dto.', 'Buat tiga file DTO di src/tickets/dto.')],
    blocks: [
      { commit: 'a0e2306', path: 'part2-api/src/tickets/dto/create-ticket.dto.ts', lang: 'ts' },
      { commit: 'a0e2306', path: 'part2-api/src/tickets/dto/list-tickets.query.ts', lang: 'ts' },
      { commit: 'a0e2306', path: 'part2-api/src/tickets/dto/update-status.dto.ts', lang: 'ts' },
    ],
    check: bi('`npm run typecheck` is clean (the next step tests them over HTTP).', '`npm run typecheck` bersih (langkah berikutnya mengujinya lewat HTTP).'),
    question: {
      q: bi('Why trim the title before @Length?', 'Kenapa title di-trim sebelum @Length?'),
      a: bi('Otherwise "   " (three spaces) passes the 3-character rule. Transform runs before validation, so the rule sees the trimmed value.', 'Kalau tidak, "   " (tiga spasi) lolos aturan 3 karakter. Transform berjalan sebelum validasi, jadi aturannya melihat nilai yang sudah di-trim.'),
    },
  },
  {
    slug: 'tickets',
    title: bi('Step 13: Ticket endpoints and the atomic status update', 'Langkah 13: Endpoint ticket dan update status atomik'),
    what: bi('A thin controller and a service: POST 201, GET with filter + pagination + meta, PATCH /:id/status following OPEN -> IN_PROGRESS -> DONE with one updateMany (0 rows split into 404 vs 409), DELETE 204.', 'Controller tipis dan service: POST 201, GET dengan filter + pagination + meta, PATCH /:id/status mengikuti OPEN -> IN_PROGRESS -> DONE dengan satu updateMany (0 baris dipisah menjadi 404 vs 409), DELETE 204.'),
    why: bi('Read-then-write lets two concurrent requests both pass the status check. Putting the allowed statuses in the WHERE of one updateMany makes check and write atomic. The e2e spec fires two PATCH calls at once and expects exactly 200 and 409.', 'Baca-lalu-tulis membiarkan dua request bersamaan sama-sama lolos cek status. Menaruh status yang diizinkan di WHERE satu updateMany membuat cek dan tulis atomik. Spec e2e mengirim dua PATCH bersamaan dan mengharapkan tepat 200 dan 409.'),
    todo: [
      bi('Write tickets.spec.ts: one case per rule (validation, filter, pagination, every illegal move, race, delete).', 'Tulis tickets.spec.ts: satu case per aturan (validasi, filter, pagination, setiap perpindahan ilegal, race, delete).'),
      bi('Implement the service, the controller, the module, and import it in AppModule.', 'Implementasi service, controller, module, lalu import di AppModule.'),
    ],
    blocks: [
      { commit: 'e0a75d9', path: 'part2-api/src/tickets/tickets.service.ts', lang: 'ts' },
      { commit: 'e0a75d9', path: 'part2-api/src/tickets/tickets.controller.ts', lang: 'ts' },
      { commit: 'e0a75d9', path: 'part2-api/src/tickets/tickets.module.ts', lang: 'ts' },
      { commit: 'e0a75d9', path: 'part2-api/src/app.module.ts', lang: 'ts' },
      { commit: 'e0a75d9', path: 'part2-api/test/tickets.spec.ts', lang: 'ts' },
    ],
    check: bi('`npm test` is green (56 API tests at this point) and the race test passes.', '`npm test` hijau (56 test API pada tahap ini) dan test race lulus.'),
    question: {
      q: bi('Why updateMany and not update for the status change?', 'Kenapa updateMany, bukan update, untuk ganti status?'),
      a: bi('update only accepts unique fields in where. updateMany can add status IN (allowed), so the database applies the change only when the move is legal, in one statement.', 'update hanya menerima field unik di where. updateMany bisa menambah status IN (yang diizinkan), jadi database hanya menerapkan perubahan saat perpindahannya sah, dalam satu statement.'),
    },
  },
  {
    slug: 'review',
    title: bi('Step 14: Part 3, vulnerable vs fixed', 'Langkah 14: Part 3, rentan vs fixed'),
    what: bi('A separate Prisma schema for the review (User with role and passwordHash, Ticket, AuditLog), a ticket-service.ts that is insecure on purpose, its fixed twin with the same function signatures, and one test file that runs each exploit against both.', 'Schema Prisma terpisah untuk review (User dengan role dan passwordHash, Ticket, AuditLog), ticket-service.ts yang sengaja tidak aman, kembaran fixed dengan signature fungsi yang sama, dan satu file test yang menjalankan setiap eksploit ke keduanya.'),
    why: bi('A finding with a working exploit is a fact, not an opinion. In the real test the vulnerable file is given to you; writing one teaches you what to look for: SQL injection, hardcoded secrets, IDOR, mass assignment, N+1, missing transactions, swallowed errors.', 'Temuan dengan eksploit yang terbukti adalah fakta, bukan opini. Di tes sungguhan file rentan diberikan; menulisnya sendiri mengajarkan apa yang dicari: SQL injection, secret di kode, IDOR, mass assignment, N+1, tanpa transaksi, error yang ditelan.'),
    todo: [
      bi('Add the review schema (generated into part3-review/generated) and a second Jest project.', 'Tambahkan schema review (di-generate ke part3-review/generated) dan project Jest kedua.'),
      bi('Write the vulnerable file, then the fixed one, then review.spec.ts.', 'Tulis file rentan, lalu yang fixed, lalu review.spec.ts.'),
      bi('Write docs/review-findings.md as problem / impact / fix, security first.', 'Tulis docs/review-findings.md sebagai masalah / dampak / perbaikan, security dulu.'),
    ],
    blocks: [
      { commit: '3907090', path: 'part3-review/prisma/schema.prisma' },
      { commit: '3907090', path: 'part3-review/types.ts', lang: 'ts' },
      { commit: '994f5fe', path: 'part3-review/vulnerable/ticket-service.ts', lang: 'ts' },
      { commit: '7be7cc3', path: 'part3-review/fixed/ticket-service.ts', lang: 'ts' },
      { commit: '7be7cc3', path: 'part3-review/test/global-setup.ts', lang: 'ts' },
      { commit: '7be7cc3', path: 'part3-review/test/review.spec.ts', lang: 'ts' },
    ],
    check: bi('`npx jest --runInBand --selectProjects review` is green (17 tests at this point; 23 after findings 9 and 10).', '`npx jest --runInBand --selectProjects review` hijau (17 test pada tahap ini; 23 setelah temuan 9 dan 10).'),
    question: {
      q: bi('What is the difference between $queryRaw and $queryRawUnsafe?', 'Apa beda $queryRaw dan $queryRawUnsafe?'),
      a: bi('$queryRaw is a tagged template that sends each ${} as a bound parameter. $queryRawUnsafe takes a plain string, so anything interpolated into it becomes SQL text.', '$queryRaw adalah tagged template yang mengirim setiap ${} sebagai parameter terikat. $queryRawUnsafe menerima string biasa, jadi apa pun yang diinterpolasi menjadi teks SQL.'),
    },
  },
  {
    slug: 'production',
    title: bi('Step 15: Production problems (after the test scope)', 'Langkah 15: Masalah produksi (di luar cakupan tes)'),
    what: bi('Four additions on the same API, each test first: an X-Request-Id on every response and error, a per-IP rate limit (429 + Retry-After) reusing the Part 1 window, an idempotent POST with an Idempotency-Key table, and cursor pagination with ?after.', 'Empat tambahan di API yang sama, masing-masing test dulu: X-Request-Id di setiap respons dan error, rate limit per IP (429 + Retry-After) yang memakai ulang window Part 1, POST idempoten dengan tabel Idempotency-Key, dan paging cursor dengan ?after.'),
    why: bi('Not needed to pass the 90 minutes, but they are the follow-up questions a real ticket API meets: "how do you trace an error", "what if one client floods you", "what about double submit", "why does paging repeat rows".', 'Tidak wajib untuk lulus 90 menit, tetapi ini pertanyaan lanjutan yang dihadapi API ticket sungguhan: "bagaimana melacak error", "bagaimana jika satu klien membanjiri", "bagaimana dengan submit ganda", "kenapa paging mengulang baris".'),
    todo: [
      bi('Request id: middleware first in configureApp; filters add requestId.', 'Request id: middleware pertama di configureApp; filter menambahkan requestId.'),
      bi('Rate limit: SlidingWindowLimiter + RateLimitGuard on the tickets controller; limits from env.', 'Rate limit: SlidingWindowLimiter + RateLimitGuard di controller ticket; batas dari env.'),
      bi('Idempotency: `npx prisma migrate dev --name add_idempotency_keys`, then ticket + key in one transaction.', 'Idempotency: `npx prisma migrate dev --name add_idempotency_keys`, lalu ticket + key dalam satu transaksi.'),
      bi('Cursor: ?after=<id>, take limit + 1, meta.nextCursor.', 'Cursor: ?after=<id>, take limit + 1, meta.nextCursor.'),
    ],
    blocks: [
      { commit: '58b7b6c', path: 'part2-api/src/common/request-id.ts', lang: 'ts' },
      { commit: '340c657', path: 'part2-api/src/common/rate-limit/sliding-window.ts', lang: 'ts' },
      { commit: '340c657', path: 'part2-api/src/common/rate-limit/rate-limit.guard.ts', lang: 'ts' },
      { commit: '340c657', path: 'part2-api/src/common/rate-limit/rate-limit.module.ts', lang: 'ts' },
      { commit: 'f2b5add', path: 'part2-api/src/tickets/tickets.service.ts', lang: 'ts', note: bi('The service after both idempotency and cursor paging.', 'Service setelah idempotency dan paging cursor.') },
    ],
    check: bi('`npm test` is green (103 Jest tests across 11 suites).', '`npm test` hijau (103 test Jest di 11 suite).'),
    question: {
      q: bi('Which of the four would you add first to a real API, and why?', 'Mana dari keempatnya yang kamu tambahkan pertama di API sungguhan, dan kenapa?'),
      a: bi('The request id: it costs a few lines and makes every other problem debuggable, because each generic error can be matched to its log entry.', 'Request id: hanya beberapa baris dan membuat setiap masalah lain bisa di-debug, karena setiap error generik bisa dicocokkan dengan entri log-nya.'),
    },
  },
  {
    slug: 'finish',
    title: bi('Step 16: Run it, document it, ship it', 'Langkah 16: Jalankan, dokumentasikan, kirim'),
    what: bi('Move the Prisma settings to prisma.config.ts, make the README runnable in 4 commands, write short ADRs, and push with CI green.', 'Pindahkan pengaturan Prisma ke prisma.config.ts, buat README bisa dijalankan dengan 4 perintah, tulis ADR singkat, lalu push dengan CI hijau.'),
    why: bi('A reviewer should run your work without asking you anything. The README is the first thing they read; ADRs explain the choices (SQLite, global filters, updateMany) in a few lines each.', 'Reviewer harus bisa menjalankan hasil kerjamu tanpa bertanya. README adalah yang pertama dibaca; ADR menjelaskan pilihan (SQLite, filter global, updateMany) masing-masing dalam beberapa baris.'),
    todo: [
      bi('Add prisma.config.ts (it loads .env itself, because Prisma stops doing so once a config file exists).', 'Tambahkan prisma.config.ts (memuat .env sendiri, karena Prisma berhenti melakukannya begitu ada file config).'),
      bi('Run the four commands below on a clean clone.', 'Jalankan empat perintah di bawah pada clone yang bersih.'),
      bi('Write docs/decisions/*.md and tick the roadmap; push and check CI.', 'Tulis docs/decisions/*.md dan centang roadmap; push lalu cek CI.'),
    ],
    blocks: [
      { commit: 'f6c77d0', path: 'prisma.config.ts', lang: 'ts' },
      cmd('Run it (PowerShell works the same, use Copy-Item for the copy)', 'Jalankan (PowerShell sama, pakai Copy-Item untuk menyalin)', 'npm ci\ncp .env.example .env\nnpm run db:setup     # migrate deploy + idempotent seed\nnpm start            # build, then http://localhost:3000/health\n\nnpm test             # all parts, own test databases\nnpm run lint && npm run typecheck'),
    ],
    check: bi('A fresh clone runs with the 4 commands, `npm test` is green, and the CI run on main is green.', 'Clone baru berjalan dengan 4 perintah, `npm test` hijau, dan run CI di main hijau.'),
    question: {
      q: bi('What should a README for a take-home or live test contain first?', 'Apa yang harus ada pertama di README untuk tes take-home atau live?'),
      a: bi('How to run it in as few commands as possible, then the endpoints with their status codes, then your assumptions and trade-offs. The reader decides in the first minute whether they can try it.', 'Cara menjalankannya dengan perintah sesedikit mungkin, lalu endpoint beserta status code-nya, lalu asumsi dan trade-off. Pembaca memutuskan di menit pertama apakah mereka bisa mencobanya.'),
    },
  },
];

// ---------- read code ----------

const git = (args: string[]) => execFileSync('git', ['-C', TECH, ...args], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
const short = (commit: string) => (commit === 'HEAD' ? git(['rev-parse', '--short', 'HEAD']).trim() : commit);
const show = (commit: string, path: string) => git(['show', `${commit}:${path}`]).replace(/\r/g, '').replace(/\n+$/, '');
const langOf = (path: string) => (path.endsWith('.prisma') ? 'prisma' : path.endsWith('.ts') ? 'ts' : path.endsWith('.json') ? 'json' : path.endsWith('.yml') ? 'yaml' : 'text');
const fenceFor = (code: string) => '`'.repeat(Math.max(3, ...[...code.matchAll(/`+/g)].map((m) => m[0].length + 1)));

interface Resolved {
  title: Bi;
  lang: string;
  code: string;
  path?: string;
  note?: Bi;
}
function resolveBlock(b: Block): Resolved {
  if ('title' in b) return { title: b.title, lang: b.lang, code: b.code };
  const c = short(b.commit);
  return {
    title: bi(`${b.path} (commit ${c})`, `${b.path} (commit ${c})`),
    lang: b.lang ?? langOf(b.path),
    code: show(b.commit, b.path),
    path: b.path,
    note: b.note,
  };
}

// ---------- write ----------

if (!existsSync(join(TECH, 'part2-api'))) throw new Error(`Not the core-learn-technical repo: ${TECH}`);
const resolved = steps.map((s) => ({ ...s, blocks: s.blocks.map(resolveBlock) }));

const md: string[] = [
  '# Build guide: core-learn-technical from an empty folder',
  '',
  'Type-along guide in the order this repo was built. Every file below is shown exactly as it was',
  'committed at that step (`git show <commit>:<path>`), so you can rebuild it and compare with the',
  'real history. Each step ends with a check that must pass before you move on.',
  '',
  `Generated by \`core-learn/scripts/generate-mgs-build-guide.ts\`; the same steps, in English and`,
  'Indonesian, are in core-learn under Focus > "MGS: Build it yourself". For annotated screenshots of',
  'the result see [walkthrough.md](walkthrough.md) and the core-learn Lab.',
  '',
  ...resolved.map((s, i) => `${i + 1}. [${s.title.en.replace(/^Step \d+: /, '')}](#${s.title.en.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-')})`),
  '',
];
for (const s of resolved) {
  md.push(`## ${s.title.en}`, '', s.what.en, '', `**Why now:** ${s.why.en}`, '', '**Do:**', '', ...s.todo.map((t, i) => `${i + 1}. ${t.en}`), '');
  for (const b of s.blocks) {
    const f = fenceFor(b.code);
    md.push(`**${b.path ? `\`${b.path}\`` : b.title.en}**${b.path ? ` (commit \`${b.title.en.match(/commit (\w+)/)?.[1]}\`)` : ''}${b.note ? `: ${b.note.en}` : ''}`, '', `${f}${b.lang === 'text' ? '' : b.lang}`, b.code, f, '');
  }
  md.push(`**Done when:** ${s.check.en}`, '', `**Check yourself:** ${s.question.q.en}`, '', `> ${s.question.a.en}`, '');
}
writeFileSync(OUT_MD, md.join('\n'));

const topics = resolved.map((s, i) => ({
  id: `mgs-build-${String(i + 1).padStart(2, '0')}-${s.slug}`,
  title: s.title,
  what: s.what,
  why: s.why,
  tellIt: bi(`Done when: ${s.check.en}`, `Selesai bila: ${s.check.id}`),
  flow: s.todo,
  snippets: s.blocks.map((b) => ({
    title: b.note ? bi(`${b.title.en}: ${b.note.en}`, `${b.title.id}: ${b.note.id}`) : b.title,
    language: b.lang,
    code: b.code,
  })),
  code: [...new Set(s.blocks.flatMap((b) => (b.path ? [b.path] : [])))].filter((p) => existsSync(join(TECH, p))),
  questions: [s.question],
}));
writeFileSync(
  OUT_TS,
  `// Generated by scripts/generate-mgs-build-guide.ts from the real history of core-learn-technical.\n` +
    `// Each snippet is a file exactly as committed at that step. Do not edit by hand; rerun the script.\n` +
    `import type { FocusTopic } from '../../core/focus.ts';\n\n` +
    `export const mgsBuildTopics: FocusTopic[] = ${JSON.stringify(topics, null, 2)};\n`,
);
const guide = {
  schema: 1,
  id: 'mgs-build',
  source: { repo: 'core-learn-technical', commit: short('HEAD') },
  steps: resolved.map((s, i) => ({
    id: topics[i].id,
    title: s.title,
    what: s.what,
    why: s.why,
    todo: s.todo,
    doneWhen: s.check,
    snippets: s.blocks.map((b, j) => ({ title: topics[i].snippets[j].title, lang: b.lang, ...(b.path ? { path: b.path } : {}), code: b.code })),
    question: s.question,
  })),
};
writeFileSync(OUT_JSON, JSON.stringify(guide, null, 2) + '\n');

console.log(`wrote ${OUT_MD}, ${OUT_JSON} and ${OUT_TS}: ${topics.length} steps, ${topics.reduce((n, t) => n + t.snippets.length, 0)} code blocks`);
