# Театральний щоденник

Особистий театральний щоденник для будь-кого: вистави, які бачили й хочете побачити, оцінки трояндами, рецензії, квитки, фото, компаньйони, друзі, лічильник по місяцях і підсумок року.

React + Vite + Tailwind + Supabase. Без ключів Supabase запускається **демоверсія** з вигаданими користувачами (дані в браузері).

## Що вміє

- **Вхід** через Google або посиланням на пошту. Під час першого входу ви обираєте нік (@katya).
- **Свій щоденник** у кожного: афішна стіна, квитки, календар, мапа театрів, фільтри й пошук.
- **Спільна вистава.** Назву, дату, театр, постер і склад змінює лише той, хто додав виставу. Коли хтось позначає її «Переглянуто», вона стає переглянутою й у всіх компаньйонів. Оцінка, рецензія, місце й фото в кожного свої.
- **Оцінка окремо від редагування.** Через годину після кінця вистави на головній зʼявляється «Як пройшла вистава?»: троянди одним дотиком. Хто підключив Google Календар, отримує в цей час і сповіщення на телефон.
- **Компаньйони.** У формі вистави знайдіть людину за ніком. Якщо вистава вже була, вона одразу зʼявиться в щоденнику компаньйона. Якщо попереду, йому прийде запрошення, і після «Додати в мій щоденник» вистава зʼявиться в нього. Дата, театр і постер спільні, а оцінка, рецензія, цитата, місце, ціна й фото в кожного свої. Людей без акаунта можна просто вписати текстом.
- **Друзі** та **публічні сторінки** `#u-нік`. Кожен обирає, хто бачить щоденник: усі, друзі чи тільки я.
- **Лічильник по місяцях** і **підсумок року** (`#recap-2026`) у вигляді сторіз.
- **Google Календар.** У кабінеті можна підключити свій календар: кожна вистава зі статусом «Заплановано» сама зʼявляється в окремому календарі «Театральний щоденник» з нагадуваннями за день і за дві години. Зміна дати чи театру, видалення вистави чи прийняте запрошення теж потрапляють у календар. Без підключення на сторінці вистави є кнопка «Додати в Google Календар».
- **Автопідтягування** назви, постера, опису, тривалості й акторів зі сторінки вистави на сайті театру (Edge Function).
- **Особистий кабінет**: портрет, статистика, компаньйони, топ-3, рецензії, вішліст, налаштування приватності.

## Структура

```
src/
  App.jsx                 маршрути (#home, #shows, #show-…, #add, #cabinet, #friends, #u-нік, #recap-рік)
  lib/store.js            шар даних: Supabase або демо в localStorage
  lib/stats.js            статистика року, місяці, компаньйони
  components/             завіса, мереживо, рамки, квиток, лічильник
  pages/                  головна, вистави, вистава, форма, кабінет, друзі, профіль, підсумок, вхід, перший вхід
public/art/               фрагменти картин із публічного домену (CREDITS.md)
supabase/migrations/      таблиці й правила доступу (RLS)
supabase/functions/       parse-poster — автопідтягування з афіші; google-calendar — синхронізація з Google Календарем
.github/workflows/        автоматична публікація на GitHub Pages
```

## Запуск на компʼютері

```bash
npm install
npm run dev
```

## Підключення справжньої бази (≈20 хвилин)

### 1. Supabase

1. Створіть проєкт на supabase.com (план Free).
2. **SQL Editor → New query**: вставте весь вміст `supabase/migrations/0001_init.sql` і натисніть **Run**.
   Потім так само запустіть `supabase/migrations/0002_grants.sql` (доступ до таблиць, без нього буде «permission denied»), `0003_companions_auto.sql` (компаньйони на минулих виставах додаються одразу) і `0005_shared_status.sql` (виставу редагує лише автор; «Переглянуто» в одного — у всіх компаньйонів).
3. Скопіюйте два значення:
   - `Project URL` — у **Project Settings → Data API** (або кнопка **Connect** угорі).
   - **Publishable key** (`sb_publishable_…`) — у **Project Settings → API Keys** (або Ctrl+K → `API Keys`). Якщо бачите лише вкладку **Legacy API keys**, беріть рядок `anon` / `public`.
   - **Secret key** (`sb_secret_…`) і `service_role` не беріть: вони дають повний доступ до бази й не повинні потрапляти на сайт.

### 2. Вхід через Google

1. console.cloud.google.com → створіть проєкт → **APIs & Services → OAuth consent screen**: тип *External*, назва «Театральний щоденник», ваша пошта.
2. **Credentials → Create credentials → OAuth client ID → Web application**.
   - *Authorized redirect URIs*: `https://<ваш-проєкт>.supabase.co/auth/v1/callback`
3. Скопіюйте **Client ID** і **Client secret**.
4. У Supabase: **Authentication → Sign In / Providers → Google** → увімкнути, вставити ID і secret.
5. **Authentication → URL Configuration**:
   - *Site URL*: `https://kaate3.github.io/teatralnyi-shchodennyk/`
   - *Redirect URLs*: той самий адрес і `http://localhost:5173` для розробки.

