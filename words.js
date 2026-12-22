// 聖誕節英文單字題庫：[英文, 中文, 圖示]
'use strict';
// 拐杖糖、薑餅人沒有現成的表情符號，用小圖代替
const ICON_CANE='<svg viewBox="0 0 40 40" width="40" height="40"><path d="M15 36V14a8 8 0 0 1 16 0v3" fill="none" stroke="#050818" stroke-width="10" stroke-linecap="round"/><path d="M15 36V14a8 8 0 0 1 16 0v3" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M15 36V14a8 8 0 0 1 16 0v3" fill="none" stroke="#e0203c" stroke-width="7" stroke-dasharray="5 5"/></svg>';
const ICON_GINGER='<svg viewBox="0 0 40 40" width="42" height="42"><g stroke="#5a2a08" stroke-width="10" stroke-linecap="round"><path d="M9 20H31M20 20L13 34M20 20L27 34"/></g><circle cx="20" cy="10" r="8.6" fill="#5a2a08"/><g stroke="#c9782f" stroke-width="7" stroke-linecap="round"><path d="M9 20H31M20 20L13 34M20 20L27 34"/></g><circle cx="20" cy="10" r="7" fill="#c9782f"/><circle cx="17.4" cy="9" r="1.2" fill="#fff"/><circle cx="22.6" cy="9" r="1.2" fill="#fff"/><path d="M17 12q3 2.6 6 0" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><circle cx="20" cy="19.5" r="1.4" fill="#e0203c"/><circle cx="20" cy="24" r="1.4" fill="#2fbf62"/></svg>';
const WORDS={
  easy:[ // 低年級（2026-12-22 使用者指定的 12 個字）
    ['Santa','聖誕老人','🎅'],['snowman','雪人','⛄'],['gift','禮物','🎁'],['star','星星','⭐'],
    ['candy cane','拐杖糖',ICON_CANE],['card','卡片','💌'],['candle','蠟燭','🕯️'],['gloves','手套','🧤'],
    ['bell','鈴鐺','🔔'],['stocking','聖誕襪','🧦'],['reindeer','馴鹿','🦌'],['gingerbread man','薑餅人',ICON_GINGER],
  ],
  mid:[ // 中年級
    ['Santa','聖誕老人','🎅'],['snowman','雪人','⛄'],['reindeer','馴鹿','🦌'],['candle','蠟燭','🕯️'],['stocking','聖誕襪','🧦'],
    ['present','禮物','🎁'],['sleigh','雪橇','🛷'],['angel','天使','👼'],['gloves','手套','🧤'],['scarf','圍巾','🧣'],
    ['winter','冬天','☃️'],['ribbon','緞帶','🎀'],['holiday','假期','🗓️'],['elf','小精靈','🧝'],['chimney','煙囪','🏠'],
    ['party','派對','🎉'],['music','音樂','🎵'],['jacket','外套','🧥'],['sweater','毛衣','🧶'],['snowball','雪球','⚪'],
  ],
  hard:[ // 高年級
    ['decorate','裝飾（動詞）',''],['celebrate','慶祝',''],['ornament','裝飾品',''],['gingerbread','薑餅',''],['mistletoe','槲寄生',''],
    ['Christmas Eve','平安夜',''],['snowflake','雪花',''],['fireplace','壁爐',''],['carol','聖誕頌歌',''],['tradition','傳統',''],
    ['wrapping paper','包裝紙',''],['chocolate','巧克力',''],['family','家人',''],['festival','節日',''],['wish','願望',''],
    ['surprise','驚喜',''],['peace','和平',''],['candy cane','拐杖糖',''],['delicious','美味的',''],['wonderful','美好的',''],
  ],
};
