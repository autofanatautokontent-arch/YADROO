import { $, esc } from '../../core/utils.js';
import { IC, ic } from '../../core/icons.js';
import { S } from '../../core/state.js';
import { A } from '../../core/actions.js';
import { toast } from '../../core/toasts.js';
import { segHTML, setSeg } from '../../core/table.js';
import { T, dec, money } from '../../data/industry-packs.js';
import { P } from '../../data/retail-nova-retail.js';
import { route } from '../../layout/shell.js';
import { xhbars } from '../executive/core.js';
import { XP } from '../executive/settings.js';
import { mv } from '../../core/mvp.js';

/* ==========================================================================
   ROI calculator (all industries; defaults per pack)
   ========================================================================== */
const ROIS = {};
const roiState = () => (ROIS[S.industry] = ROIS[S.industry] || { ...P().roi, sc: 'base' });
const ROI_F = [
  ['rev', ['Monthly sales', 'Oylik savdo', 'Продажи в месяц'], ['M UZS', 'mln soʻm', 'млн сум']],
  ['margin', ['Gross margin', 'Yalpi marja', 'Валовая маржа'], '%'],
  ['grow', ['Sales growth with YADROO', 'YADROO bilan savdo oʻsishi', 'Рост продаж с YADROO'], '%'],
  ['save', ['Cost savings (share of sales)', 'Xarajat tejash (savdoga nisbatan)', 'Экономия затрат (от продаж)'], '%'],
  ['hours', ['Hours saved on reports', 'Hisobotga tejalgan vaqt', 'Сэкономленные часы на отчётах'], ['h / month', 'soat / oy', 'ч / мес.']],
  ['rate', ['Cost of one hour', '1 soat narxi', 'Стоимость часа'], ['K UZS', 'ming soʻm', 'тыс. сум']],
  ['price', ['YADROO fee (estimate)', 'YADROO toʻlovi (taxminiy)', 'Плата за YADROO (оценка)'], ['M UZS / month', 'mln soʻm / oy', 'млн сум / мес.']]
];
function renderROI(v) {
  const p = P(), r = roiState();
  v.innerHTML = `<div class="xp" data-noi18n>
    <div class="ph"><div><div class="eyebrow">${ic('calculator')}${esc(p.company)} · ${T(p.short)}</div><h1>${T(['ROI calculator', 'ROI hisob-kitobi', 'Расчёт ROI'])}</h1><p>${T(['How much YADROO can return on your own numbers. Change any blue field.', 'YADROO oʻz raqamlaringiz asosida qancha foyda qaytarishi mumkin. Koʻk maydonlarni oʻzgartiring.', 'Сколько YADROO может вернуть на ваших цифрах. Меняйте любые синие поля.'])}</p></div>
      <div class="ph-actions"><button class="btn" data-a="xShareTg">${ic('send')}Telegram</button><button class="btn btn-primary" data-a="roiOffer">${ic('file')}${T(['Add to proposal', 'Tijoriy taklifga qoʻshish', 'Добавить в КП'])}</button></div></div>
    <div class="roi-grid">
      <div class="card"><div class="card-h"><div><h3>${T(['Your numbers', 'Sizning raqamlaringiz', 'Ваши цифры'])}</h3><div class="sub">${T(['Monthly · blue = your input', 'Oylik · koʻk — siz kiritasiz', 'В месяц · синее — ваш ввод'])}</div></div></div>
        <div class="card-b roi-in">${ROI_F.map(([k, l, u]) => `<label class="roi-f"><span>${T(l)}</span><span class="roi-iw"><input class="input tnum" type="number" step="any" min="0" value="${r[k]}" data-in="roiIn" data-k="${k}" aria-label="${esc(T(l))}"><em>${T(u)}</em></span></label>`).join('')}</div>
        <div class="card-b roi-sc"><span class="lbl" style="margin:0">${T(['Scenario', 'Ssenariy', 'Сценарий'])}</span>${segHTML('roiSc', [['low', T(['Cautious', 'Ehtiyotkor', 'Осторожный'])], ['base', T(['Base', 'Asosiy', 'Базовый'])], ['high', T(['Optimistic', 'Optimistik', 'Оптимистичный'])]], r.sc)}<button class="link-btn" data-a="roiReset">${ic('refresh')}${T(['Reset', 'Asl holiga', 'Сбросить'])}</button></div></div>
      <div class="col gap16"><div class="card roi-out" id="roiOut"></div>
        <div class="card"><div class="card-h"><div><h3>${T(['Where the return comes from', 'Foyda qayerdan keladi', 'Откуда берётся отдача'])}</h3></div></div><ul class="roi-why">${(p.roi.why || []).map(w => `<li>${ic('check')}<span>${T(w)}</span></li>`).join('')}</ul></div></div>
    </div>
    <div class="note mt16">${ic('info')}<span>${T(['Estimate only. The real effect is measured during the pilot on connected data. The YADROO fee is a placeholder until the commercial offer.', 'Hisob-kitob taxminiy. Haqiqiy natija pilot davomida ulangan maʼlumotlarda oʻlchanadi. YADROO toʻlovi tijoriy taklifgacha shartli.', 'Это оценка. Реальный эффект измеряется в пилоте на подключённых данных. Плата за YADROO условна до коммерческого предложения.'])}</span></div>
  </div>`;
  roiCalc();
}
function roiCalc() {
  const r = roiState(), k = { low: 0.5, base: 1, high: 1.5 }[r.sc], n = x => Math.max(0, +x || 0);
  const gp = n(r.rev) * 1e6 * n(r.grow) / 100 * n(r.margin) / 100 * k, sv = n(r.rev) * 1e6 * n(r.save) / 100 * k, tm = n(r.hours) * n(r.rate) * 1e3;
  const tot = gp + sv + tm, pr = n(r.price) * 1e6, net = tot - pr, roi = pr ? tot / pr : 0, pb = tot > 0 ? pr / tot * 30 : 0;
  const box = $('#roiOut'); if (!box) return;
  const parts = [[T(['Extra gross profit', 'Qoʻshimcha yalpi foyda', 'Доп. валовая прибыль']), gp], [T(['Cost savings', 'Xarajat tejash', 'Экономия затрат']), sv], [T(['Time saved', 'Tejalgan vaqt', 'Сэкономленное время']), tm]];
  box.innerHTML = `<div class="roi-big"><div class="lbl">${T(['Net gain per month, after the YADROO fee', 'Oyiga sof foyda (YADROO toʻlovidan keyin)', 'Чистая выгода в месяц (после оплаты YADROO)'])}</div><div class="rb-v tnum ${net >= 0 ? 'pos-t' : 'neg-t'}">${net >= 0 ? '+' : '−'}${money(Math.abs(net))}</div><div class="muted">${T(['Per year', 'Yiliga', 'В год'])}: <b class="tnum">${net >= 0 ? '+' : '−'}${money(Math.abs(net * 12))}</b></div></div>
    <div class="roi-stats"><div><small>ROI</small><b class="tnum">${dec(roi, 1)}×</b></div><div><small>${T(['Pays back in', 'Oʻzini qoplaydi', 'Окупается за'])}</small><b class="tnum">${tot <= 0 ? '—' : pb < 1 ? T(['under 1 day', '1 kundan kam', 'меньше дня']) : dec(pb, 0) + ' ' + T(['days', 'kun', 'дн.'])}</b></div><div><small>${T(['Total gain / month', 'Jami foyda / oy', 'Вся выгода / мес.'])}</small><b class="tnum">${money(tot)}</b></div></div>
    <div class="card-b">${tot > 0 ? xhbars(parts, 'money') : `<div class="muted">${T(['Enter your numbers to see the result.', 'Natijani koʻrish uchun raqamlarni kiriting.', 'Введите цифры, чтобы увидеть результат.'])}</div>`}</div>`;
}
A.roiIn = el => { roiState()[el.dataset.k] = el.value === '' ? '' : +el.value; roiCalc(); };
A.roiSc = el => { setSeg(el); roiState().sc = el.dataset.v; roiCalc(); };
A.roiReset = () => { delete ROIS[S.industry]; route(); };
A.roiOffer = () => { const r = roiState(); toast(T(mv(['Added to the commercial offer', 'Tijoriy taklifga qoʻshildi', 'Добавлено в КП'], ['Added to the commercial offer (demo)', 'Tijoriy taklifga qoʻshildi (demo)', 'Добавлено в КП (демо)'])), { sub: esc(P().company) + ' · ' + T(['monthly sales', 'oylik savdo', 'продажи в месяц']) + ' ' + money(r.rev * 1e6) }); };
XP.roi = { title: ['ROI calculator', 'ROI hisob-kitobi', 'Расчёт ROI'], render: renderROI };

/* ---------- icons ---------- */
Object.assign(IC, {
  sofa: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M4 18v2"/><path d="M20 18v2"/><path d="M12 4v9"/>',
  calculator: '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'
});

export { ROIS, roiState, ROI_F, renderROI, roiCalc };
