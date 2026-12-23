// Reading the menu never scans usage logs.
export const menu = {
  zh: `想开一张什么样的用量单？只说想改的就行。
① 样式　便利店小票（默认） / 手账 / 深夜加班单
② 时间　今天（默认） / 近 7 天 / 近 30 天 / 最近一次会话 / 今年至今 / 指定往年
③ 犒劳收银员　不显示（默认） / 摸摸头 / 咖啡 / 放假 / 更多 Token / 15%、20%、25% / 不给小费
④ 吐槽　按用量写一句（默认） / 本地预设台词 / 关闭
⑤ 明细　精简版（默认，估价前三＋其他） / 完整版（估价从高到低）
收银员默认按主力模型自动出场，也可指定 GPT / Claude / Gemini / DeepSeek / Grok / Qwen。
小费只玩梗，不收钱。可以加署名，默认匿名。
回「默认」直接出图，或者说「手账，近 7 天，摸摸头」。`,
  en: `What should your receipt look like? Just mention what you want to change.
① Style · Konbini receipt (default) / Journal / Midnight ticket
② Period · Today (default) / Last 7 days / Last 30 days / Latest session / Year to date / A past year
③ Treat · Hidden (default) / Head pat / Coffee / Day off / More tokens / 15%, 20%, 25% / No tip
④ Roast · One line based on usage (default) / Offline line / Off
⑤ Detail · Compact (default, top 3 by estimated cost + others) / Full (highest estimate first)
Cashier auto-matches your top model, or pick GPT / Claude / Gemini / DeepSeek / Grok / Qwen.
Tips are playful and free. Add a handle or stay anonymous.
Reply “default” or try “Journal, last 7 days, head pat”.`,
  ja: `どんな利用明細にする？変更したいところだけ教えてね。
① デザイン　コンビニレシート（標準） / 手帳 / 深夜残業票
② 期間　今日（標準） / 直近7日 / 直近30日 / 最新の会話 / 今年これまで / 過去の年を指定
③ ごほうび　非表示（標準） / なでなで / コーヒー / 休暇 / 追加トークン / 15%、20%、25% / チップなし
④ ツッコミ　利用量に合わせて一言（標準） / オフラインのセリフ / なし
⑤ 明細　簡易版（標準、概算額上位3件＋その他） / 詳細版（概算額の高い順）
店員は主力モデルに自動対応、GPT / Claude / Gemini / DeepSeek / Grok / Qwen の指定もOK。
チップは遊びで無料。署名は任意、標準は匿名です。
「おまかせ」か「手帳、直近7日、なでなで」のように答えてね。`,
};

// Seven locales
Object.assign(menu, {
  "zh-Hant": "想開一張什麼樣的用量單？只說想改的就行。\n① 樣式　便利店收據（預設） / 手帳 / 深夜加班單\n② 時間　今天（預設） / 近 7 天 / 近 30 天 / 最近一次會話 / 今年至今 / 指定往年\n③ 犒勞店員　不顯示（預設） / 摸摸頭 / 咖啡 / 放假 / 更多 Token / 15%、20%、25% / 不給小費\n④ 吐槽　按用量寫一句（預設） / 本地預設臺詞 / 關閉\n⑤ 明細　精簡版（預設，估價前三＋其他） / 完整版（估價從高到低）\n店員預設按主力模型自動出場，也可指定 GPT / Claude / Gemini / DeepSeek / Grok / Qwen。\n小費只玩梗，不收錢。可以加署名，預設匿名。\n回「預設」直接出圖，或者說「手帳，近 7 天，摸摸頭」。",
  "ko": "원하는 항목만 바꿔 주세요. 첫 번째가 기본값이에요.\n① 스타일　편의점 영수증 / 다이어리 / 야근표\n② 기간　오늘 / 7일 / 30일 / 최근 대화 / 올해 누계 / 지난 연도\n③ 가상 팁　숨기기 / 쓰담쓰담 / 커피 / 휴가 / 토큰 / 15%, 20%, 25% / 팁 없음\n④ 한마디　사용량 맞춤 / 기본 대사 / 끄기\n⑤ 내역　요약(추정액 상위 3개와 기타) / 전체(추정액순)\n캐셔는 주력 모델에 자동 매칭되며 GPT / Claude / Gemini / DeepSeek / Grok / Qwen 지정도 가능해요.\n팁은 무료예요. 이름은 선택 사항이에요. “기본값” 또는 “다이어리, 7일, 커피”라고 답하세요.",
  "es": "Elige solo lo que quieras cambiar. La primera opción es la predeterminada.\n① Estilo · Recibo de tienda / Diario / Turno nocturno\n② Período · Hoy / 7 días / 30 días / Última sesión / Este año / Año anterior a elegir\n③ Propina virtual · Ocultar / Caricia / Café / Día libre / Tokens / 15%, 20%, 25% / Sin propina\n④ Broma · Según tu uso / Frase local / Desactivar\n⑤ Detalle · Resumen (los 3 más caros y el resto) / Completo por costo estimado\nEl cajero se ajusta a tu modelo principal o puedes elegir GPT / Claude / Gemini / DeepSeek / Grok / Qwen.\nLa propina es gratis. Firma opcional. Responde “por defecto” o “diario, 7 días, café”.",
  "pt-BR": "Escolha só o que quiser mudar. A primeira opção é o padrão.\n① Estilo · Recibo de loja / Diário / Plantão noturno\n② Período · Hoje / 7 dias / 30 dias / Última sessão / Neste ano / Ano anterior à escolha\n③ Gorjeta virtual · Ocultar / Cafuné / Café / Folga / Tokens / 15%, 20%, 25% / Sem gorjeta\n④ Zoação · Conforme o uso / Frase local / Desativar\n⑤ Detalhes · Resumo (3 maiores custos e demais) / Completo por custo estimado\nO caixa acompanha seu modelo principal, ou escolha GPT / Claude / Gemini / DeepSeek / Grok / Qwen.\nA gorjeta é grátis. Assinatura opcional. Responda “padrão” ou “diário, 7 dias, café”."
});
