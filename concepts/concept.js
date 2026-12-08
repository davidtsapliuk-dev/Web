// Полоса над концептом: язык и ссылка «назад» — по той версии студии, с которой пришли (#ru или #de)
(() => {
  const ru = location.hash === '#ru';
  if (!ru) return;
  document.querySelector('[data-cx="note"]').textContent = 'концепт, вымышленный сайт для примера';
  const back = document.querySelector('[data-cx="back"]');
  back.textContent = '← Назад к студии';
  back.href = '../index.html#work';
})();
