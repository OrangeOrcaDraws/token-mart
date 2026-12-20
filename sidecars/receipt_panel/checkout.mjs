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
  const variants = lines[scene];
  const comment = variants[(Math.floor(seed/11) + Math.max(choice,0)) % variants.length]
    .split('|')[{ en:0, zh:1, ja:2 }[lang]].replace('{}', tip);
  const a = data.annual;
  const title = a && data.totalTokens ? l.titles[a.nightTokens >= data.totalTokens/2 ? 0
    : data.cacheHit >= .8 ? 1 : data.totalTokens >= 1e6 ? 2 : a.activeDays >= 7 ? 3 : 4] : '';
  return { comment, title, tip: choice > 0 ? l.choices[choice] : '' };
}
