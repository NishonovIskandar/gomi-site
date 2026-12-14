// Принимает push веб-версии Gomi, когда вкладка закрыта или в фоне.
// Firebase сам показывает уведомление; нажатие открывает gomiapp.uz/app
// (ссылку задаёт сервер — webpush.fcm_options.link в функции telegram).
// Лежит в своей папке /app/push/: в корне /app/ Flutter ставит свой
// служебный файл и тут же его удаляет.
// Версия — та же, что у Firebase в Flutter (firebase_core_web).
importScripts('https://www.gstatic.com/firebasejs/13.3.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.3.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyDyFVkAlTSlyitDDTo1EAAfVDQOD1jI0Jw',
  authDomain: 'gomi-4dde3.firebaseapp.com',
  projectId: 'gomi-4dde3',
  storageBucket: 'gomi-4dde3.firebasestorage.app',
  messagingSenderId: '96514959998',
  appId: '1:96514959998:web:0b8b1bac6342abf3ddc62f',
});

firebase.messaging();
