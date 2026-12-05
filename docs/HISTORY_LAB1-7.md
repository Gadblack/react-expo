# Campus Planner — ЛР №7 (серверные данные и TanStack Query)

Проект ЛР №6, в котором задачи перенесены с локального состояния на учебный REST API.
Серверным состоянием управляет `@tanstack/react-query`. Анимации, свайпы и авторизация из ЛР №1–6 сохранены.

## Запуск

    npm install                  # подтянет @tanstack/react-query
    npx expo install --check
    npx expo start -c
    npm run typecheck

Адрес API — тот же `EXPO_PUBLIC_API_URL` из `.env`, что и в ЛР №6. Если он пустой, работает встроенный
демо-сервер (`src/api/mockServer.ts`, вход `student` / `student123`): он теперь поддерживает и маршруты
`/tasks` (данные хранятся в памяти и сбрасываются при перезапуске приложения).

## Соответствие требованиям

| № | Требование | Реализация | Файлы |
|---|---|---|---|
| 1 | HTTP-обращения к задачам в отдельном модуле | `getTasks`, `getTaskById`, `createTask`, `updateTask`, `deleteTask`; URL, заголовки и разбор ответов только здесь | `src/api/tasks.ts`, `src/api/client.ts` |
| 2 | Список и детали через TanStack Query | `useTasksQuery`, `useTaskQuery` | `src/features/tasks/useTasksQuery.ts`, `useRouteTask.ts` |
| 3 | `useQuery` и 3+ мутации | создание, изменение (в т. ч. смена статуса), удаление (+ «Отменить» как четвёртая) | `useTasksQuery.ts` |
| 4 | Ключи с id пользователя | `['tasks', user.id, { status }]`, детали `['tasks', user.id, id]` | `useTasksQuery.ts` |
| 5 | Инвалидация после изменений | `invalidateQueries({ queryKey: ['tasks', user.id] })` + ключ деталей | `useTasksQuery.ts` |
| 6 | Загрузка, ошибка, пустой список, повтор, pull-to-refresh | `LoadingState`, `EmptyState` с «Повторить», баннер ошибки при устаревших данных, `RefreshControl` + `refetch` | `app/(app)/index.tsx` |
| 7 | Bearer-токен во всех запросах | `apiRequest` → `authorizedFetch` добавляет `Authorization: Bearer` | `src/api/client.ts` |
| 8 | 401 → выход, прочие ошибки → нет | `QueryCache`/`MutationCache.onError` реагируют только на `ApiError` со статусом 401 | `src/api/queryClient.ts`, `app/_layout.tsx` |
| 9 | Нет дублирования в Context API | `TasksContext`, `useTasks`, `tasksStorage` удалены | — |
| доп. | Серверная фильтрация | `GET /tasks?status=active|completed`, фильтр входит в `queryKey` | `getTasks`, `useTaskList.ts` |

## Как это устроено

- **QueryClient** создаётся один раз в `RootLayout` (`useState(() => createQueryClient(...))`) и оборачивает маршруты
  в `QueryClientProvider`. Повторы запросов: не более одного, и только для сети и 5xx (4xx не повторяются).
- **Обработка 401.** `SessionQueryBridge` получает `signOut` из `AuthContext`; при 401 из любого запроса или мутации
  вызывается `signOut()`, `Stack.Protected` открывает экран входа. При любом выходе (и из настроек тоже)
  кэш запросов очищается (`queryClient.clear()`), поэтому данные одного пользователя не видны другому.
  Сеть, 400 и 500 показываются как ошибка запроса и сессию не затрагивают.
- **Список.** Первая загрузка — индикатор; ошибка без данных — экран с кнопкой «Повторить»; ошибка при уже
  загруженных данных — баннер над списком, данные остаются; пустой список — `EmptyState`; pull-to-refresh
  вызывает `refetch()`. Статус «В работе / Выполнено» фильтруется на сервере, поиск и сортировка по приоритету — на клиенте.
  Счётчики и прогресс считаются по запросу без фильтра (`status = 'all'`), поэтому не «прыгают» при смене фильтра.
- **Мутации.** Кнопки форм блокируются на время отправки и показывают «Сохранение…»; на списке показывается
  «Сохранение…» / «Удаление…»; ошибки мутаций выводятся под формой или в `Alert`. Черновик новой задачи
  удаляется только после успешного создания, при ошибке остаётся.
- **Удаление.** После успеха запись убирается из кэша деталей (`removeQueries`, чтобы не получить 404 при
  повторном запросе), а списки пользователя инвалидируются.