### 3. GitHub Pages

1. Репозиторій → **Settings → Secrets and variables → Actions → New repository secret**:
   - `VITE_SUPABASE_URL` — Project URL
   - `VITE_SUPABASE_ANON_KEY` — publishable key (`sb_publishable_…`) або legacy `anon` ключ. Він публічний за задумом, а дані захищають правила RLS.
2. **Settings → Pages → Source: GitHub Actions**.
3. **Actions → «Публікація на GitHub Pages» → Run workflow** (далі сайт оновлюється сам після кожного коміту).
4. Сайт: `https://kaate3.github.io/teatralnyi-shchodennyk/`

Поки секретів немає, на Pages публікується демоверсія.

### 4. Автопідтягування з афіші (необовʼязково)

```bash
npm i -g supabase
supabase login
supabase link --project-ref <ref>
supabase functions deploy parse-poster --no-verify-jwt
```

Без терміналу: панель Supabase → **Edge Functions → Deploy a new function → Via Editor**, назва `parse-poster`, вставте вміст `supabase/functions/parse-poster/index.ts`, **Deploy**. Потім у налаштуваннях функції вимкніть **Verify JWT with legacy secret**: вхід користувача функція перевіряє сама.

### 5. Google Календар (необовʼязково)

Потрібні ті самі Client ID і Client secret, що для входу через Google (крок 2).

1. **SQL Editor**: запустіть `supabase/migrations/0004_google_calendar.sql`.
2. console.cloud.google.com, той самий проєкт:
   - **APIs & Services → Library** → знайдіть **Google Calendar API** → **Enable**.
   - **OAuth consent screen → Data access → Add or remove scopes** → додайте `https://www.googleapis.com/auth/calendar.app.created` (доступ лише до календарів, які створив сам застосунок).
   - Поки застосунок у режимі *Testing*, підключити календар можуть лише люди зі списку **Audience → Test users** (до 100). Додайте туди себе й друзів. Щоб відкрити для всіх, натисніть **Publish app**. Якщо Google позначить цей доступ як чутливий, він попросить пройти перевірку застосунку.
   - **Credentials → ваш OAuth client → Authorized redirect URIs** → додайте `https://<ваш-проєкт>.supabase.co/functions/v1/google-calendar`.
3. Панель Supabase → **Edge Functions → Secrets**: додайте `GOOGLE_CLIENT_ID` і `GOOGLE_CLIENT_SECRET`.
4. **Edge Functions → Deploy a new function → Via Editor**, назва `google-calendar`, вставте вміст `supabase/functions/google-calendar/index.ts`, **Deploy**. Потім у налаштуваннях функції вимкніть **Verify JWT with legacy secret**: Google повертає людину на цю адресу без входу в Supabase, а дії користувача функція перевіряє сама.
   З терміналом: `supabase functions deploy google-calendar --no-verify-jwt`.
5. На сайті: **Кабінет → Google Календар → Підключити**.

## Як працює доступ

- `profiles` — імʼя, нік, аватар бачать усі, хто увійшов (щоб шукати за ніком).
- `entries` — записи щоденника. Свої бачите завжди, а чужі — якщо щоденник відкритий (`public`), ви друзі (`friends`) або ви разом були на цій виставі.
- Додати компаньйона можна лише на виставу, де ви самі учасник. На виставу, що вже була, компаньйон додається одразу (і може прибрати її зі свого щоденника). На майбутню — сам вирішує: прийняти чи відхилити.
- Кожен редагує тільки власні оцінки, рецензії й фото.
- Файли лежать у приватному bucket `diary`, у папці `{id користувача}/…`.
- Ключ Google Календаря лежить у таблиці `google_calendar`, закритій для сайту: її читає лише Edge Function `google-calendar`.

## Дані й конфіденційність

- Сторінка `#privacy` пояснює, що зберігається і хто це бачить. Вона доступна й без входу.
- У кабінеті є кнопки **«Завантажити мої дані»** (JSON) і **«Видалити акаунт»** (з підтвердженням ніком). Видалення прибирає файли у сховищі, профіль, записи, фото й друзів (функція `delete_my_account`).
- Вкажіть свій контактний email у `src/lib/constants.js` → `CONTACT_EMAIL`, і він зʼявиться на сторінці конфіденційності.
- Під час створення проєкту Supabase оберіть регіон у ЄС (наприклад, Frankfurt).
- Для справжніх користувачів підключіть власну поштову розсилку (Authentication → SMTP Settings, наприклад Resend): вбудована пошта Supabase надсилає лише кілька листів на годину.

## Варто знати

- Безкоштовний проєкт Supabase засинає після тижня без активності; його можна розбудити в панелі Supabase.
- Мапа: тайли OpenStreetMap під сепія-фільтром. Театри без координат на мапу не потрапляють, координати можна дописати в довіднику театрів.
- Фрагменти картин: Леонардо, Боттічеллі, Рембрандт, Брейгель, Пуссен, Фрагонар та ін. (публічний домен, див. `public/art/CREDITS.md`).

## Демозбірка в один файл

```bash
npm run build:demo     # dist-demo/: index.html + art/
```
