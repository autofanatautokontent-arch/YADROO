import { $, esc } from '../../core/utils.js';
import { ic, logoMark } from '../../core/icons.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { closeModal, modal } from '../../core/overlays.js';
import { fieldHTML, segHTML, setSeg, validate } from '../../core/table.js';
import { T, dec, money, nnum, unitName } from '../../data/industry-packs.js';
import { P, unitById } from '../../data/retail-nova-retail.js';
import { route } from '../../layout/shell.js';
import { TONE, X } from './core.js';
import { mv } from '../../core/mvp.js';

/* ==========================================================================
   ALERTS & TELEGRAM
   ========================================================================== */
function renderAlerts(v) {
  const p = P(), tg = X.tg;
  v.innerHTML = `<div class="xp" data-noi18n>
    <div class="ph"><div><div class="eyebrow">${ic('bell')}${esc(p.company)} · ${T(p.short)}</div><h1>${T(['Alerts & Telegram', 'Ogohlantirishlar va Telegram', 'Уведомления и Telegram'])}</h1><p>${T(['A short report every morning and an instant message when something goes wrong.', 'Har kuni ertalab qisqa hisobot va muammo boʻlsa darhol xabar.', 'Короткий отчёт каждое утро и мгновенное сообщение при проблеме.'])}</p></div>
      <div class="ph-actions"><button class="btn btn-primary" data-a="xTgTest">${ic('send')}${T(['Send test message', 'Test xabar yuborish', 'Отправить тест'])}</button></div></div>
    <div class="xal-grid"><div class="col gap16">
      <div class="card"><div class="card-h"><div><h3>${T(['Telegram bot', 'Telegram bot', 'Telegram-бот'])}</h3><div class="sub">${mv(p.bot || 'YADROO Bot', 'YADROO Bot · ' + T(['demo', 'demo', 'демо']))}</div></div>${p.sample ? `<span class="badge">${T(['Sample', 'Namuna', 'Пример'])}</span>` : `<span class="badge b-pos"><span class="sd ok"></span>${T(['Connected', 'Ulangan', 'Подключён'])}</span>`}</div>
        <div class="card-b"><div class="lbl">${T(['Recipients', 'Qabul qiluvchilar', 'Получатели'])}</div><div class="row wrap" style="gap:8px" id="tgRec">${p.recipients.map(r => `<span class="chip on">${ic('user')}${T(r)}</span>`).join('')}${tg.extra.map(r => `<span class="chip on">${ic('user')}${esc(r)}</span>`).join('')}<button class="chip" data-a="xTgAdd">${ic('plus')}${T(['Add', 'Qoʻshish', 'Добавить'])}</button></div></div></div>
      <div class="card"><div class="card-h"><div><h3>${T(['Daily report', 'Kunlik hisobot', 'Ежедневный отчёт'])}</h3><div class="sub">${T(['What the director gets every morning', 'Rahbar har kuni ertalab nima oladi', 'Что руководитель получает каждое утро'])}</div></div></div>
        <div class="card-b col gap12"><div class="row wrap" style="gap:12px"><span class="lbl" style="margin:0">${T(['Time', 'Vaqt', 'Время'])}</span>${segHTML('xTgTime', ['08:00', '09:00', '10:00', '18:00'].map(t => [t, t]), tg.time)}<span class="lbl" style="margin:0 0 0 8px">${T(['Days', 'Kunlar', 'Дни'])}</span>${segHTML('xTgDays', [['all', T(['Every day', 'Har kuni', 'Каждый день'])], ['work', T(['Mon–Sat', 'Du–Sha', 'Пн–Сб'])]], tg.days)}</div>
          <div class="xtg-items">${[['sales', ['Yesterday’s sales', 'Kechagi savdo', 'Вчерашние продажи']], ['plan', ['Month plan progress', 'Oylik reja bajarilishi', 'Выполнение плана']], ['rank', ['Best and worst units', 'Eng yaxshi va eng past', 'Лучшие и худшие']], ['alerts', ['Problems', 'Muammolar', 'Проблемы']], ['ai', ['AI advice', 'AI tavsiyasi', 'Совет ИИ']]].map(([k, l]) => `<label class="row" style="gap:8px;font-size:13px"><input type="checkbox" class="chk" data-ch="xTgItem" data-k="${k}" ${tg.items[k] ? 'checked' : ''}>${T(l)}</label>`).join('')}</div></div></div>
      <div class="card"><div class="card-h"><div><h3>${T(['Alert rules', 'Ogohlantirish qoidalari', 'Правила уведомлений'])}</h3><div class="sub">${T(['Checked every hour · sent to Telegram', 'Har soatda tekshiriladi · Telegramga yuboriladi', 'Проверяются каждый час · уходят в Telegram'])}</div></div></div>
        <div class="xrules">${p.rules.map((r, i) => `<div class="xrule"><label class="switch"><input type="checkbox" data-ch="xRuleOn" data-i="${i}" ${r.on ? 'checked' : ''} aria-label="On"><i></i></label><span class="xr-n">${T(r.n)}</span><span class="xr-v"><input class="input sm tnum" type="number" value="${r.v}" data-ch="xRuleVal" data-i="${i}" aria-label="Threshold"><span class="muted">${T(r.u)}</span></span></div>`).join('')}</div></div>
      <div class="card exec-ins"><div class="card-h"><div><h3>${T(['Recent alerts', 'Soʻnggi ogohlantirishlar', 'Последние уведомления'])}</h3></div></div>${p.insights.slice(0, 3).map((i, n) => `<div class="ex-ins" data-a="xOpenInsight" data-i="${n}"><span class="ir-ic badge ${TONE[i.sev]}">${ic(i.icon)}</span><div style="min-width:0"><b>${T(i.title)}</b><small>${['08:00', T(['yesterday 19:40', 'kecha 19:40', 'вчера 19:40']), T(['yesterday 11:15', 'kecha 11:15', 'вчера 11:15'])][n]} · Telegram</small></div></div>`).join('')}</div>
    </div>
    <div class="tg-wrap"><div class="tg-phone" id="tgPhone"><div class="tg-head"><span class="tg-av">${logoMark(22, { mono: true })}</span><div><b>YADROO Bot</b><small>${T(['bot', 'bot', 'бот'])}</small></div></div><div class="tg-body" id="tgBody">${tgMessage()}</div></div><div class="muted" style="font-size:12px;text-align:center;margin-top:10px">${T(['Preview of the message', 'Xabarning koʻrinishi', 'Предпросмотр сообщения'])}</div></div></div>
  </div>`;
}
function tgMessage() {
  const p = P(), d = p.daily, tg = X.tg, it = tg.items, pl = p.plan, best = unitById(d.best), worst = unitById(d.worst);
  const lines = [`<b>📊 ${esc(p.company)} — ${T(['daily report', 'kunlik hisobot', 'ежедневный отчёт'])}</b>`, `<span class="tg-dim">${T([`${pl.day} November`, `${pl.day}-noyabr`, `${pl.day} ноября`])}</span>`];
  if (it.sales) lines.push(`💰 ${T(['Sales', 'Savdo', 'Продажи'])}: <b>${money(d.sales)}</b> (${d.d >= 0 ? '+' : ''}${dec(d.d, 1)}% ${T(['vs last week', 'oʻtgan haftaga', 'к прошлой неделе'])})`, `🧾 ${p.dailyWord ? T(p.dailyWord) : p.id === 'fmcg' ? T(['Orders', 'Buyurtmalar', 'Заказы']) : T(['Checks', 'Cheklar', 'Чеки'])}: <b>${nnum(d.checks)}</b>`, ...(d.extra || []).map(e => `${e[0]} ${T(e[1])}`));
  if (it.plan) lines.push(`🎯 ${T(['November plan', 'Noyabr rejasi', 'План ноября'])}: <b>${dec(pl.mtd / pl.total * 100, 0)}%</b> (${pl.day}/${pl.days} ${T(['days', 'kun', 'дн.'])})`);
  if (it.rank) lines.push(`🏆 ${T(['Best', 'Eng yaxshi', 'Лучший'])}: ${esc(unitName(best))} — ${d.bestP}%`, `🔻 ${T(['Lowest', 'Eng past', 'Худший'])}: ${esc(unitName(worst))} — ${d.worstP}%`);
  if (it.alerts) lines.push(`⚠️ ${T(d.alert)}`);
  if (it.ai) lines.push(`🤖 ${T(['AI', 'AI', 'ИИ'])}: ${T(d.ai)}`);
  return `<div class="tg-msg">${lines.join('<br>')}<span class="tg-time">${tg.time}</span></div><div class="tg-btns"><span>${T(['Open YADROO', 'YADROOʼni ochish', 'Открыть YADROO'])}</span><span>${T(['Ask AI', 'AIʼdan soʻrash', 'Спросить ИИ'])}</span></div>`;
}
const tgRefresh = () => { const b = $('#tgBody'); if (b) b.innerHTML = tgMessage(); };
A.xTgTime = el => { setSeg(el); X.tg.time = el.dataset.v; tgRefresh(); };
A.xTgDays = el => { setSeg(el); X.tg.days = el.dataset.v; };
A.xTgItem = el => { X.tg.items[el.dataset.k] = el.checked ? 1 : 0; tgRefresh(); };
A.xRuleOn = el => { const r = P().rules[+el.dataset.i]; r.on = el.checked ? 1 : 0; toast(el.checked ? T(['Alert on', 'Ogohlantirish yoqildi', 'Уведомление включено']) : T(['Alert off', 'Ogohlantirish oʻchirildi', 'Уведомление выключено']), { type: 'info', sub: T(r.n) }); };
A.xRuleVal = el => { const r = P().rules[+el.dataset.i]; r.v = +el.value; toast(T(['Saved', 'Saqlandi', 'Сохранено']), { type: 'info', sub: `${T(r.n)}: ${r.v} ${T(r.u)}` }); };
A.xTgTest = () => { const ph = $('#tgPhone'); if (ph) { ph.classList.remove('ping'); void ph.offsetWidth; ph.classList.add('ping'); } if (P().sample) return toast(T(['This is how the message will look', 'Xabar shunday koʻrinadi', 'Так будет выглядеть сообщение']), { type: 'info', sub: T(['Sample mode: nothing is actually sent.', 'Namuna rejimi: haqiqatda yuborilmaydi.', 'Режим примера: на самом деле не отправляется.']) }); toast(T(mv(['Test message sent', 'Test xabar yuborildi', 'Тестовое сообщение отправлено'], ['Test message sent (demo)', 'Test xabar yuborildi (demo)', 'Тестовое сообщение отправлено (демо)'])), { sub: T(P().recipients[0]) }); };
A.xTgAdd = () => {
  modal({ title: T(['Add recipient', 'Qabul qiluvchi qoʻshish', 'Добавить получателя']), size: 'sm', body: `<div data-noi18n class="col gap12">${fieldHTML(T(['Name', 'Ism', 'Имя']), '<input class="input" name="tgName" placeholder="Dilnoza">', { msg: T(['Enter a name.', 'Ismni kiriting.', 'Введите имя.']) })}${fieldHTML('Telegram', '<input class="input" name="tgUser" placeholder="@username">')}</div>`, foot: `<div class="right" data-noi18n><button class="btn" data-a="closeModal">${T(['Cancel', 'Bekor qilish', 'Отмена'])}</button><button class="btn btn-primary" data-a="xTgAddOk">${T(['Add', 'Qoʻshish', 'Добавить'])}</button></div>` });
};
A.xTgAddOk = () => { const m = $('.modal'); if (!validate(m, [['tgName', v => v.length > 1, T(['Enter a name.', 'Ismni kiriting.', 'Введите имя.'])]])) return; const n = $('[name=tgName]', m).value.trim(); X.tg.extra.push(n); closeModal(); route(); toast(T(['Recipient added', 'Qabul qiluvchi qoʻshildi', 'Получатель добавлен']), { sub: n }); };

export { renderAlerts, tgMessage, tgRefresh };
