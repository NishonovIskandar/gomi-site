// Яндекс Карта для веб-версии: рисует только саму карту (подложку). Метки,
// кнопки и перетаскивание остаются у Flutter (lib/widgets/web_map.dart), он
// сообщает сюда, куда смотреть. Поэтому карта не перехватывает нажатия у окон
// и списков, которые открываются поверх неё.
(function () {
  // Ключ JavaScript API. Он виден всем - так и задумано у Яндекса; от чужих
  // сайтов его защищает ограничение HTTP Referer в кабинете разработчика.
  var KEY = '881f29b5-7422-47a4-986d-7b605192ff80';
  var loading = null;

  function load() {
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var timer = setTimeout(function () { reject(new Error('timeout')); }, 12000);
      function fail(e) { clearTimeout(timer); reject(e); }
      var script = document.createElement('script');
      script.src = 'https://api-maps.yandex.ru/v3/?apikey=' + KEY + '&lang=ru_RU';
      script.onerror = function () { fail(new Error('script')); };
      script.onload = function () {
        if (!window.ymaps3) return fail(new Error('no api'));
        window.ymaps3.ready.then(function () { clearTimeout(timer); resolve(window.ymaps3); }, fail);
      };
      document.head.appendChild(script);
    });
    // Не вышло - при следующем открытии карты попробуем заново.
    loading.catch(function () { loading = null; });
    return loading;
  }

  // Нажатия проходят сквозь карту к Flutter. Ссылки в подписи Яндекса открывает
  // openLink: иначе они срабатывали бы и под списком, который их закрыл.
  var style = document.createElement('style');
  style.textContent = '.gomi-ymap, .gomi-ymap * { pointer-events: none !important; }';
  document.head.appendChild(style);

  window.gomiYandexMap = {
    create: function (el, lon, lat, zoom, dark, onFail) {
      var state = { el: el, lon: lon, lat: lat, zoom: zoom, dark: dark, map: null, dead: false };
      el.classList.add('gomi-ymap');
      el.style.width = el.style.height = '100%';
      load().then(function (y) {
        if (state.dead) return;
        state.map = new y.YMap(el, {
          location: { center: [state.lon, state.lat], zoom: state.zoom },
          theme: state.dark ? 'dark' : 'light',
          behaviors: [],
          zoomRounding: 'smooth'
        }, [new y.YMapDefaultSchemeLayer({})]);
      }).catch(function (e) {
        console.warn('Yandex map is unavailable:', e && e.message);
        if (!state.dead) onFail();
      });
      return state;
    },
    update: function (state, lon, lat, zoom, dark) {
      var moved = state.lon !== lon || state.lat !== lat || state.zoom !== zoom;
      var themed = state.dark !== dark;
      state.lon = lon; state.lat = lat; state.zoom = zoom; state.dark = dark;
      if (!state.map) return;
      if (moved) state.map.update({ location: { center: [lon, lat], zoom: zoom, duration: 0 } });
      if (themed) state.map.update({ theme: dark ? 'dark' : 'light' });
    },
    // Нажали на карту в точке x, y (от её левого верхнего угла): если там ссылка
    // или кнопка Яндекса, нажимаем её.
    openLink: function (state, x, y) {
      var box = state.el.getBoundingClientRect();
      var links = state.el.querySelectorAll('a[href], button');
      for (var i = 0; i < links.length; i++) {
        var r = links[i].getBoundingClientRect();
        var px = box.left + x, py = box.top + y;
        if (px >= r.left && px <= r.right && py >= r.top && py <= r.bottom) {
          links[i].click();
          return;
        }
      }
    },
    destroy: function (state) {
      state.dead = true;
      if (state.map) state.map.destroy();
      state.map = null;
    }
  };
})();
