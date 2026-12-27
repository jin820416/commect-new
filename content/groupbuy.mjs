// Group-buy page (mock-up).
// Coffees: taken from the Supabase project "commect", tables products and producers (read 2026-12-06):
// name, name_en, varieties, process, grade, packing (kg per bag), country, region, cup_notes,
// producer name, altitude and thumbnail. Korean cup notes are translations of products.cup_notes.
// Price: offers.price of the same product (US cents per lb, FOB, outright; read 2026-12-06) is kept as `offer`.
// Won per kg = offer x 22.046 (cents/lb -> USD per tonne) x rate / 1000, rounded to 100 won.
// rate: won per US dollar, the latest indices.krw_usd_rate (2026-12-05). Freight, duty and margin are not added.
// Made up for the mock-up (not in the database): target, joined, roasters, deadlineDays, arrival.
// The order list is kept in the visitor's browser. "Place order" emails it to COMMECT through /api/inquiry
// (lib/inquiry.mjs), with the visitor's contact details; there is no payment.
// deadlineDays: days from the build date to the closing date (the build writes the actual date).

const rate = 1319.85;
const wonPerKg = offer => Math.round(offer * 22.046 * rate / 1000 / 100) * 100;

// closed: true closes every lot. The cards show "마감" with the controls disabled and hide the
// progress (bags joined, roasters, deadline), and the server
// refuses orders (lib/inquiry.mjs). [2026-12-28]
export const groupbuy = {
  closed: true,
  rate,
  // products.thumbnail: public files in the project's Supabase storage, linked directly (not copied).
  thumbnailBase: 'https://ebryydminuwimkffautk.supabase.co/storage/v1/object/public/images/thumbnails/',
  lots: [
    {
      id: 'col-cauca-juan-martin-gesha', thumbnail: 'col-juan-martin.jpg', packing: 70, grade: 'AAA', altitude: '',
      offer: 1100, target: 10, joined: 7, roasters: 6, deadlineDays: 9,
      ko: { origin: '콜롬비아 · 카우카', name: '콜롬비아 카우카 후안 마르틴 게이샤', farm: '후안 마르틴 (Juan Martin)', variety: '게이샤 (Gesha)', process: '워시드', notes: '', arrival: '2027년 4월' },
      en: { origin: 'Colombia · Cauca', name: 'Colombia Cauca Juan Martin Gesha', farm: 'Juan Martin', variety: 'Gesha', process: 'Washed', notes: '', arrival: 'April 2027' },
    },
    {
      id: 'col-narino-los-pinos-pink-bourbon', thumbnail: 'col-los-pinos.jpg', packing: 70, grade: 'AAA', altitude: '',
      offer: 610, target: 20, joined: 13, roasters: 9, deadlineDays: 14,
      ko: { origin: '콜롬비아 · 나리뇨', name: '콜롬비아 나리뇨 로스 피노스 핑크버번', farm: '로스 피노스 (Los Pinos)', variety: '핑크 버번 (Pink Bourbon)', process: '워시드', notes: '', arrival: '2027년 3월' },
      en: { origin: 'Colombia · Nariño', name: 'Colombia Narino Los Pinos Pink Bourbon', farm: 'Los Pinos', variety: 'Pink Bourbon', process: 'Washed', notes: '', arrival: 'March 2027' },
    },
    {
      id: 'col-cauca-juan-martin-sidra', thumbnail: 'col-juan-martin.jpg', packing: 70, grade: 'AAA', altitude: '',
      offer: 850, target: 10, joined: 4, roasters: 4, deadlineDays: 21,
      ko: { origin: '콜롬비아 · 카우카', name: '콜롬비아 카우카 후안 마르틴 시드라', farm: '후안 마르틴 (Juan Martin)', variety: '시드라 (Sidra)', process: '워시드', notes: '', arrival: '2027년 4월' },
      en: { origin: 'Colombia · Cauca', name: 'Colombia Cauca Juan Martin Sidra', farm: 'Juan Martin', variety: 'Sidra', process: 'Washed', notes: '', arrival: 'April 2027' },
    },
    {
      id: 'gtm-jalapa-el-pinal-gesha', thumbnail: 'guat-finca-el-pinal.jpg', packing: 69, grade: 'SHB', altitude: '1,450–1,500m',
      offer: 1100, target: 12, joined: 10, roasters: 8, deadlineDays: 6,
      ko: { origin: '과테말라 · 할라파', name: '과테말라 핀카 엘 피날 게이샤', farm: '핀카 엘 피날 (Finca El Pinal)', variety: '게이샤 (Gesha)', process: '워시드', notes: '재스민, 쥬시, 캐러멜, 초콜릿', arrival: '2027년 3월' },
      en: { origin: 'Guatemala · Jalapa', name: 'Guatemala Finca El Pinal Gesha', farm: 'Finca El Pinal', variety: 'Gesha', process: 'Washed', notes: 'Jasmine, juicy, caramel, chocolate', arrival: 'March 2027' },
    },
    {
      id: 'gtm-la-bella-pacamara-natural', thumbnail: 'guat-finca-la-bella.jpg', packing: 69, grade: 'SHB', altitude: '1,550–1,650m',
      offer: 650, target: 16, joined: 5, roasters: 4, deadlineDays: 28,
      ko: { origin: '과테말라 · 시에라 데 라스 미나스', name: '과테말라 핀카 라 벨라 파카마라 내추럴', farm: '핀카 라 벨라 (Finca La Bella)', variety: '파카마라 (Pacamara)', process: '내추럴', notes: '실키, 타마린드, 건자두, 쥬시, 또렷한 산미', arrival: '2027년 4월' },
      en: { origin: 'Guatemala · Sierra de las Minas', name: 'Guatemala Finca La Bella Pacamara Natural', farm: 'Finca La Bella', variety: 'Pacamara', process: 'Natural', notes: 'Silky, tamarind, prune, juicy, well-defined acidity', arrival: 'April 2027' },
    },
    {
      id: 'gtm-atitlan-san-jose-typica', thumbnail: 'guat-finca-san-jose.jpg', packing: 69, grade: 'SHB', altitude: '1,550–2,100m',
      offer: 470, target: 20, joined: 12, roasters: 8, deadlineDays: 17,
      ko: { origin: '과테말라 · 아티틀란', name: '과테말라 핀카 산 호세 티피카 워시드', farm: '핀카 산 호세 델 라고 (Finca San Jose Del Lago)', variety: '티피카 (Typica)', process: '워시드', notes: '시트러스, 레몬, 초콜릿, 밝은 산미', arrival: '2027년 3월' },
      en: { origin: 'Guatemala · Atitlán', name: 'Guatemala Finca San Jose Del Lago Typica', farm: 'Finca San Jose Del Lago', variety: 'Typica', process: 'Washed', notes: 'Citrus, lemon, chocolate, bright', arrival: 'March 2027' },
    },
  ].map(lot => ({ ...lot, price: wonPerKg(lot.offer) })),
  ko: {
    title: '함께 들여오는 스페셜티 생두', text: '세계 곳곳의 다양한 스페셜티 생두를\n필요한 물량만큼 구매하실 수 있도록 지원합니다.',
    stepsTitle: '공동구매는 이렇게 진행됩니다',
    steps: [
      ['참여 신청', '원하는 생두를 백 단위로 담아 신청합니다.'],
      ['모집 마감', '마감일에 모집을 닫고, 참여 수량과 금액을 확정해 안내해 드립니다.'],
      ['입금 확인', '안내받은 금액을 입금하시면 확인 후 산지에 발주합니다.'],
      ['해상 운송', '선적부터 국내 입항까지 운송 일정을 계속 확인해 알려드립니다.'],
      ['품질 확인', '국내에 도착하면 품질을 확인하고, 신청하신 수량대로 나눕니다.'],
      ['국내 배송', '나눈 생두를 지정하신 곳으로 보내드립니다.'],
    ],
    listTitle: '모집 중인 생두', listText: '백 단위로 참여하실 수 있습니다.',
    specs: { farm: '농장', variety: '품종', process: '가공', grade: '등급', altitude: '재배 고도', arrival: '입고 예정' },
    perKg: '/kg', bagOf: '1백 {kg}kg · {price}', money: '{n}원',
    progress: '{joined} / {target}백 모집', roasters: '{n}곳 참여', deadline: '마감 {date}', closed: '마감',
    quantity: '수량(백)', decrease: '수량 줄이기', increase: '수량 늘리기', add: '주문 담기',
    added: '{n}백을 담았습니다.', full: '남은 수량을 모두 담았습니다.', inCart: '담은 수량 {n}백',
    cartTitle: '담은 주문', cartEmpty: '아직 담은 생두가 없습니다.',
    remove: '삭제', clear: '모두 비우기', line: '{n}백 · {kg}kg',
    totalBags: '합계 수량', totalKg: '합계 중량', totalAmount: '합계 금액', totalBagsValue: '{n}백', totalKgValue: '{n}kg',
    vat: '부가세 별도', checkout: '주문 신청',
    orderKind: '공동구매 주문', orderTitle: '신청하시는 분', orderSubmit: '신청 보내기',
    orderConsent: '주문 처리를 위한 개인정보 수집·이용에 동의합니다.',
    orderSuccess: '주문 신청이 접수되었습니다. 남겨주신 연락처로 안내해드리겠습니다.',
    bar: '담은 주문 {n}백 · {amount}',
  },
  en: {
    title: 'Specialty Green Coffee, Sourced Together', text: 'We help you buy a wide range of specialty green coffees\nfrom around the world, in the volume you need.',
    stepsTitle: 'How a Group Buy Works',
    steps: [
      ['Join', 'Add the coffees you want, by the bag.'],
      ['Closing', 'The lot closes on the closing date, and we confirm your quantity and amount.'],
      ['Payment', 'Once your payment is confirmed, we place the order at origin.'],
      ['Ocean freight', 'We keep track of the schedule from shipment to arrival in Korea and keep you updated.'],
      ['Quality check', 'On arrival in Korea we check the quality and divide the coffee by order.'],
      ['Domestic delivery', 'Your coffee is delivered to the address you name.'],
    ],
    listTitle: 'Open Lots', listText: 'You can join by the bag.',
    specs: { farm: 'Farm', variety: 'Variety', process: 'Process', grade: 'Grade', altitude: 'Altitude', arrival: 'Expected arrival' },
    perKg: '/kg', bagOf: '1 bag = {kg} kg · {price}', money: '₩{n}',
    progress: '{joined} / {target} bags', roasters: '{n} roasters joined', deadline: 'Closes {date}', closed: 'Closed',
    quantity: 'Quantity (bags)', decrease: 'Decrease quantity', increase: 'Increase quantity', add: 'Add to order',
    added: 'Added {n} bag(s).', full: 'All remaining bags are in your order.', inCart: '{n} bag(s) in your order',
    cartTitle: 'Your Order', cartEmpty: 'No coffees added yet.',
    remove: 'Remove', clear: 'Clear all', line: '{n} bag(s) · {kg} kg',
    totalBags: 'Total bags', totalKg: 'Total weight', totalAmount: 'Total amount', totalBagsValue: '{n}', totalKgValue: '{n} kg',
    vat: 'VAT not included', checkout: 'Place order',
    orderKind: 'Group-buy order', orderTitle: 'Your details', orderSubmit: 'Send order',
    orderConsent: 'I agree to the collection and use of my personal information to handle this order.',
    orderSuccess: 'Your order request has been received. We will contact you using the details provided.',
    bar: 'Your order: {n} bag(s) · {amount}',
  },
};
