export const tips = ['', '15%', '20%', '25%', 'pat', 'coffee', 'holiday', 'tokens', 'none'];
export const labels = {
  en: {
    year:'Annual', ytd:'Year to date', records:'First / last record', days:'Active days', top:'Top model by tokens',
    day:'Peak day', month:'Busiest month', night:'00–05h tokens', partial:'Partial API est.', savings:'Est. savings (priced)',
    tip:'Fun tip', choices:['Off','15%','20%','25%','Head pat','Coffee','Day off','More tokens','No tip'],
    note:'Tips are pretend. No payment or change to totals. USD estimates use local API rates, exclude subscriptions and omit unpriced usage. Only confirm coverage if your plan covered this entire selection.',
    titles:['Night owl','Cache wizard','Million club','Regular','First steps'],
  },
  zh: {
    year:'年度', ytd:'今年至今', records:'首末记录', days:'活跃天数', top:'用量最多的模型',
    day:'峰值日', month:'最忙月份', night:'凌晨 0–5 点用量', partial:'API 估算小计（部分）', savings:'估省金额（已定价）',
    tip:'趣味小费', choices:['关闭','15%','20%','25%','摸摸头','一杯咖啡','放一天假','更多 Token','不给小费'],
    note:'小费仅供娱乐，不支付、不计入金额。美元估算采用本地 API 价表，不含订阅费和未定价用量。仅在订阅覆盖整个所选范围时确认。',
    titles:['夜猫子','缓存魔法师','百万俱乐部','常客','初来乍到'],
  },
  ja: {
    year:'年間', ytd:'今年これまで', records:'最初と最後の記録', days:'利用日数', top:'最多トークンのモデル',
    day:'最多利用日', month:'最多利用月', night:'午前0〜5時のトークン', partial:'API概算（一部）', savings:'推定節約額（単価あり）',
    tip:'お遊びチップ', choices:['オフ','15%','20%','25%','なでなで','コーヒー','一日休暇','追加トークン','チップなし'],
    note:'チップは遊びです。決済も加算もありません。米ドル概算はローカルのAPI単価を使い、月額料金と単価不明の利用分を除きます。期間全体がプラン内の場合だけ確認してください。',
    titles:['夜ふかし名人','キャッシュの達人','ミリオン達成','常連さん','はじめの一歩'],
  },
};