- **«Отменить» (доп. задание ЛР №5).** Задача удаляется на сервере сразу; «Отменить» создаёт её заново через
  `POST /tasks` (и `PATCH` статуса, если она была выполнена). **У восстановленной задачи на сервере новый `id`**,
  а позиция определяется порядком сервера.
- **Ответы сервера.** `normalizeTask` принимает числовой `id`; список принимается как массив или обёртка
  `{ tasks | items | data }`, задача — как объект или `{ task | data }`. Если ваш сервер отдаёт иное — правьте
  `parseTaskList` / `parseTask` в `src/api/tasks.ts`.

## Замечания

- Локальные задачи из ЛР №1–6 (AsyncStorage `@campus-planner/tasks`) больше не читаются и не переносятся на сервер.
  Черновик новой задачи по-прежнему хранится локально.
- В среде подготовки архива не было доступа к сети: `npm install` и `npm run typecheck` нужно выполнить у себя.
- Версия `@tanstack/react-query` в `package.json` — `^5.90.0`; при необходимости `npx expo install @tanstack/react-query`.

## Структура (новое и изменённое)

    src/api/client.ts                    apiRequest: Bearer, проверка response.ok, ApiError со статусом (новый)
    src/api/tasks.ts                     CRUD задач (новый)
    src/api/queryClient.ts               createQueryClient, реакция на 401 (новый)
    src/api/mockServer.ts                + маршруты /tasks для демо-режима
    src/features/tasks/useTasksQuery.ts  запросы, мутации, ключи (новый)
    src/hooks/useTaskList.ts             UI-состояние списка + серверные данные
    src/hooks/useRouteTask.ts            GET /tasks/:id
    src/hooks/useUndoDelete.ts           «Отменить» через мутации
    src/components/ui/LoadingState.tsx   индикатор загрузки (новый)
    src/components/task/TaskForm.tsx     «Сохранение…», ошибка отправки
    app/_layout.tsx                      QueryClientProvider, SessionQueryBridge
    app/(app)/index.tsx                  состояния списка, pull-to-refresh
    app/(app)/task/*                     данные с сервера, состояния загрузки и ошибок
    удалено: src/context/TasksContext.tsx, src/hooks/useTasks.ts, src/storage/tasksStorage.ts

---

# Campus Planner — ЛР №6 (авторизация, защищённые маршруты, SecureStore)

Проект ЛР №5, в который добавлены вход, восстановление сессии, группы маршрутов `(auth)` / `(app)` и выход.
Локальные задачи, анимации и свайпы из ЛР №1–5 не менялись.

## Запуск

    npm install
    # файл .env уже лежит в проекте; впишите в него адрес учебного API от преподавателя
    npx expo install --check
    npx expo start -c
    npm run typecheck

`expo-secure-store` входит в Expo Go, development build не нужен. После изменения `.env` перезапускайте
Metro с флагом `-c`: `EXPO_PUBLIC_*` подставляются при сборке бандла.
Файл `.env` добавлен в `.gitignore`. Пароли и токены в репозиторий не попадают.

## Демо-режим (без адреса сервера)

Пока `EXPO_PUBLIC_API_URL` в `.env` пустой (или оставлен шаблон `https://<адрес-учебного-api>`), приложение
использует встроенный имитатор API (`src/api/mockServer.ts`) с тем же контрактом: `POST /auth/login`, `GET /auth/me`.
Вход: логин `student`, пароль `student123`; другие данные дают 401. На экране входа в этом режиме показана подсказка.
Как только в `.env` указан реальный адрес и Metro перезапущен (`npx expo start -c`), используется настоящий сервер,
а имитатор не вызывается. Перед сдачей укажите адрес сервера преподавателя.

## Что добавлено

| Требование ЛР №6 | Реализация | Файлы |
|---|---|---|
| Модуль API: `signIn`, `getCurrentUser` | Проверка `response.ok`, понятные `ApiError`, таймаут 15 с, пароль и токен не логируются; без адреса — демо-режим | `src/api/auth.ts`, `src/api/mockServer.ts` |
| Токен только в SecureStore | `saveToken` / `readToken` / `removeToken` | `src/auth/authStorage.ts` |
| AuthContext | `user`, `accessToken` (в памяти), `isLoading`, `isAuthenticated`, `signIn`, `signOut` | `src/auth/AuthContext.tsx` |
| Восстановление сессии | При запуске: токен из SecureStore → `GET /auth/me`; при 401 токен удаляется | `AuthContext.tsx` |
| Экран входа | `AppInput` + `AppButton`, `secureTextEntry`, проверка пустых полей, состояние отправки, защита от повторной отправки, сообщение об ошибке | `app/(auth)/login.tsx` |
| Группы маршрутов | `(auth)` — публичная, `(app)` — защищённая | `app/(auth)/`, `app/(app)/` |
| Нет редиректа до конца проверки | Пока `isLoading`, показывается экран загрузки, навигатор не монтируется | `app/_layout.tsx` |
| Защита маршрутов | `Stack.Protected` в корневом layout | `app/_layout.tsx` |
| Выход | Кнопка «Выйти» в настройках: токен удаляется, `user` и `accessToken` очищаются, открывается вход | `app/(app)/settings.tsx` |
| Доп. задание: `authorizedFetch` | Добавляет `Authorization: Bearer`, возвращает `status` / `ok` / `unauthorized`; выход только при 401 | `src/api/auth.ts`, `AuthContext.tsx` |

## Как устроена защита маршрутов

В корневом layout два блока `Stack.Protected`:

- `guard={isAuthenticated}` → `(app)`;
- `guard={!isAuthenticated}` → `(auth)`.

Это современный способ Expo Router (SDK 53+) вместо ручных `Redirect`: роутер сам отправляет пользователя
в доступную группу. Без сессии прямая ссылка на маршрут из `(app)` (например, `campus-planner:///settings`)
ведёт на экран входа. После входа или выхода группа переключается автоматически, отдельный `router.replace` не нужен.

## Восстановление сессии и ошибки

| Ситуация | Поведение |
|---|---|
| Токена нет | Экран входа |
| Токен есть, `/auth/me` → 200 | Сессия восстановлена, открывается `(app)` |
| Токен есть, `/auth/me` → **401** | Токен удаляется из SecureStore, экран входа |
| Токен есть, нет сети / таймаут / 5xx | Токен **не удаляется**, открывается экран входа с пояснением; при следующем запуске проверка повторится |
| Вход: 401 | «Неверный логин или пароль.» |
| Вход: нет сети / 5xx | Отдельное сообщение, не путается с неверным паролем |
| `authorizedFetch` вернул 401 | `signOut()`: токен удаляется, открывается вход |
| `authorizedFetch`: сеть / 5xx | Сессия сохраняется, вызывающий код получает статус или `ApiError` |

## Проверка перед сдачей

- `app/+not-found.tsx`: без сессии адрес `/` (экран задач) защищён, и Expo Go показывал «Unmatched Route».
  Теперь неавторизованного пользователя этот маршрут перенаправляет на `/login`, авторизованного — на `/`.
- Экран загрузки при восстановлении сессии использует выбранную тему (в тёмной теме нет белой вспышки).
- `authorizedFetch` из контекста завершает сессию по 401 только если запрос выполнялся с текущим токеном:
  поздний 401 на старом токене не выбросит пользователя, уже вошедшего заново.
- `npm run typecheck` нужно выполнить у себя после `npm install` (в среде подготовки архива не было доступа к сети).

## Замечания

- Ключ SecureStore: `campus-planner.access-token`. Ключ из методички (`@campus-planner/access-token`) использовать
  нельзя: SecureStore принимает только буквы, цифры, `.`, `-` и `_`, остальное вызывает ошибку.
- `expiresIn` из ответа логина принимается, но не используется: срок жизни токена проверяет сервер (ответом 401).
- На web `expo-secure-store` недоступен: вход там не сохранит сессию. Приложение рассчитано на Android и iOS.
- Контракт `user` в методичке не описан, поэтому поля (`name`, `login`, `email`) необязательные;
  `/auth/me` может вернуть и сам объект пользователя, и `{ user: {...} }`.
- Задачи по-прежнему хранятся локально в AsyncStorage и не зависят от пользователя; при выходе не удаляются.

## Структура (новое и изменённое)

    .env.example                         шаблон EXPO_PUBLIC_API_URL
    app/_layout.tsx                      AuthProvider, Stack.Protected, экран загрузки
    app/(auth)/_layout.tsx               навигатор публичной группы (новый)
    app/(auth)/login.tsx                 экран входа (новый)
    app/(app)/_layout.tsx                навигатор защищённой группы (новый, шапки из прежнего корня)
    app/(app)/index.tsx                  перенесён из app/
    app/(app)/settings.tsx               перенесён + блок «Аккаунт» и кнопка «Выйти»
    app/(app)/task/...                   перенесён из app/task/
    src/api/auth.ts                      signIn, getCurrentUser, authorizedFetch, ApiError (новый)
    src/auth/authStorage.ts              SecureStore (новый)
    src/auth/AuthContext.tsx             сессия (новый)
    src/types/env.d.ts                   тип EXPO_PUBLIC_API_URL (новый)

---

## ЛР №5 (без изменений): жесты и интерактивные элементы

Проект ЛР №4, в который добавлены свайпы карточек на `react-native-gesture-handler`.
Приложение не переписывалось: используются анимации ЛР №4 (`useStatusAnimation`, `listLayout` и т. д.).

### Запуск

    npm install
    npx expo install react-native-gesture-handler   # уже прописана в package.json (~2.32.0 для SDK 57)
    npx expo install --check
    npx expo start -c
    npm run typecheck

`react-native-gesture-handler` входит в Expo Go, development build не нужен.

### Что добавлено

| Требование ЛР №5 | Реализация | Файлы |
|---|---|---|
| Контейнер жестов | `GestureHandlerRootView style={{ flex: 1 }}` в корневом layout | `app/_layout.tsx` |
| 1. `GestureDetector` + `Gesture.Pan()` | Хук жеста и карточка | `animations/useSwipeGesture.ts`, `TaskCard.tsx` |
| 2. Ограничение смещения и порог | `SWIPE_MAX_DISTANCE = 136`, `SWIPE_ACTION_THRESHOLD = 96`; `translateX` ограничивается в `onUpdate` | `animations/motion.ts`, `useSwipeGesture.ts` |
| 3. Свайп вправо меняет статус | `onEnd` → `runOnJS(onToggle)` → `toggleTaskStatus(id)` | `useSwipeGesture.ts`, `TaskCard.tsx` |
| 4. Свайп влево → подтверждение | `Alert` с кнопками «Отмена» / «Удалить»; `removeTask` вызывается только после «Удалить» | `utils/confirmDelete.ts`, `TaskCard.tsx` |
| 5. Возврат при недостаточном свайпе | `withSpring(0, SPRING_SWIPE_RETURN)` в `onFinalize` | `useSwipeGesture.ts` |
| 6. Видно, какое действие будет выполнено | Фоновые области «Выполнить» (зелёная) и «Удалить» (красная) под карточкой; прозрачность через `interpolate(translateX, …)`, подпись увеличивается при достижении порога | `useSwipeGesture.ts`, `TaskCard.tsx` |
| 7. Обычное нажатие работает | см. «Конфликты» ниже | `useSwipeGesture.ts` |
| Доп. задание: «Отменить» | Плашка `UndoBar` на 5 секунд, `entering`/`exiting`, полоска времени; запись возвращается на прежнюю позицию | `hooks/useUndoDelete.ts`, `UndoBar.tsx`, `TasksContext.restoreTask`, `app/index.tsx` |

### Как устроен жест

- `translateX` — `SharedValue`, обновляется прямо в UI-потоке, без ререндеров React.
- `onStart` запоминает стартовое смещение (если новый жест начался, пока карточка ещё возвращается).
- `onEnd` (только при успешном завершении) сравнивает смещение с порогом и через `runOnJS` вызывает
  JS-функции. Бизнес-логика внутри worklet не выполняется.
- `onFinalize` (после успеха **и** после отмены) всегда возвращает карточку в `0` через `withSpring`.
  Поэтому пока открыт `Alert`, карточка уже стоит на месте.
- Действие при свайпе вправо — `toggleTaskStatus`: активную задачу отмечает выполненной, выполненную
  возвращает в работу (подпись области меняется на «В работу»). Дальше срабатывает анимация статуса из ЛР №4.

### Конфликты с нажатием и прокруткой

- `activeOffsetX([-10, 10])`: Pan включается только после горизонтального сдвига на 10 px. Короткое движение
  меньше этого порога — обычный тап, переход к деталям работает как раньше. Как только Pan активирован,
  нажатия на вложенных `Pressable` отменяются: случайного открытия не будет.
- `failOffsetY([-12, 12])`: при вертикальном движении Pan отменяется и список прокручивается.
- Чекбокс, «Подробнее», «Открыть», «Редактировать» работают как в ЛР №4.
- Кнопка «Удалить» в карточке тоже идёт через подтверждение (иначе она обходила бы требование ЛР №5).
- Повторный `Alert` для той же карточки не открывается, пока не закрыт предыдущий.

### Отмена удаления

- `deleteWithUndo(id)` запоминает запись и её индекс, затем вызывает `removeTask(id)`. Из хранилища запись
  удаляется сразу; таймер управляет только кнопкой «Отменить».
- Через 5 секунд (`UNDO_TIMEOUT_MS`) плашка исчезает с анимацией `FadeOutDown`.
- Хранится одна последняя запись: следующее удаление заменяет предыдущую возможность отмены.
- «Отменить» вызывает `restoreTask(task, index)`: запись возвращается на прежнее место (в полном списке,
  независимо от активных фильтров), повторный вызов безопасен.

### Замечания

- `runOnJS` в Worklets 0.10 помечен как deprecated (замена — `scheduleOnRN` из `react-native-worklets`).
  Использован `runOnJS` по условию лабораторной; переход на `scheduleOnRN` — замена одного импорта и вызова
  в `useSwipeGesture.ts`.
- На web `Alert.alert` не работает, поэтому там используется `window.confirm`.
- Свайп не заменяет доступные альтернативы: чекбокс и кнопка «Удалить» остаются для пользователей
  скринридеров и тех, кто не пользуется жестами.

### Структура (новое и изменённое)

    app/_layout.tsx                      GestureHandlerRootView
    app/index.tsx                        useUndoDelete, UndoBar, onDelete = deleteWithUndo
    src/animations/motion.ts             SWIPE_*, SPRING_SWIPE_RETURN, UNDO_*, undoEntering/undoExiting
    src/animations/useSwipeGesture.ts    Pan-жест, translateX, interpolate-стили (новый)
    src/components/task/TaskCard.tsx     свайп-карточка (расширена)
    src/components/task/UndoBar.tsx      плашка «Отменить» (новый)
    src/context/TasksContext.tsx         restoreTask
    src/hooks/useUndoDelete.ts           временное хранение удалённой записи (новый)
    src/utils/confirmDelete.ts           подтверждение удаления (новый)

---

### Предыдущая работа: ЛР №4 (анимации на Reanimated)

Проект ЛР №3, в который добавлены функционально оправданные анимации на `react-native-reanimated`.

### Запуск

    npm install
    npx expo install --check      # при необходимости: npx expo install --fix
    npx expo start -c             # -c — очистка кэша Metro
    npm run typecheck             # tsc --noEmit

Версии для Expo SDK 57: `react-native-reanimated` 4.5.1 и `react-native-worklets` 0.10.1
(в Reanimated 4 пакет worklets обязателен). Babel-плагин подключается автоматически через
`babel-preset-expo`, файл `babel.config.js` не нужен. Reanimated работает в Expo Go.

> Если в `node_modules` остались другие версии Reanimated/worklets — удалите `node_modules`
> и выполните `npm install`: JS-часть и нативная часть Expo Go должны совпадать по версии.

### Что добавлено

| Требование ЛР №4 | Реализация | Файлы |
|---|---|---|
| 1. Анимация смены статуса | `withSpring`: фон и прозрачность карточки, заливка чекбокса, «прыжок» галочки | `animations/useStatusAnimation.ts`, `TaskCard.tsx` |
| 2. Раскрываемая карточка | Кнопка «Подробнее/Свернуть»: предмет, описание, срок, действия «Открыть» и «Редактировать»; стрелка поворачивается через `withTiming` | `TaskCard.tsx`, `animations/useExpandAnimation.ts` |
| 3. Появление/исчезновение | `entering`/`exiting` (`FadeInDown`, `FadeOutRight`), `layout` (`LinearTransition`), плашка черновика и форма на экране создания | `animations/motion.ts`, `app/index.tsx`, `app/task/new.tsx` |
| 4. Индикатор «Прогресс» | Полоса над списком: ширина = `completedCount / totalCount` в диапазоне [0, 1], `withTiming`, цвет через `interpolateColor` | `ProgressBar.tsx`, `animations/useProgressAnimation.ts`, `utils/progress.ts` |
| Доп. задание | Новая карточка появляется со смещением, затем `withSequence` кратко подсвечивает её | `animations/useHighlightAnimation.ts` |

### Принципы

- Источник истины — `useTasks()`. `SharedValue` хранит только промежуточное значение анимации
  (прогресс 0…1) и всегда догоняет значение, вычисленное из данных.
- Удаление записи происходит сразу в состоянии; `exiting` — только визуальный эффект.
- Бесконечных анимаций нет: каждая анимация завершается.
- Все длительности и пружины — в `animations/motion.ts`.
- Reanimated по умолчанию учитывает системную настройку «уменьшить движение».

### Изменения в модели

В `Task` добавлено необязательное поле `description` (по таблице вариантов ветки Campus Planner:
«описание, дедлайн, предмет»). Оно есть в форме, хранится в AsyncStorage и показывается в деталях.
Старые записи без описания загружаются без изменений, ключи AsyncStorage не менялись.

### Структура (новое)

    src/animations/        motion.ts, useStatusAnimation, useExpandAnimation,
                           useHighlightAnimation, useProgressAnimation
    src/components/task/   ProgressBar.tsx (новый), TaskCard.tsx (переписан)
    src/utils/progress.ts  clamp01, calcProgress, toPercent
