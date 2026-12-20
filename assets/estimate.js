'use strict';
const form = document.getElementById('form');
const byId = id => document.getElementById(id);
const room = byId('room');
const arrival = byId('arrival');
const departure = byId('departure');
const day = 86400000;
const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
const hotelToday = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Krasnoyarsk', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date());
const shift = (date, count) => new Date(Date.parse(date + 'T00:00:00Z') + count * day).toISOString().slice(0, 10);
const today = hotelToday();
arrival.min = arrival.value = today;
departure.value = shift(today, 1);
const preset = new URLSearchParams(location.search).get('room');
if (Array.from(room.options).some(option => option.value === preset)) room.value = preset;
function setLimits() {
  byId('guests').max = room.selectedOptions[0].dataset.capacity;
  if (arrival.value) {
    departure.min = shift(arrival.value, 1);
    departure.max = shift(arrival.value, 30);
  }
}
setLimits();

form.addEventListener('input', () => {

  setLimits();
  byId('amount').textContent = 'Стоимость';
  byId('details').textContent = 'Нажмите «Рассчитать», чтобы получить итог.';
  byId('note').textContent = '';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  arrival.min = hotelToday();
  if (!form.reportValidity()) return;

  const guests = Number(byId('guests').value);
  const breakfast = byId('breakfast').checked;
  const nights = (departure.valueAsNumber - arrival.valueAsNumber) / day;
  const lodging = nights * Number(room.selectedOptions[0].dataset.rate);
  const meals = breakfast ? nights * guests * 550 : 0;
  const result = {nights, lodging, meals, total: lodging + meals};
  const note = 'Расчёт в браузере.';
  byId('amount').textContent = money(result.total);
  byId('details').textContent = 'Ночей: ' + result.nights + '. Проживание: ' +
    money(result.lodging) + '. Завтраки: ' + money(result.meals) + '.';
  byId('note').textContent = note;
});
