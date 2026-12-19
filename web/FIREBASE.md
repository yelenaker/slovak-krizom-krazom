# Вход через Google — настройка (≈10 минут, бесплатно)

Сайт статический, поэтому вход через Google и хранение прогресса делает Firebase (сервис Google).
После настройки прогресс сохраняется в вашем Google-аккаунте и одинаков на всех устройствах.

1. Откройте https://console.firebase.google.com → **Add project** (Создать проект), любое имя, Google Analytics можно выключить.
2. В проекте: **Build → Authentication → Get started → Sign-in method → Google → Enable**, укажите свою почту → Save.
3. **Build → Firestore Database → Create database** → регион `eur3` (Европа) → режим *production*.
   Во вкладке **Rules** замените правила на эти и нажмите **Publish**:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /progress/{uid} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```
   (каждый видит и меняет только свой прогресс)
4. ⚙ **Project settings → General → Your apps → значок `</>` (Web)** → имя любое → Register.
   Скопируйте объект `firebaseConfig` и вставьте его в `web/config.js`:

   ```js
   window.FIREBASE_CONFIG = {
     apiKey: "…",
     authDomain: "…firebaseapp.com",
     projectId: "…",
     appId: "…",
   };
   ```
   Эти значения не секретные — их можно публиковать на GitHub (защиту дают правила из шага 3).
5. Когда сайт будет на GitHub Pages: **Authentication → Settings → Authorized domains → Add domain** → `ваш-логин.github.io`.
   `localhost` там уже есть, поэтому локально всё работает сразу.