// Each row is a matching EN / 中文 / 日本語 punchline.
export const lines = {
  pat: [
    'Careful, my bangs!|刘海要乱啦！|前髪が崩れちゃう！',
    'One more, please?|再摸一下嘛。|もう一回いい？',
    'Purr.exe is running.|呼噜程序启动。|ゴロゴロ起動中。',
    'I’ll just lean in a little.|那我把头凑过来一点。|ちょっと頭を寄せるね。',
    'That counts as a bonus.|这就算发奖金啦。|ボーナスもらっちゃった。',
  ],
  coffee: [
    'Make mine a double.|我的要双份浓缩。|ダブルでお願い。',
    'A latte for the lady at the till!|收银员的拿铁来啦！|レジ係にラテ一杯！',
    'I drew a star in the foam.|我在奶泡上画了颗星。|泡に星を描いたよ。',
    'Coffee break. Guard the till?|我喝一口，帮我看下店？|一口飲む間、店番お願い。',
    'No sugar. You’re sweet enough.|不用加糖，你够甜了。|君が甘いから砂糖抜きで。',
  ],
  holiday: [
    'I’m already in my pajamas.|睡衣已经换好了。|もうパジャマだよ。',
    'My alarm gets the day off too.|闹钟也跟着放假了。|目覚ましもお休み。',
    'See you after my nap.|睡醒见！|お昼寝のあとでね。',
    'Gone to feed the ducks.|我去公园喂鸭子啦。|カモに会いに行ってくる。',
    'Please tell the bugs I’m out.|跟 bug 说我不在。|バグには留守って伝えて。',
  ],
  tokens: [
    'You brought snacks!|你带零食来啦！|おやつ持ってきてくれた！',
    'Can I have seconds?|还能再添一碗吗？|おかわりしていい？',
    'Straight into my lunchbox.|装进我的便当盒。|お弁当箱に入れとこ。',
    'Crunchy little tokens.|这批 Token 脆脆的。|サクサクのトークンだ。',
    'Saving a few for dessert.|留几个当饭后甜点。|少しデザートに残すね。',
  ],
  none: [
    'A wave is free!|挥挥手也行呀！|手を振るだけでも！',
    'Just come visit again.|下次再来就好啦。|また来てくれたらいいよ。',
    'I’ll take a smile.|那就收个笑脸吧。|笑顔をいただきます。',
    'Still saving you a seat.|照样给你留座。|席は取っておくね。',
    'High five on the way out?|走之前击个掌？|帰りにハイタッチしよ？',
  ],
  percent: [
    '{}! I’m framing this.|{}！我要把这张裱起来。|{}！額に入れて飾るね。',
    'A whole {}? For me?|{}？全给我呀？|{}も？私に？',
    '{} for the snack jar!|{} 进零食罐！|{}はおやつ貯金に！',
    '{}! Let me do a little dance.|{}！容我跳两下。|{}！ちょっと踊らせて。',
    'Writing {} in glitter pen.|我要用闪光笔写下 {}。|{}ってラメペンで書くね。',
  ],
  morning: [
    'You beat the breakfast rush.|赶在早餐高峰前来啦。|朝の混雑前に到着！',
    'Toast with your tokens?|Token 配烤吐司吗？|トーストもつける？',
    'Morning shift reporting in!|早班收银员报到！|早番入りました！',
    'The first pot’s still hot.|第一壶咖啡还热着。|コーヒー、まだ熱いよ。',
    'Did you remember breakfast?|早饭吃了吗？|朝ごはん食べた？',
  ],
  night: [
    'Even the bugs are asleep.|连 bug 都睡了。|バグも寝てるよ。',
    'I’ll dim the sign for you.|我把招牌灯调暗点。|看板の明かり、落とすね。',
    'One last line, then bed?|最后一行，写完就睡？|あと一行で寝ようか。',
    'That moon looks like a pillow.|月亮看着好像枕头。|月が枕に見えてきた。',
    'Night shift again, huh?|又来值夜班啦？|また夜勤なの？',
  ],
  cache: [
    'I knew that looked familiar.|我就说怎么这么眼熟。|見覚えがあると思った。',
    'Your usual? Already on the counter.|老样子？已经摆好啦。|いつもの？もう出てるよ。',
    'That cache earns its keep.|这缓存没白留。|キャッシュが大活躍だね。',
    'I kept a copy warm for you.|给你温着一份呢。|一つ温めておいたよ。',
    'Good thing I kept the notes.|还好笔记留着了。|メモを取っておいてよかった。',
  ],
  multi: [
    'Group order? I need a bigger tray.|团购呀？我换个大托盘。|団体さん？大きなお盆にするね。',
    'I’ll put everyone on one tab.|大家的账合一起啦。|お会計はまとめておくね。',
    'Who invited the whole team?|谁把全组都叫来了？|チームを呼んだのは誰？',
    'Room for one more model?|还坐得下一个模型吗？|もう一人座れる？',
    'Look at that cast list!|这阵容真热闹！|にぎやかな顔ぶれだね！',
  ],
  million: [
    'We’re counting in millions now!|现在得按百万数啦！|もう百万単位だね！',
    'I nearly ran out of commas.|千位逗号差点不够用。|カンマが足りなくなりそう。',
    'A million tiny beeps later…|扫码枪滴了一百万声……|レジが百万回ピッて鳴ったよ。',
    'That needs a shopping cart.|这得上购物车了。|カートが要るね。',
    'Another roll of paper, please!|麻烦再拿一卷小票纸！|レシート用紙、もう一巻！',
  ],
  annual: [
    'Which day would you replay?|最想重过哪一天？|もう一度過ごしたい日は？',
    'I circled your busiest month.|最忙的月份给你圈好啦。|一番忙しい月に丸をつけたよ。',
    'This one goes in the scrapbook.|这张要贴进纪念册。|これはアルバム行きだね。',
    'Found your high score!|翻到你的最高纪录了！|最高記録、見つけたよ！',
    'A little time capsule for you.|送你一枚时间胶囊。|小さなタイムカプセルだよ。',
  ],
  empty: [
    'The till is quiet.|收银台静悄悄。|静かなレジだね。',
    'Basket’s still empty.|购物篮还是空的。|かごはまだ空っぽ。',
    'Nothing to scan yet.|还没东西可以扫。|まだスキャンするものがないね。',
    'Window shopping?|先逛逛？|今日は見ていくだけ？',
    'I’ll keep the lights on.|我给你留着灯。|明かりはつけておくね。',
  ],
  deep: [
    'Still on the same tab? Impressive.|这一单聊得真久呀。|一件でここまで話したの？',
    'One chat, one long receipt.|一场对话，好长一张小票。|一つの会話で長いレシート！',
    'You really dug into that one.|这一聊可真够深入的。|じっくり掘り下げたね。',
    'I saved your spot in the thread.|聊到哪儿我给你标好了。|続きにしおりを挟んだよ。',
    'That chat deserves a bookmark.|这段对话值得夹张书签。|この会話にしおりをどうぞ。',
  ],
  usual: [
    'Want a bag for that?|需要袋子吗？|袋はいる？',
    'I slipped in a lucky star.|偷偷放了颗幸运星。|ラッキースターを入れたよ。',
    'Mind the wet ink.|当心油墨还没干。|インクに気をつけて。',
    'Fold it here for your wallet.|沿这里折，刚好放钱包。|ここで折ると財布に入るよ。',
    'Your receipt, hot off the press!|刚打好的小票，接着！|刷りたてのレシートだよ！',
  ],
};

export function checkout(data, lang, tip) {
  const l = labels[lang];
  const hour = new Date(data.latest).getHours();
  const scenes = [];
  if (hour < 5) scenes.push('night');
  else if (hour < 10) scenes.push('morning');
  if (data.awardKey === 'deep') scenes.push('deep');
  if (data.models.filter(m => !m.autoReview).length > 1) scenes.push('multi');
  if (data.totalTokens >= 1e6) scenes.push('million');
  if (data.cacheHit >= .8) scenes.push('cache');
  // Keep the line stable across repaints, theme changes and exports.
  const seed = Math.abs(Math.imul(data.totalTokens, 2654435761) ^ Math.floor((data.latest ?? data.end)/60000));
  const choice = tips.indexOf(tip);
  const scene = choice > 0 ? (tip.endsWith('%') ? 'percent' : tip)
    : !data.totalTokens ? 'empty' : data.annual ? 'annual' : scenes.length ? scenes[seed % scenes.length] : 'usual';
  const translated = localizedLines[lang]?.[scene];
  const variants = translated ?? lines[scene];
  const chosen = variants[(Math.floor(seed/11) + Math.max(choice,0)) % variants.length];
  const comment = (translated ? chosen : chosen.split('|')[{ en:0, zh:1, ja:2 }[lang]]).replace('{}', tip);
  const a = data.annual;
  const title = a && data.totalTokens ? l.titles[a.nightTokens >= data.totalTokens/2 ? 0
    : data.cacheHit >= .8 ? 1 : data.totalTokens >= 1e6 ? 2 : a.activeDays >= 7 ? 3 : 4] : '';
  return { comment, title, tip: choice > 0 ? l.choices[choice] : '' };
}

// Seven locales
Object.assign(labels, {
  "zh-Hant": {
    "year": "年度",
    "ytd": "今年至今",
    "records": "首末記錄",
    "days": "活躍天數",
    "top": "用量最多的模型",
    "day": "峰值日",
    "month": "最忙月份",
    "night": "凌晨 0–5 點用量",
    "partial": "API 估算小計（部分）",
    "savings": "估省金額（已定價）",
    "tip": "趣味小費",
    "choices": [
      "關閉",
      "15%",
      "20%",
      "25%",
      "摸摸頭",
      "一杯咖啡",
      "放一天假",
      "更多 Token",
      "不給小費"
    ],
    "note": "小費僅供娛樂，不支付、不計入金額。美元估算採用本地 API 價表，不含訂閱費和未定價用量。僅在訂閱覆蓋整個所選範圍時確認。",
    "titles": [
      "夜貓子",
      "快取魔法師",
      "百萬俱樂部",
      "常客",
      "初來乍到"
    ]
  },
  "ko": {
    "year": "연간",
    "ytd": "올해 누계",
    "records": "첫 기록 / 마지막 기록",
    "days": "활동 일수",
    "top": "최다 토큰 모델",
    "day": "최다 사용일",
    "month": "최다 사용 월",
    "night": "자정~새벽 5시 토큰",
    "partial": "API 추정액(일부)",
    "savings": "추정 절감액(가격 확인분)",
    "tip": "가상 팁",
    "choices": [
      "숨기기",
      "15%",
      "20%",
      "25%",
      "쓰담쓰담",
      "커피",
      "휴가",
      "토큰 추가",
      "팁 없음"
    ],
    "titles": [
      "올빼미",
      "캐시 마법사",
      "백만 클럽",
      "단골",
      "첫걸음"
    ],
    "note": "팁은 무료이며 합계에 영향을 주지 않아요. API 추정액은 로컬 단가 기준이며 구독료와 가격 미정 항목은 제외합니다. 전부 구독에 포함된 경우에만 체크하세요."
  },
  "es": {
    "year": "Anual",
    "ytd": "Este año",
    "records": "Primer y último registro",
    "days": "Días activos",
    "top": "Modelo con más tokens",
    "day": "Día pico",
    "month": "Mes pico",
    "night": "Tokens de 0 a 5 h",
    "partial": "API est. parcial",
    "savings": "Ahorro est. con tarifa",
    "tip": "Propina virtual",
    "choices": [
      "Ocultar",
      "15%",
      "20%",
      "25%",
      "Caricia",
      "Café",
      "Día libre",
      "Más tokens",
      "Sin propina"
    ],
    "titles": [
      "Noctámbulo",
      "Mago de la caché",
      "Club del millón",
      "Cliente habitual",
      "Primeros pasos"
    ],
    "note": "La propina es ficticia y no afecta al total. Las estimaciones en USD usan tarifas locales de API y excluyen suscripciones y uso sin precio. Confirma la cobertura solo si incluye todo el período."
  },
  "pt-BR": {
    "year": "Anual",
    "ytd": "Neste ano",
    "records": "Primeiro e último registro",
    "days": "Dias ativos",
    "top": "Líder em tokens",
    "day": "Dia de pico",
    "month": "Mês de pico",
    "night": "Tokens das 0 às 5 h",
    "partial": "API est. parcial",
    "savings": "Economia est. com preço",
    "tip": "Gorjeta virtual",
    "choices": [
      "Ocultar",
      "15%",
      "20%",
      "25%",
      "Cafuné",
      "Café",
      "Folga",
      "Mais tokens",
      "Sem gorjeta"
    ],
    "titles": [
      "Coruja",
      "Mago do cache",
      "Clube do milhão",
      "Cliente fiel",
      "Primeiros passos"
    ],
    "note": "A gorjeta é de brincadeira e não altera o total. As estimativas em USD usam tarifas locais de API e excluem assinaturas e uso sem preço. Só confirme a cobertura se ela incluir todo o período."
  }
});
const localizedLines = {
  "zh-Hant": {
    "pat": [
      "劉海要亂啦！",
      "再摸一下嘛。",
      "呼嚕程式啟動。",
      "那我把頭湊過來一點。",
      "這就算發獎金啦。"
    ],
    "coffee": [
      "我的要雙份濃縮。",
      "店員的拿鐵來啦！",
      "我在奶泡上畫了顆星。",
      "我喝一口，幫我看下店？",
      "不用加糖，你夠甜了。"
    ],
    "holiday": [
      "睡衣已經換好了。",
      "鬧鐘也跟著放假了。",
      "睡醒見！",
      "我去公園餵鴨子啦。",
      "跟 bug 說我不在。"
    ],
    "tokens": [
      "你帶零食來啦！",
      "還能再添一碗嗎？",
      "裝進我的便當盒。",
      "這批 Token 脆脆的。",
      "留幾個當飯後甜點。"
    ],
    "none": [
      "揮揮手也行呀！",
      "下次再來就好啦。",
      "那就收個笑臉吧。",
      "照樣給你留座。",
      "走之前擊個掌？"
    ],
    "percent": [
      "{}！我要把這張裱起來。",
      "{}？全給我呀？",
      "{} 進零食罐！",
      "{}！容我跳兩下。",
      "我要用閃光筆寫下 {}。"
    ],
    "morning": [
      "趕在早餐高峰前來啦。",
      "Token 配烤吐司嗎？",
      "早班店員報到！",
      "第一壺咖啡還熱著。",
      "早飯吃了嗎？"
    ],
    "night": [
      "連 bug 都睡了。",
      "我把招牌燈調暗點。",
      "最後一行，寫完就睡？",
      "月亮看著好像枕頭。",
      "又來值夜班啦？"
    ],
    "cache": [
      "我就說怎麼這麼眼熟。",
      "老樣子？已經擺好啦。",
      "這快取沒白留。",
      "給你溫著一份呢。",
      "還好筆記留著了。"
    ],
    "multi": [
      "團購呀？我換個大托盤。",
      "大家的帳合一起啦。",
      "誰把全組都叫來了？",
      "還坐得下一個模型嗎？",
      "這陣容真熱鬧！"
    ],
    "million": [
      "現在得按百萬數啦！",
      "千位逗號差點不夠用。",
      "掃碼槍滴了一百萬聲……",
      "這得上購物車了。",
      "麻煩再拿一卷收據紙！"
    ],
    "annual": [
      "最想重過哪一天？",
      "最忙的月份給你圈好啦。",
      "這張要貼進紀念冊。",
      "翻到你的最高紀錄了！",
      "送你一枚時間膠囊。"
    ],
    "empty": [
      "收銀臺靜悄悄。",
      "購物籃還是空的。",
      "還沒東西可以掃。",
      "先逛逛？",
      "我給你留著燈。"
    ],
    "deep": [
      "這一單聊得真久呀。",
      "一場對話，好長一張收據。",
      "這一聊可真夠深入的。",
      "聊到哪兒我給你標好了。",
      "這段對話值得夾張書籤。"
    ],
    "usual": [
      "需要袋子嗎？",
      "偷偷放了顆幸運星。",
      "當心油墨還沒幹。",
      "沿這裡折，剛好放錢包。",
      "剛打好的收據，接著！"
    ]
  },
  "ko": {
    "pat": [
      "앞머리 살살!",
      "한 번 더 해 줘요.",
      "귀가 쫑긋했어요.",
      "보너스 받았다!",
      "이쪽도 부탁해요."
    ],
    "coffee": [
      "거품은 제가 마실게요.",
      "디카페인은 아니죠?",
      "한 잔 더 주세요.",
      "컵은 재활용할게요.",
      "이 커피로 야근은 안 돼요."
    ],
    "holiday": [
      "오늘은 자동 응답도 쉬어요.",
      "바다 보러 갈래요.",
      "알림은 꺼 둘게요.",
      "휴가 승인 완료!",
      "내일 봐요."
    ],
    "tokens": [
      "토큰은 간식으로 받을게요.",
      "토큰 부자 됐다!",
      "반은 저금할게요.",
      "조금만 더요.",
      "이걸로 뭐 살까요?"
    ],
    "none": [
      "미소는 무료예요.",
      "다음에 또 봐요.",
      "괜찮아요. 물 마실게요.",
      "영수증은 무료예요.",
      "잔돈 챙기세요."
    ],
    "percent": [
      "{}요? 오늘은 제가 쏠게요!",
      "{}면 간식 살 수 있겠네요.",
      "{} 고마워요!",
      "{} 적립 완료.",
      "{}라니, 통 크시네요!"
    ],
    "morning": [
      "커피보다 코드가 먼저네요.",
      "해가 벌써 떴네요.",
      "아침 드셨어요?",
      "오늘도 일찍 오셨네요.",
      "첫 주문이네요."
    ],
    "night": [
      "해가 먼저 뜨겠어요.",
      "자고 나서 해요.",
      "마지막 수정 맞죠?",
      "달도 퇴근했어요.",
      "불 끄고 갈게요."
    ],
    "cache": [
      "이 주문, 전에 본 것 같아요.",
      "단골 메뉴죠?",
      "다시 데워 드릴게요.",
      "할인 도장 또 찍었어요.",
      "늘 드시던 거죠?"
    ],
    "multi": [
      "오늘은 단체 주문이네요.",
      "각자 계산할까요?",
      "의자 더 가져올게요.",
      "누가 계산해요?",
      "전부 한 팀이세요?"
    ],
    "million": [
      "영수증 용지를 갈아야겠어요.",
      "종이가 모자라겠어요.",
      "가방 하나 더 드릴까요?",
      "프린터가 뜨거워요.",
      "숫자 세다 지쳤어요."
    ],
    "annual": [
      "한 해를 다 담았어요.",
      "올해도 수고했어요.",
      "열두 달치예요.",
      "내년에도 만나요.",
      "한 해가 참 길었네요."
    ],
    "empty": [
      "오늘은 구경만 하시나요?",
      "아직 주문이 없네요.",
      "천천히 고르세요.",
      "개점 준비 끝!",
      "빈 장바구니예요."
    ],
    "deep": [
      "단골 자리 비워 놨어요.",
      "오늘도 같은 자리죠?",
      "오래 기다렸어요.",
      "단골 도장 하나 더!",
      "이젠 주문을 외웠어요."
    ],
    "usual": [
      "영수증 챙겨 가세요!",
      "다음 손님이요!",
      "오늘도 고마워요.",
      "봉투 필요하세요?",
      "조심히 가세요."
    ]
  },
  "es": {
    "pat": [
      "¡Cuidado con el flequillo!",
      "¿Otra caricia?",
      "Ya estoy ronroneando.",
      "¡Eso cuenta como bono!",
      "Aquí también, por favor."
    ],
    "coffee": [
      "Me quedo con la espuma.",
      "¿Con leche?",
      "¿Me pides otro?",
      "Guardo la taza para mañana.",
      "Un café no compra otra noche."
    ],
    "holiday": [
      "Hoy hasta el bot se va de vacaciones.",
      "Me voy a la playa.",
      "Silencio las alertas.",
      "¡Vacaciones aprobadas!",
      "Nos vemos mañana."
    ],
    "tokens": [
      "¿Puedo merendar tokens?",
      "¡Soy rica en tokens!",
      "Ahorro la mitad.",
      "Unos pocos más.",
      "¿Qué me compro?"
    ],
    "none": [
      "La sonrisa es gratis.",
      "Hasta la próxima.",
      "Me conformo con agua.",
      "El recibo es gratis.",
      "No olvides el cambio."
    ],
    "percent": [
      "¿{}? ¡Hoy invito yo!",
      "¡Gracias por el {}!",
      "¿{} para mí?",
      "{} para la merienda.",
      "¡Qué generoso ese {}!"
    ],
    "morning": [
      "Código antes del café.",
      "Ya salió el sol.",
      "¿Desayunaste?",
      "Hoy madrugaste.",
      "Mi primer pedido del día."
    ],
    "night": [
      "Ya casi sale el sol.",
      "Mejor seguimos mañana.",
      "¿El último cambio de verdad?",
      "Ya se fue hasta la luna.",
      "Apago la luz al salir."
    ],
    "cache": [
      "Este pedido me suena.",
      "¿Tu pedido de siempre?",
      "Te lo recaliento.",
      "Otro sello de descuento.",
      "Lo tenía preparado."
    ],
    "multi": [
      "¿Una mesa para todos los bots?",
      "¿Cuentas separadas?",
      "Traigo más sillas.",
      "¿Quién paga?",
      "¿Vienen juntos?"
    ],
    "million": [
      "Voy a cambiar el rollo de papel.",
      "Me falta papel.",
      "¿Otra bolsa?",
      "La impresora está ardiendo.",
      "Ya perdí la cuenta."
    ],
    "annual": [
      "Todo un año en un recibo.",
      "Vaya año de trabajo.",
      "Doce meses de historias.",
      "Hasta el año que viene.",
      "Se me hizo largo el año."
    ],
    "empty": [
      "¿Solo estás mirando?",
      "Todavía no hay pedidos.",
      "Elige con calma.",
      "¡Ya abrimos!",
      "La cesta está vacía."
    ],
    "deep": [
      "Te guardé tu mesa de siempre.",
      "¿La mesa de siempre?",
      "Te esperaba.",
      "¡Otro sello de cliente fiel!",
      "Ya sé tu pedido de memoria."
    ],
    "usual": [
      "¡No olvides el recibo!",
      "¡Siguiente!",
      "Gracias por venir.",
      "¿Necesitas bolsa?",
      "Buen viaje de vuelta."
    ]
  },
  "pt-BR": {
    "pat": [
      "Cuidado com a franja!",
      "Mais um cafuné?",
      "Já estou ronronando.",
      "Ganhei um bônus!",
      "Desse lado também."
    ],
    "coffee": [
      "A espuma é minha.",
      "Com leite?",
      "Pode pedir outro?",
      "Guardo a caneca pra amanhã.",
      "Café não paga hora extra."
    ],
    "holiday": [
      "Hoje até o bot tira folga.",
      "Vou pra praia.",
      "Silenciei as notificações.",
      "Folga aprovada!",
      "Até amanhã."
    ],
    "tokens": [
      "Posso comer tokens no lanche?",
      "Fiquei rica em tokens!",
      "Vou guardar metade.",
      "Só mais um pouco.",
      "O que vou comprar?"
    ],
    "none": [
      "O sorriso é grátis.",
      "Até a próxima.",
      "Água tá bom.",
      "O recibo é grátis.",
      "Não esqueça o troco."
    ],
    "percent": [
      "{}? Hoje é por minha conta!",
      "Valeu pelos {}!",
      "{} pra mim?",
      "{} pro lanche.",
      "Que beleza, {}!"
    ],
    "morning": [
      "Código antes do café.",
      "O sol já saiu.",
      "Já tomou café?",
      "Acordou cedo hoje.",
      "Primeiro pedido do dia."
    ],
    "night": [
      "O sol já vai nascer.",
      "Amanhã a gente termina.",
      "É o último ajuste mesmo?",
      "Até a lua foi dormir.",
      "Apago a luz na saída."
    ],
    "cache": [
      "Já vi esse pedido antes.",
      "O de sempre?",
      "Vou esquentar de novo.",
      "Mais um carimbo de desconto.",
      "Já deixei pronto."
    ],
    "multi": [
      "Mesa para todos os bots?",
      "Quer dividir a conta?",
      "Vou buscar mais cadeiras.",
      "Quem paga?",
      "Vieram juntos?"
    ],
    "million": [
      "Vou trocar o rolo de papel.",
      "Vai faltar papel.",
      "Mais uma sacola?",
      "A impressora esquentou.",
      "Perdi a conta."
    ],
    "annual": [
      "Um ano inteiro num recibo.",
      "Que ano de trabalho!",
      "Doze meses de histórias.",
      "Até o ano que vem.",
      "Esse ano foi longo."
    ],
    "empty": [
      "Só dando uma olhada?",
      "Nenhum pedido ainda.",
      "Escolha com calma.",
      "Já abrimos!",
      "Carrinho vazio."
    ],
    "deep": [
      "Guardei sua mesa de sempre.",
      "A mesa de sempre?",
      "Estava te esperando.",
      "Mais um selo de fidelidade!",
      "Já decorei seu pedido."
    ],
    "usual": [
      "Não esqueça o recibo!",
      "Próximo!",
      "Valeu pela visita.",
      "Quer sacola?",
      "Boa volta pra casa."
    ]
  }
};
