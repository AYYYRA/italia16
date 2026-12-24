/* ============================================================
   意大利 16 天 · 行程数据
   坐标由 Nominatim 核验后写入 coords.json，此处只存 key
   ============================================================ */

window.TRIP = (function () {

  /* ---------------- 城市 ----------------
     parent 用于把一日游城市挂到主城配色 */
  const cities = [
    {
      id: 'rome', name: '罗马', it: 'Roma', color: '#A8392B',
      center: [41.8990, 12.4650], zoom: 13.2, nights: 5,
      hotel: { name: 'c-hotels Club House Roma', key: 'hotel_rome', note: 'Aurelio 区 Via Alciato；门口就是地铁 A 线 Cornelia，到 Termini 22 分钟、梵蒂冈 12 分钟、斗兽场约 32 分钟' },
      station: { name: 'Roma Termini', key: 'termini', note: '高铁 / 机场快线 / 地铁 A·B 线换乘' },
      blurb: '五晚，按片区排：梵蒂冈（离酒店 3 站）、古罗马遗址、北边博尔盖塞一路下坡到纳沃纳，各占一天，最后半天留给早市和特拉斯提弗列。'
    },
    {
      id: 'florence', name: '佛罗伦萨', it: 'Firenze', color: '#9A6B24',
      center: [43.7785, 11.2495], zoom: 14.0, nights: 4,
      hotel: { name: 'PopArtment', key: 'hotel_florence', note: 'Via Catalani，带厨房的 Studio；步行 1.1 km 到 SMN，去 Duomo 约 20 分钟' },
      station: { name: 'Firenze S.M.N.', key: 'smn', note: '高铁 / 区域火车枢纽，去比萨、锡耶纳都从这里出发' },
      blurb: '四晚，老城三天全程步行 + 周一（博物馆闭馆）去比萨半日；锡耶纳往返 3 小时车程，默认不去。'
    },
    {
      id: 'venice', name: '威尼斯', it: 'Venezia', color: '#17656F',
      center: [45.4385, 12.3235], zoom: 13.9, nights: 2,
      hotel: { name: 'Hampton by Hilton Isola Nuova', key: 'hotel_venice', note: '在 Tronchetto 岛（不在主岛！）；People Mover 4 分钟到 Piazzale Roma，再步行 600 m 到 S. Lucia 车站' },
      station: { name: 'Venezia S. Lucia', key: 'sl', note: '一出站就是大运河，水上巴士 1 线、2 线在这里换乘' },
      blurb: '两晚，到达当天沿大运河进主岛，第二天外岛；离开那天不再进主岛折返，直接去车站。住处在 Tronchetto 岛，进出走 People Mover。'
    },
    {
      id: 'milan', name: '米兰', it: 'Milano', color: '#2B4E82',
      center: [45.4680, 9.1560], zoom: 12.9, nights: 4,
      hotel: { name: 'Amedia Milan', key: 'hotel_milan', note: 'Bisceglie 区，就在 M1 线终点站旁；到 Duomo 18 分钟、到 Cadorna 12 分钟（机场快线起点）' },
      station: { name: 'Milano Centrale', key: 'centrale', note: '高铁枢纽，去科莫、威尼斯都在这里；机场快线另在 Cadorna' },
      blurb: '四晚，市区艺术 + 科莫湖一日 + 最后一天购物退税缓冲。'
    },
    { id: 'pisa', name: '比萨', it: 'Pisa', color: '#9A6B24', parent: 'florence', center: [43.7230, 10.3966], zoom: 14.4, nights: 0, excursion: true },
    { id: 'siena', name: '锡耶纳', it: 'Siena', color: '#9A6B24', parent: 'florence', center: [43.3187, 11.3308], zoom: 14.2, nights: 0, excursion: true },
    { id: 'lucca', name: '卢卡', it: 'Lucca', color: '#9A6B24', parent: 'florence', center: [43.8430, 10.5070], zoom: 14.2, nights: 0, excursion: true },
    { id: 'como', name: '科莫湖', it: 'Lago di Como', color: '#2B4E82', parent: 'milan', center: [45.8100, 9.0800], zoom: 13.6, nights: 0, excursion: true }
  ];

  /* ---------------- 交通枢纽 ---------------- */
  const hubs = [
    { id: 'h_fco', key: 'fco', city: 'rome', name: '菲乌米奇诺机场', it: 'FCO · T1/T3', kind: 'airport', note: '入境后跟随 "Treni" 指示牌到火车站，Leonardo Express 直达 Termini。' },
    { id: 'h_termini', key: 'termini', city: 'rome', name: '罗马 Termini 中央车站', it: 'Roma Termini', kind: 'station', note: '24 个站台。地铁 A 线、B 线在站内换乘，高铁在 1–8 号站台侧。' },
    { id: 'h_smn', key: 'smn', city: 'florence', name: '新圣母火车站', it: 'Firenze S.M.N.', kind: 'station', note: '出站正对圣母百花的方向，步行 8 分钟。去比萨在 5–9 号站台。' },
    { id: 'h_pisa', key: 'pisa_centrale', city: 'pisa', name: '比萨中央车站', it: 'Pisa Centrale', kind: 'station', note: '到奇迹广场步行 20 分钟，或站前 LAM Rossa 公交 10 分钟。' },
    { id: 'h_siena', key: 'siena_train', city: 'siena', name: '锡耶纳车站', it: 'Siena FS', kind: 'station', note: '在城外山下，需转公交或扶梯上老城（约 15 分钟）。' },
    { id: 'h_sl', key: 'sl', city: 'venice', name: '圣露西亚车站', it: 'Venezia S. Lucia', kind: 'station', note: '出站即大运河。水上巴士 1 线慢船、2 线快船都在站前码头。' },
    { id: 'h_centrale', key: 'centrale', city: 'milan', name: '米兰中央车站', it: 'Milano Centrale', kind: 'station', note: '去科莫 S. Giovanni 在 12–16 号站台，约 40 分钟。' },
    { id: 'h_cadorna', key: 'cadorna', city: 'milan', name: '卡多尔纳车站', it: 'Milano Cadorna', kind: 'station', note: 'Malpensa Express 从这里发车直达机场 T1，比中央车站更方便。' },
    { id: 'h_mxp', key: 'mxp', city: 'milan', name: '马尔彭萨机场', it: 'MXP · T1', kind: 'airport', note: 'Malpensa Express 43 分钟到 Cadorna；大巴约 50 分钟到中央车站。' },
    { id: 'h_como', key: 'como_sg', city: 'como', name: '科莫 S. Giovanni 站', it: 'Como S. Giovanni', kind: 'station', note: '国铁站（从米兰中央车站来）。到湖边步行 12 分钟；也可在站前转 1 路公交。' },
    { id: 'h_como_lago', key: 'como_lago', city: 'como', name: '科莫湖滨站', it: 'Como Nord Lago', kind: 'station', note: 'Trenord 从米兰 Cadorna 直达，出站就是湖边，大教堂 300 米、Brunate 缆车下站步行 5 分钟。' }
  ];

  /* ---------------- 景点 ---------------- */
  const places = [
    /* ===== 2026-11-21 按签证版行程单补充 ===== */
    {
      id: 'castel_sant_angelo', key: 'castel_sant_angelo', city: 'rome', base: 'rome',
      coord: [41.9031178, 12.4663427],
      name: '圣天使城堡', it: "Castel Sant'Angelo", cat: '古迹', dur: '1.5 小时',
      desc: '哈德良皇帝的陵墓，后来成了教皇的堡垒和逃生通道。顶部平台是罗马最好的观景台之一，能一直看到圣彼得大教堂的穹顶。',
      hours: '09:00–19:30（周一闭馆）', price: '€18',
      booking: { level: 'recommended', label: '建议预约', url: 'https://castelsantangelo.cultura.gov.it' },
      access: '圣彼得广场沿 Via della Conciliazione 步行 10 分钟', tip: '从梵蒂冈出来顺路，傍晚顶层看日落。'
    },
    {
      id: 'circus_maximus', key: 'circus_maximus', city: 'rome', base: 'rome',
      coord: [41.8861584, 12.4853087],
      name: '马西莫斯竞技场', it: 'Circo Massimo', cat: '古迹', dur: '30 分钟',
      desc: '古罗马最大的战车竞技场，能容 15 万人。现在是一片长条绿地，站到两端才能感受到尺度。',
      hours: '全天开放', price: '免费（外观）',
      booking: { level: 'none' },
      access: '地铁 B 线 Circo Massimo 站出站即到；真理之口步行 12 分钟',
      tip: '和真理之口连着走，都在 Aventino 山脚下。'
    },
    {
      id: 'piazza_popolo', key: 'piazza_popolo', city: 'rome', base: 'rome',
      coord: [41.9107479, 12.4763646],
      name: '人民广场', it: 'Piazza del Popolo', cat: '广场', dur: '30 分钟',
      desc: '罗马北大门，椭圆形巴洛克广场。中央方尖碑、双子教堂，还有通往 Pincio 山丘的台阶。',
      hours: '全天开放', price: '免费',
      booking: { level: 'none' },
      access: '地铁 A 线 Flaminio 站出站即到；博尔盖塞公园步行 10 分钟下山',
      tip: '从博尔盖塞公园的 Pincio 平台下来正好到这儿，一路下坡。'
    },
    {
      id: 'jewish_ghetto', key: 'jewish_ghetto', city: 'rome', base: 'rome',
      coord: [41.8938060, 12.4778110],
      name: '犹太区', it: 'Ghetto Ebraico', cat: '街区', dur: '1 小时',
      desc: '罗马犹太社区自 1555 年起的聚居地，欧洲最古老的连续犹太聚居区。窄巷、犹太食堂（炸洋蓟 carciofi alla giudia 是招牌）、1904 年的大会堂。',
      hours: '街区全天；会堂参观需预约', price: '免费（会堂 €11）',
      booking: { level: 'none' },
      access: "鲜花广场步行 5 分钟，过 Via del Portico d'Ottavia",
      tip: '在这儿吃午饭最划算，犹太炸洋蓟和 pizza bianca。'
    },
    {
      id: 'borghese_park', key: 'borghese_park', city: 'rome', base: 'rome',
      coord: [41.9144111, 12.4848439],
      name: '博尔盖塞公园', it: 'Villa Borghese', cat: '自然', dur: '1 小时',
      desc: '罗马市中心最大的公园，原是红衣主教的别墅园林。有湖、有船、有 Pincio 平台的罗马全景。',
      hours: '全天（日落后关门）', price: '免费',
      booking: { level: 'none' },
      access: '美术馆出来直接进公园；地铁 A 线 Spagna 站也可进',
      tip: 'Pincio 平台看圣彼得穹顶是最经典的罗马视角之一。'
    },
    {
      id: 'san_miniato', key: 'san_miniato', city: 'florence', base: 'florence',
      coord: [43.7597, 11.2653],
      name: '圣米尼亚托教堂', it: 'San Miniato al Monte', cat: '教堂', dur: '45 分钟',
      desc: '佛罗伦萨最高的教堂，罗曼式立面是绿色大理石的几何拼贴。比米开朗基罗广场再高一点，人少得多，能俯瞰整座城。',
      hours: '09:30–13:00, 15:00–19:00', price: '免费',
      booking: { level: 'none' },
      access: '米开朗基罗广场再往上走 10 分钟，或公交 12/13 路',
      tip: '和米开朗基罗广场连着走，傍晚修士会唱格里高利圣咏。'
    },
    {
      id: 'oltrarno', key: 'oltrarno', city: 'florence', base: 'florence',
      coord: [43.7661030, 11.2504739],
      name: '阿尔诺河对岸区', it: 'Oltrarno', cat: '街区', dur: '1.5 小时',
      desc: '阿诺河南岸的手工艺区，皮具、金工、装帧、修复作坊都在这儿。Santo Spirito 广场晚上是本地人喝酒的地方。',
      hours: '全天；店铺约 10:00–19:00', price: '免费',
      booking: { level: 'none' },
      access: '老桥过河即到；皮蒂宫步行 5 分钟',
      tip: '想买手工皮具来这儿，比老桥上的便宜，还是本地作坊。'
    },
    {
      id: 'teatro_scala', key: 'teatro_scala', city: 'milan', base: 'milan',
      coord: [45.4676041, 9.1891136],
      name: '斯卡拉歌剧院', it: 'Teatro alla Scala', cat: '博物馆', dur: '45 分钟',
      desc: '世界最著名的歌剧院之一，1778 年开幕。可以参观剧院博物馆、包厢和排练厅，运气好能碰上彩排。',
      hours: '09:00–17:30（演出日缩短）', price: '博物馆 €12',
      booking: { level: 'recommended', label: '建议查开放', url: 'https://www.teatroallascala.org' },
      access: '埃马努埃莱二世拱廊北出口正对，步行 3 分钟',
      tip: '和布雷拉、拱廊都在一平方公里内，顺路。'
    },
    {
      id: 'santa_maria_grazie', key: 'santa_maria_grazie', city: 'milan', base: 'milan',
      coord: [45.4667149, 9.1696197],
      name: '圣玛利亚感恩教堂', it: 'Santa Maria delle Grazie', cat: '教堂', dur: '40 分钟',
      desc: '布拉曼特设计的文艺复兴教堂，多明我会修道院食堂的墙上就是《最后的晚餐》。教堂免费，壁画要单独预约。',
      hours: '教堂 07:00–12:30, 15:00–19:00；壁画按场次', price: '教堂免费；壁画 €15',
      booking: { level: 'required', label: '壁画必须预约', url: 'https://lastsupper.shop' },
      access: '地铁 M1/M2 Cadorna 站步行 8 分钟',
      tip: '看壁画提前 30 分钟到售票处验证件，迟到作废。'
    },
    {
      id: 'brera_district', key: 'brera_district', city: 'milan', base: 'milan',
      coord: [45.4735472, 9.1884812],
      name: '布雷拉区', it: 'Brera', cat: '街区', dur: '1 小时',
      desc: '米兰的艺术家区，石板小巷、画廊、古董店、露天咖啡座。晚上酒吧和小馆子很热闹。',
      hours: '全天；店铺约 10:00–19:30', price: '免费',
      booking: { level: 'none' },
      access: '地铁 M2 Lanza 站；斯卡拉歌剧院步行 8 分钟',
      tip: 'Via Fiori Chiari 和 Via Brera 两条街最集中。'
    },
    {
      id: 'corso_buenos_aires', key: 'corso_buenos_aires', city: 'milan', base: 'milan',
      coord: [45.4762688, 9.2068615],
      name: '布宜诺斯艾利斯大道', it: 'Corso Buenos Aires', cat: '街区', dur: '1.5–2 小时',
      desc: '欧洲最长的购物街之一，1.2 公里全是连锁品牌和百货，价格比蒙特拿破仑大街亲民得多。',
      hours: '店铺约 10:00–20:00（周日部分关）', price: '免费',
      booking: { level: 'none' },
      access: '地铁 M1 Lima / Porta Venezia 站；酒店 M1 直达约 25 分钟',
      tip: '买伴手礼和日常品牌来这儿，奢侈品牌去蒙特拿破仑。'
    },
    /* ===== 罗马 ===== */
    {
      id: 'spagna', key: 'spagna', city: 'rome', base: 'rome',
      name: '西班牙广场 · 西班牙阶梯', it: 'Piazza di Spagna / Scalinata', cat: '广场', dur: '45 分钟',
      desc: '十八世纪的巴洛克舞台：135 级台阶从广场一路铺到山上天主圣三教堂，台阶下是贝尔尼尼父亲的「破船喷泉」。这里是全罗马最上镜的黄昏机位，也是奢侈品街 Via dei Condotti 的起点。',
      hours: '全天开放（台阶本身禁止坐卧，会有警员吹哨）', price: '免费',
      booking: { level: 'none' },
      access: '地铁 A 线 Spagna 站出站即到', tip: '清晨 7–8 点几乎没人；白天台阶禁止坐下吃东西，会被罚款。'
    },
    {
      id: 'trevi', key: 'trevi', city: 'rome', base: 'rome',
      name: '特雷维喷泉（许愿池）', it: 'Fontana di Trevi', cat: '广场', dur: '30 分钟',
      desc: '罗马最大的巴洛克喷泉，26 米高，整面墙就是一座舞台，海神驾着贝壳战车从岩石间涌出。池水来自两千年前的古罗马引水道 Acqua Vergine，至今仍在流动。',
      hours: '全天开放', price: '免费',
      booking: { level: 'none' },
      access: '地铁 A 线 Barberini 站步行 6 分钟', tip: '背对喷泉、右手从左肩越过投一枚硬币，据说会再回罗马。夜间打灯后比白天更美。'
    },
    {
      id: 'colosseo', tier: 'must', key: 'colosseo', city: 'rome', base: 'rome',
      name: '古罗马斗兽场', it: 'Colosseo', cat: '古迹', dur: '1.5–2 小时',
      desc: '公元 80 年落成的弗拉维圆形剧场，可容纳五万观众，是古罗马工程与暴力的双重纪念碑。地下层（Hypogeum）是角斗士与猛兽候场的迷宫，需要单独票种才能下去。',
      hours: '08:30 起开放，冬季约 16:30 闭馆，夏季至 19:15（闭馆前 1 小时停止入场）；1/1、12/25 闭馆', price: '24 小时联票 €18（含古罗马广场 + 帕拉蒂尼山）；Full Experience 含地下层约 €24；欧盟 18–25 岁 €2',
      booking: { level: 'required', label: '必须预约 15 分钟时段', url: 'https://ticketing.colosseo.it/', note: '实名时段票；联票 24 小时内有效，没逛完可以次日再进广场。旺季当日票基本没有，别在门口买「免排队 + 导游」的加价转售。' },
      access: '地铁 B 线 Colosseo 站出站即到；从 Termini 步行约 25 分钟', tip: '选最早一批（8:30）人最少；地下层票种要更早抢。'
    },
    {
      id: 'foro', tier: 'must', key: 'foro', city: 'rome', base: 'rome',
      name: '古罗马广场', it: 'Foro Romano', cat: '古迹', dur: '1.5 小时',
      desc: '共和与帝国时期的政治心脏。凯撒在此火化，元老院在此开会，马克·安东尼在此发表那篇著名的演说。如今是一条从塞维鲁凯旋门走到提图斯凯旋门的石板大道，两侧残柱与神庙基座连成一片。',
      hours: '与斗兽场同一联票，08:30 起开放', price: '含在斗兽场联票内',
      booking: { level: 'required', label: '随联票预约', url: 'https://ticketing.colosseo.it/', note: '与斗兽场同一入口安检，从 Via dei Fori Imperiali 一侧进入。' },
      access: '与斗兽场相邻，从斗兽场出口步行 5 分钟', tip: '下午光线更好，遗址面向西侧；建议先斗兽场后遗址，顺序反过来排队更长。'
    },
    {
      id: 'palatino', key: 'palatino', city: 'rome', base: 'rome',
      name: '帕拉蒂尼山', it: 'Palatino', cat: '古迹', dur: '1 小时',
      desc: '罗马七座山丘中最核心的一座，传说罗慕路斯在此建城。帝国时期整座山是皇宫区，图密善的宫殿遗迹至今仍能看到层层叠起的拱券与花园平台。从山顶俯视古罗马广场的视角是全遗址最好的。',
      hours: '同联票，随遗址区开放', price: '含在斗兽场联票内',
      booking: { level: 'required', label: '随联票预约', url: 'https://ticketing.colosseo.it/', note: '无独立入口，需从古罗马广场或斗兽场进入。' },
      access: '从古罗马广场内部步行上山（有坡道与台阶）', tip: '这里比广场安静得多，适合中途休息；山上风大，冬天要加一件外套。'
    },
    {
      id: 'altare_patria', key: 'altare_patria', city: 'rome', base: 'rome',
      name: '威尼斯广场 · 祖国祭坛', it: 'Piazza Venezia / Altare della Patria', cat: '广场', dur: '40 分钟',
      desc: '为纪念意大利统一而建的巨型白色大理石纪念堂，罗马人戏称它「打字机」。拾级而上可俯瞰帝国大道一路通向斗兽场。它的位置正好卡在古罗马区与老城之间，是天然的路线中转站。',
      hours: '广场全天；登屋顶观景电梯 09:30–18:30', price: '广场免费，观景电梯约 €12',
      booking: { level: 'none', note: '现场购票，通常不排队。' },
      access: '地铁 B 线 Colosseo 步行 12 分钟；从万神殿步行 10 分钟', tip: '屋顶电梯人少、视野比斗兽场还开阔，是常被忽略的机位。'
    },
    {
      id: 'pantheon', tier: 'must', key: 'pantheon', city: 'rome', base: 'rome',
      name: '万神殿', it: 'Pantheon', cat: '教堂', dur: '45 分钟',
      desc: '哈德良在公元 118–125 年重建的异教神庙，穹顶直径 43.3 米，与室内高度完全相等——一个完美的球体刚好塞进这间屋子。顶部 9 米宽的圆孔是唯一的采光口，雨天雨丝会直接落在大理石地面上。',
      hours: '09:00–19:00（周日 09:00–18:00），弥撒时段不对游客开放', price: '€7',
      booking: { level: 'recommended', label: '线上按时段买，现场也能买', url: 'https://portale.museiitaliani.it', note: '2026 年起 €7/人，按 1 小时时段；现场排队约 10–30 分钟，线上票直接进。' },
      access: '地铁 A 线 Barberini 步行 10 分钟；纳沃纳广场步行 5 分钟', tip: '拉斐尔葬在这里。雨天进去看雨丝穿过圆孔落下，是罗马最独特的体验之一。'
    },
    {
      id: 'navona', key: 'navona', city: 'rome', base: 'rome',
      name: '纳沃纳广场', it: 'Piazza Navona', cat: '广场', dur: '45 分钟',
      desc: '建在一世纪图密善竞技场的看台上，所以广场的平面至今是那条跑道的形状。中央是贝尔尼尼的四河喷泉，四座巨人分别代表多瑙河、尼罗河、恒河与拉普拉塔河，身上缠绕的细节值得绕一圈慢慢看。',
      hours: '全天开放', price: '免费',
      booking: { level: 'none' },
      access: '万神殿步行 5 分钟；地铁 A 线 Spagna 步行 15 分钟', tip: '冬季圣诞前后有集市；广场上的露天座位价格偏高，站在喷泉边看就行。'
    },
    {
      id: 'campo_fiori', key: 'campo_fiori', city: 'rome', base: 'rome',
      name: '鲜花广场', it: 'Campo de\' Fiori', cat: '街区', dur: '30 分钟',
      desc: '白天是果蔬与香料市集，晚上变成酒吧区。广场中央立着哲学家布鲁诺的雕像——1600 年他就在这里被烧死。这是罗马最有生活气的一块空地，摊贩、餐馆和清晨的菜摊全挤在一起。',
      hours: '市集周一至周六 07:00–14:00 左右', price: '免费',
      booking: { level: 'none' },
      access: '纳沃纳广场步行 3 分钟', tip: '上午来买水果和松露酱；附近 Roscioli 是本地人排队买火腿和芝士的老店。'
    },
    {
      id: 'bocca_verita', tier: 'optional', key: 'bocca_verita', city: 'rome', base: 'rome',
      coord: [41.88802, 12.48153],
      name: '真理之口', it: 'Bocca della Verità', cat: '古迹', dur: '40 分钟',
      desc: '科斯梅丁圣母堂门廊上的一块圆形大理石浮雕，雕的可能是海神。中世纪传说：把手伸进嘴里，说谎的人会被咬断。1953 年《罗马假日》里格里高利·派克在这里吓奥黛丽·赫本，从此成为朝圣地。',
      hours: '教堂 09:30–17:50（冬季至 16:50），排队在门外', price: '免费（教堂建议投 €0.50）',
      booking: { level: 'none', note: '不预约，现场排队 20–40 分钟。' },
      access: '地铁 B 线 Circo Massimo 步行 8 分钟；威尼斯广场步行 15 分钟', tip: '排队半小时、拍照一分钟，是典型的"来都来了"景点。旁边就是屠牛广场和台伯河，可以顺路走到鲜花广场。'
    },
    {
      id: 'vatican_museums', tier: 'must', key: 'vatican_museums', city: 'rome', base: 'rome',
      name: '梵蒂冈博物馆', it: 'Musei Vaticani', cat: '博物馆', dur: '3.5–4 小时',
      desc: '54 个展厅、七公里展线，从古希腊雕塑（拉奥孔群像）一路走到拉斐尔房间，终点是西斯廷礼拜堂——米开朗基罗在穹顶上画的《创世纪》和祭坛墙上的《最后的审判》。',
      hours: '周一至周六 08:00–20:00（最后入场 18:00）；周日闭馆，每月最后一个周日 09:00–14:00 免费开放（12:30 停止入场）', price: '€20 + €5 预订费（官网合计 €25）；优惠票 €10 + €5',
      booking: { level: 'required', label: '必须预约时段', url: 'https://tickets.museivaticani.va/home', note: '唯一官方购票站是 tickets.museivaticani.va，注意别进同形域名。票不可退改；免费周日人最多且 14:00 清场。' },
      access: '地铁 A 线 Cipro 站步行 8 分钟（Ottaviano 站 10 分钟）；入口在 Viale Vaticano 城墙边', tip: '周三上午接见期间博物馆照常开，正好用来错峰——这也是我们把它排在上午的原因。进馆后先直奔西斯廷（早上人少），再倒着往回看；肩膝必须遮盖。'
    },
    {
      id: 'sanpietro', tier: 'must', key: 'sanpietro', city: 'rome', base: 'rome',
      name: '圣彼得大教堂', it: 'Basilica di San Pietro', cat: '教堂', dur: '1.5 小时',
      desc: '基督教的中心教堂，布拉曼特、米开朗基罗、贝尔尼尼接力建了一百二十年。米开朗基罗设计的穹顶内径 42 米，贝尔尼尼的青铜华盖悬在使徒彼得墓穴正上方。进门右手是《哀悼基督》，唯一一件米开朗基罗署名的作品。',
      hours: '07:00–18:30（冬季至 18:00）；登穹顶 08:00–17:00', price: '教堂免费；登顶电梯 €10，步行 551 级 €8',
      booking: { level: 'recommended', label: '免费票可预约', url: 'https://www.basilicasanpietro.va/', note: '不预约也能进，但安检队伍可能 45–60 分钟。' },
      access: '圣彼得广场东侧入口；地铁 A 线 Ottaviano 步行 12 分钟', tip: '⚠️ 周三上午教皇接见，广场和大教堂上午封闭、约 13:00 后才开——所以这一天必须「上午博物馆、下午大教堂」。上午逆光、下午顺光。登顶要在爬完 320 级旋转楼梯后再爬 231 级窄梯，恐高者慎入。'
    },
    {
      id: 'borghese', tier: 'must', key: 'borghese', city: 'rome', base: 'rome',
      name: '博尔盖塞美术馆', it: 'Galleria Borghese', cat: '博物馆', dur: '2 小时',
      desc: '一座私人收藏的密度奇迹：贝尔尼尼的《阿波罗与达芙妮》把少女变成月桂树的瞬间刻在石头上，卡拉瓦乔的《大卫与歌利亚》就在隔壁。馆内只放 360 人，任何时刻都有足够的空间站在作品前面。',
      hours: '周二至周日 09:00–19:00（末场约 17:00），周一、1/1、12/25 闭馆；两小时一场，场次固定', price: '€16 + €2 预订费 = €18',
      booking: { level: 'required', label: '必须预约场次', url: 'https://galleriaborghese.cultura.gov.it/', note: '2026-12-22 核对：官网就是 galleriaborghese.cultura.gov.it（不在 museiitaliani）。整点场次，每场 180 人；必须预约，免费票也要订；电话 +39 06 32810。' },
      access: '地铁 A 线 Spagna 步行 15 分钟，穿过博尔盖塞公园；公交 910 路', tip: '一定要订 09:00 第一场，出馆正好在公园散步。相机背包需寄存。'
    },
    {
      id: 'trastevere', key: 'trastevere', city: 'rome', base: 'rome',
      name: '特拉斯提弗列老城', it: 'Trastevere', cat: '街区', dur: '2 小时',
      desc: '台伯河西岸的老城区，巷子窄到两个人错身都要侧一下。这里的圣母教堂后殿有一整面十二世纪的金色马赛克。傍晚开始，石板上摆满小桌，是本地上班族吃晚饭的地方。',
      hours: '全天；教堂 07:30–20:00', price: '免费',
      booking: { level: 'none' },
      access: '从鲜花广场过 Ponte Sisto 桥步行 10 分钟；有轨电车 8 路', tip: '吃晚饭建议 19:30 前到，之后热门店要排 40 分钟。回程过桥时看圣彼得穹顶的夜景。'
    },

    /* ===== 佛罗伦萨 ===== */
    {
      id: 'duomo_fi', tier: 'must', key: 'duomo_fi', city: 'florence', base: 'florence',
      name: '圣母百花大教堂', it: 'Cattedrale di S. Maria del Fiore', cat: '教堂', dur: '1 小时（不含登穹顶）',
      desc: '布鲁内莱斯基在没有脚手架的年代把 45 米宽的穹顶架上了天，1436 年完工时是欧洲最大的穹顶，也开启文艺复兴建筑。外墙的绿白粉三色大理石拼贴，是佛罗伦萨的城市配色本身。',
      hours: '教堂 10:15–15:45（周日及宗教节日下午开放）；穹顶需预约时段 08:15–19:00', price: '教堂免费但需领免费时段票；Brunelleschi Pass €30（穹顶 + 钟楼 + 洗礼堂 + 地宫 + 博物馆，7 天有效）；Giotto Pass €20',
      booking: { level: 'required', label: '登穹顶必须预约', url: 'https://duomo.firenze.it/', note: '穹顶 463 级台阶、无电梯、通道单行；联票激活后 7 天内有效，别浪费第二天。' },
      access: '从 S.M.N. 车站步行 8 分钟；老城内全程步行', tip: '教堂本体免费但排队绕广场一圈，早上 8 点前最短。登穹顶选日落前最后一场，能看到整座城变金色。'
    },
    {
      id: 'campanile', tier: 'optional', key: 'campanile', city: 'florence', base: 'florence',
      name: '乔托钟楼', it: 'Campanile di Giotto', cat: '教堂', dur: '40 分钟',
      desc: '82 米高的方形钟楼，乔托设计、建了二十多年。414 级台阶登顶，中途有几层平台可以停下喘气。从顶上看到的是穹顶的侧面轮廓——这是拍穹顶最好的位置。',
      hours: '08:15–18:45（随联票）', price: '含在 €30 联票内',
      booking: { level: 'recommended', label: '随联票预约', url: 'https://duomo.firenze.it/', note: '钟楼也要预约时段，与穹顶分开选。' },
      access: '大教堂正面右侧入口', tip: '如果只能登一个，选钟楼（能看到穹顶本身）；想要「被穹顶包围」的视角才选穹顶。'
    },
    {
      id: 'battistero', key: 'battistero', city: 'florence', base: 'florence',
      name: '圣乔瓦尼洗礼堂', short: '洗礼堂', it: 'Battistero di S. Giovanni', cat: '教堂', dur: '20 分钟',
      desc: '大教堂前那座八角形罗马式建筑，但丁、美第奇家族都在这里受洗。东门的「天堂之门」被米开朗基罗这样称赞过——现在门上是复制品，真品在旁边的博物馆里，可以近距离看吉贝尔蒂花了 27 年雕的浮雕。',
      hours: '08:30–19:00（周日 08:30–14:00）', price: '含在联票内；单买 €5',
      booking: { level: 'none' },
      access: '大教堂正门对面', tip: '内部穹顶的拜占庭式金色马赛克容易被忽略，进门前抬头看。'
    },
    {
      id: 'signoria', key: 'signoria', city: 'florence', base: 'florence',
      name: '领主广场', it: 'Piazza della Signoria', cat: '广场', dur: '40 分钟',
      desc: '佛罗伦萨的政治客厅，七百年来一直如此。广场上是露天的雕塑馆：米开朗基罗《大卫》的复制品站在旧宫门口，旁边是班迪内利的《海格力斯与卡库斯》，再往前是阿曼纳蒂的海神喷泉。萨伏那洛拉就是在这里被烧死的。',
      hours: '全天开放', price: '免费',
      booking: { level: 'none' },
      access: '乌菲兹美术馆出口即达；从大教堂步行 5 分钟', tip: '广场边的 Gucci 咖啡（Caffè Rivoire 露台）价格高但位置无敌，站着喝咖啡便宜很多。'
    },
    {
      id: 'vecchio', key: 'vecchio', city: 'florence', base: 'florence',
      name: '旧宫（市政厅）', short: '旧宫', it: 'Palazzo Vecchio', cat: '古迹', dur: '1 小时',
      desc: '1299 年建的市政厅，94 米高的塔楼是佛罗伦萨天际线的定音鼓。内部五百人大厅曾是共和国的议事厅，瓦萨里在墙上画满了战役壁画。可以走到塔楼平台，俯瞰领主广场和穹顶。',
      hours: '09:00–19:00（周四 09:00–14:00）', price: '€12.5，登塔另加 €12.5',
      booking: { level: 'recommended', label: '建议预约', url: 'https://musefirenze.it/', note: '现场买票通常可以，登塔名额有限。' },
      access: '领主广场东侧', tip: '塔楼视角比钟楼更「城市感」，能看到穹顶和山丘同框。'
    },
    {
      id: 'dante', tier: 'optional', key: 'dante', city: 'florence', base: 'florence',
      name: '但丁故居', it: 'Casa di Dante', cat: '博物馆', dur: '30 分钟',
      desc: '但丁出生的街区（真正的故居已毁，现在是重建的博物馆）。旁边那条窄巷 Via Santa Margherita 保留着中世纪的轮廓，据说是但丁第一次遇见贝雅特丽齐的地方。',
      hours: '10:00–17:00，周一闭馆', price: '€5',
      booking: { level: 'none' },
      access: '领主广场步行 2 分钟，教堂圣玛格丽特街', tip: '适合顺路一看，不必专程；里面的展陈比较旧，价值在街区的氛围。'
    },
    {
      id: 'ponte_vecchio', key: 'ponte_vecchio', city: 'florence', base: 'florence',
      name: '老桥', it: 'Ponte Vecchio', cat: '古迹', dur: '30 分钟',
      desc: '1345 年建成的石拱桥，阿诺河上最古老的桥。桥上两排全是金匠店，从罗马时代就在这个位置摆摊。二层是瓦萨里走廊——美第奇家族从旧宫到皮蒂宫的秘密通道，不用下楼就能过河。',
      hours: '全天；店铺约 09:00–19:00', price: '免费',
      booking: { level: 'none' },
      access: '乌菲兹步行 3 分钟；从领主广场沿河步行 5 分钟', tip: '桥中央的栏杆是看日落的经典位置，但人挤人。往西走到三一桥（Ponte S. Trinità）反而更开阔。'
    },
    {
      id: 'michelangelo', key: 'michelangelo', city: 'florence', base: 'florence',
      name: '米开朗基罗广场', it: 'Piazzale Michelangelo', cat: '自然', dur: '45 分钟',
      desc: '阿诺河南岸山坡上的观景平台，是全城看日落的标准答案。整座老城——穹顶、钟楼、圣十字教堂、老桥——在一小时内从米色变成粉金色。广场中央立着一座青铜《大卫》复制品。',
      hours: '全天开放', price: '免费',
      booking: { level: 'none' },
      access: '从老桥步行 25 分钟（有坡）；公交 12/13 路从车站直达，约 15 分钟', tip: '日落前 40 分钟到占位置；冬天风大记得带围巾。下山走回老桥约 20 分钟。'
    },
    {
      id: 'uffizi', tier: 'must', key: 'uffizi', city: 'florence', base: 'florence',
      name: '乌菲兹美术馆', it: 'Galleria degli Uffizi', cat: '博物馆', dur: '3 小时',
      desc: '美第奇家族的办公室（Uffizi 就是「办公室」的意思），现在是文艺复兴绘画最集中的一条长廊。波提切利的《春》与《维纳斯的诞生》在同一间展厅，达芬奇的《天使报喜》、米开朗基罗唯一的架上画《圣家族》都在几步之内。',
      hours: '周二至周日 08:15–18:30（售票处 17:30 关），周一、1/1、12/25 闭馆', price: '现场 €25；提前线上实名预约 €29；每月第一个周日免费',
      booking: { level: 'required', label: '必须预约时段', url: 'https://tickets.uffizi.it/', note: '现场排队 1–2 小时是常态，务必线上订。PassePartout 5 日票 €40 含乌菲兹 + 皮蒂宫 + 波波里。' },
      access: '领主广场东侧，从乌菲兹庭院进入', tip: '从三楼开始往下看（人流少），最后在一楼书店收尾。走廊尽头的窗正对老桥，是经典机位。'
    },
    {
      id: 'accademia', tier: 'must', key: 'accademia', city: 'florence', base: 'florence',
      name: '学院美术馆（大卫像）', short: '学院美术馆', it: 'Galleria dell\'Accademia', cat: '博物馆', dur: '1.5 小时',
      desc: '米开朗基罗 29 岁时用一块被废弃的 5.2 米大理石凿出的《大卫》，原本要站在大教堂屋顶上。1504 年它被放在领主广场，1873 年搬进这里保护。通往大卫的走廊两侧摆着几件未完成的「奴隶」，更能看出他的凿法。',
      hours: '周二至周日 08:15–18:50，周一、1/1、12/25 闭馆', price: '2026-12-15 起：现场 €23，线上 €27（含 €4 预订费）',
      booking: { level: 'required', label: '必须预约时段', url: 'https://www.galleriaaccademiafirenze.it/tickets/', note: '2026-12-22 核对：官方票务只有 B-Ticket（tsproduction=4）和电话 +39 055 294883（加 €4）。无预约排队可能很长。' },
      access: '从大教堂步行 5 分钟，Via Ricasoli 街', tip: '选 08:15 第一场，能空场站在大卫脚下；馆不大，1.5 小时足够。'
    },
    {
      id: 'pitti', key: 'pitti', city: 'florence', base: 'florence',
      name: '皮蒂宫', it: 'Palazzo Pitti', cat: '古迹', dur: '2 小时',
      desc: '美第奇家族在阿诺河南岸的宫殿，外表是粗石砌成的文艺复兴「霸气」立面。内部帕拉蒂尼画廊挂着拉斐尔、提香、鲁本斯的一整排画，还有一间挂满 11 幅拉斐尔的房间。',
      hours: '周二至周日 08:15–18:30，周一闭馆', price: '€16（画廊）；含波波里花园联票 €22',
      booking: { level: 'recommended', label: '建议预约', url: 'https://www.uffizi.it/', note: '与乌菲兹同一系统，联票更划算。' },
      access: '老桥过河后步行 5 分钟', tip: '如果当天已经看了乌菲兹，皮蒂宫可以只逛花园，省体力。'
    },
    {
      id: 'boboli', tier: 'optional', key: 'boboli', city: 'florence', base: 'florence',
      name: '波波里花园', it: 'Giardino di Boboli', cat: '自然', dur: '1 小时',
      desc: '皮蒂宫背后的意式台地花园，从山脚一路铺到山上。柏树夹道、雕塑、喷泉和一整条通往米开朗基罗广场方向的林荫道。冬天树叶落尽，园子显得空旷，能听到整个城市的低鸣。',
      hours: '08:15 起开放，冬季约 16:30 闭园', price: '€10，含皮蒂宫联票 €22',
      booking: { level: 'recommended', label: '随皮蒂宫购票', url: 'https://www.uffizi.it/', note: '通常不排队。' },
      access: '皮蒂宫后门进入', tip: '从山上出口出园正好接去米开朗基罗广场的路。'
    },
    {
      id: 'mercato_centrale', key: 'mercato_centrale', city: 'florence', base: 'florence',
      name: '中央市场', it: 'Mercato Centrale', cat: '美食', dur: '1 小时',
      desc: '一楼是传统市场：牛肚包摊（Nerbone 从 1872 年卖到现在）、芝士、生火腿、松露。二楼是改造过的美食城，有披萨、意面、精酿，价格公道，适合不用想太多就坐下吃。',
      hours: '一楼 07:00–14:00（周六至 15:00）；二楼 10:00–24:00', price: '人均 €10–20',
      booking: { level: 'none' },
      access: 'S.M.N. 车站旁 2 分钟，整个市场都在车站东侧', tip: '牛肚包（panino con lampredotto）是佛罗伦萨的市井味，怕内脏可以点普通的 porchetta。'
    },
    {
      id: 'santa_croce', tier: 'optional', key: 'santa_croce', city: 'florence', base: 'florence',
      name: '圣十字教堂', it: 'Basilica di Santa Croce', cat: '教堂', dur: '45 分钟',
      desc: '佛罗伦萨的「先贤祠」：米开朗基罗、伽利略、马基雅维利、罗西尼都葬在这里。教堂立面是十九世纪的新哥特式贴面，内部反而朴素，布鲁内莱斯基设计的帕齐礼拜堂是文艺复兴建筑的教科书。',
      hours: '09:30–17:30（周日 12:30 起）', price: '€8',
      booking: { level: 'none' },
      access: '领主广场步行 8 分钟', tip: '门口广场晚上是本地人聚会的地方，很安全。'
    },

    /* ===== 比萨 ===== */
    {
      id: 'miracoli', key: 'miracoli', city: 'pisa', base: 'florence',
      name: '奇迹广场', it: 'Piazza dei Miracoli', cat: '广场', dur: '1.5 小时',
      desc: '一整片白色大理石建筑群铺在绿草地上：斜塔、大教堂、洗礼堂、比萨墓园，四件一组。1987 年整体列入世界遗产。草坪中央的角度能一次把四座建筑都拍进去。',
      hours: '全天开放；各建筑单独售票', price: '广场免费',
      booking: { level: 'none' },
      access: '从比萨中央车站步行 20 分钟，或站前 LAM Rossa 公交 10 分钟', tip: '草坪不许进去坐（会有管理员吹哨），拍照在石板路上取景即可。'
    },
    {
      id: 'torre_pisa', key: 'torre_pisa', city: 'pisa', base: 'florence',
      name: '比萨斜塔', it: 'Torre di Pisa', cat: '古迹', dur: '1 小时（含登塔）',
      desc: '1173 年开工，建到三层就开始歪，工程断断续续近两百年。1990 年代用 600 吨铅块和地下抽土把倾斜从 5.5 度拉回到约 3.97 度，现在每年还会回正一点点。登塔是 296 级台阶，塔内是中空的圆筒。',
      hours: '登塔 09:00–18:00（冬季至 17:00）；每批 20 人、30 分钟', price: '登塔 €20；大教堂 €5',
      booking: { level: 'required', label: '登塔必须预约', url: 'https://www.opapisa.it/', note: '现场名额常售罄，尤其下午。8 岁以下不得登塔。' },
      access: '奇迹广场内，塔基入口在北侧', tip: '登塔全程不能带大包（免费寄存）。不登塔也完全值得，广场上转一圈就够。'
    },
    {
      id: 'duomo_pisa', key: 'duomo_pisa', city: 'pisa', base: 'florence',
      name: '比萨大教堂', it: 'Duomo di Pisa', cat: '教堂', dur: '30 分钟',
      desc: '十一世纪的罗曼式大教堂，比斜塔更早、也更重要。内部的黑白大理石条纹和伽利略传说中「发现钟摆定律」的青铜吊灯都在这里。后殿的镶嵌画《基督全能者》是 1300 年代的原作。',
      hours: '10:00–18:00（周日 13:00 起）', price: '€5（登塔联票另计）',
      booking: { level: 'none', note: '需在售票处领免费时段票，实际常有余量。' },
      access: '奇迹广场中央', tip: '进教堂要过安检、穿肩膝遮盖的衣服。'
    },

    /* ===== 锡耶纳 ===== */
    {
      id: 'siena_campo', key: 'siena_campo', city: 'siena', base: 'florence',
      name: '田野广场', it: 'Piazza del Campo', cat: '广场', dur: '1 小时',
      desc: '欧洲最美的中世纪广场之一，扇形铺开、向市政厅倾斜，地面用红砖划出九个扇区。每年 7 月 2 日和 8 月 16 日在这里跑 Palio 赛马，全城 17 个街区派马参赛，90 秒定胜负。',
      hours: '全天开放', price: '免费',
      booking: { level: 'none' },
      access: '从锡耶纳车站乘扶梯上山进城，步行 15 分钟到广场', tip: '坐在扇形最低点拍照最好；周边的 Osteria 中午有 €15 左右的套餐。'
    },
    {
      id: 'siena_duomo', key: 'siena_duomo', city: 'siena', base: 'florence',
      name: '锡耶纳大教堂', it: 'Duomo di Siena', cat: '教堂', dur: '1 小时',
      desc: '黑白大理石条纹从地面一路爬到穹顶，中世纪锡耶纳人用这种方式表达对圣母的忠诚。地板上的 56 幅大理石镶嵌画（《 Hermes 智慧山》等）一年只揭开几周，能不能看到要看运气。',
      hours: '10:30–19:00（冬季至 17:30），周日 13:30 起', price: '€9（含图书馆）；登顶另 €10',
      booking: { level: 'recommended', label: '建议预约', url: 'https://operaduomo.siena.it/', note: '旺季排队长，线上预约可跳队。' },
      access: '田野广场步行 5 分钟（上坡）', tip: '旁边的 Piccolomini 图书馆有一整面 Pinturicchio 壁画，含在票内，别错过。'
    },

    /* ===== 卢卡 ===== */
    {
      id: 'lucca_mura', key: 'lucca_mura', city: 'lucca', base: 'florence',
      name: '卢卡城墙', it: 'Mura di Lucca', cat: '自然', dur: '1.5 小时',
      desc: '四公里长的文艺复兴城墙，顶上种满树，被改成了环城公园。租一辆自行车在城墙上骑一圈，四十分钟就能绕完整个小城，是意大利最舒服的城市体验之一。',
      hours: '全天；租车行约 09:00–19:00', price: '免费；自行车约 €5/小时',
      booking: { level: 'none' },
      access: '从卢卡车站步行 10 分钟进城，任一门都可上墙', tip: '冬天风大注意保暖；城墙上看得到远处的山和教堂塔楼。'
    },
    {
      id: 'lucca_anfiteatro', key: 'lucca_anfiteatro', city: 'lucca', base: 'florence',
      name: '圆形竞技场广场', short: '竞技场广场', it: 'Piazza dell\'Anfiteatro', cat: '广场', dur: '40 分钟',
      desc: '建在古罗马圆形剧场的地基上，所以广场是一个闭合的椭圆，四个开口对应当年的四个门。周围一圈房子全是餐厅和咖啡馆，坐在当中说话会有轻微的回声。',
      hours: '全天', price: '免费',
      booking: { level: 'none' },
      access: '城墙内步行 5 分钟', tip: '午餐在这里吃一顿 slow lunch，是卢卡最正确的打开方式。'
    },

    /* ===== 威尼斯 ===== */
    {
      id: 'san_marco', tier: 'must', key: 'san_marco', city: 'venice', base: 'venice',
      name: '圣马可广场', it: 'Piazza San Marco', cat: '广场', dur: '45 分钟',
      desc: '拿破仑称之为「欧洲最美的客厅」。三面是行政官邸大楼的连拱廊，一面是圣马可大教堂，尽头是潟湖和圣乔治岛。涨潮（acqua alta）时广场会被水淹，冬天尤其常见，木栈道会架起来。',
      hours: '全天开放', price: '免费',
      booking: { level: 'none' },
      access: '水上巴士 1/2 线 S. Marco 站；从车站步行 35 分钟穿过小巷', tip: '清晨 7 点的广场几乎没有游客，只有清扫的人和鸽子。冬天潮水期查潮汐预报。'
    },
    {
      id: 'basilica_sm', tier: 'must', key: 'basilica_sm', city: 'venice', base: 'venice',
      name: '圣马可大教堂', it: 'Basilica di San Marco', cat: '教堂', dur: '1 小时',
      desc: '拜占庭式的金色教堂，八千平方米的马赛克穹顶在昏暗中发光。里面藏着从君士坦丁堡抢来的四匹青铜马（门廊上是复制品，真品在室内博物馆）。黄金祭坛屏（Pala d\'Oro）镶了两千颗宝石。',
      hours: '周一至周六 09:30–17:15，周日 14:00–17:15（弥撒时段游客参观受限）', price: '€10 全票，10 岁以下免费；黄金祭坛与登顶另计',
      booking: { level: 'required', label: '必须线上实名购票', url: 'https://www.basilicasanmarco.it/', note: '2025 年 7 月起取消现场售票，改为全线上实名时段票，票价从 €3 涨到 €10。没订到就进不去，别白排广场的队。' },
      access: '圣马可广场东侧', tip: '背包和大包不能入内，需在附近免费寄存；露肩短裤会被拦。'
    },
    {
      id: 'sospiri', key: 'sospiri', city: 'venice', base: 'venice',
      name: '叹息桥', it: 'Ponte dei Sospiri', cat: '古迹', dur: '15 分钟',
      desc: '1600 年建的封闭石桥，连接总督宫审讯室和新监狱。名字来自囚犯过桥时透过小窗最后看一眼潟湖的那声叹息。桥只在外面看得到，内部要参加总督宫的「Secret Itineraries」导览。',
      hours: '全天（外观）', price: '免费（外观）',
      booking: { level: 'none' },
      access: '圣马可广场旁，总督宫与监狱之间的小桥', tip: '最好的拍摄点在东侧 Ponte della Paglia 桥上，早上顺光。'
    },
    {
      id: 'rialto', key: 'rialto', city: 'venice', base: 'venice',
      name: '里亚托桥', it: 'Ponte di Rialto', cat: '古迹', dur: '30 分钟',
      desc: '大运河上最古老的桥，1591 年用一万两千根木桩打进河床才立住。桥上是两排商铺，桥顶能看整条大运河的 S 形转弯。旁边的里亚托市场早上有鱼市和果蔬摊。',
      hours: '全天；市场周一至周六 07:30–12:00', price: '免费',
      booking: { level: 'none' },
      access: '水上巴士 1 线 Rialto 站；圣马可步行 8 分钟', tip: '清晨的鱼市是威尼斯最真实的一面；桥顶日落时人非常多。'
    },
    {
      id: 'murano', tier: 'optional', key: 'murano', city: 'venice', base: 'venice',
      name: '穆拉诺（玻璃岛）', it: 'Murano', cat: '街区', dur: '2.5 小时',
      desc: '1291 年威尼斯把全城玻璃窑都迁到这座岛上，怕火灾烧了木造主城。至今仍在吹玻璃，沿运河能看到作坊里的炉火。玻璃博物馆（Museo del Vetro）收藏了从古罗马到当代的玻璃工艺。',
      hours: '岛屿全天；博物馆 10:00–18:00，周三闭馆', price: '岛屿免费；博物馆 €12',
      booking: { level: 'none', note: '部分作坊演示需现场预约，一般免费。' },
      access: '水上巴士 4.1/4.2 线（F.te Nove 出发 10 分钟）或 12 线', tip: '认准「Vetro Artistico Murano」标志的店，避免买到中国产玻璃。'
    },
    {
      id: 'burano', key: 'burano', city: 'venice', base: 'venice',
      name: '布拉诺（彩色岛）', it: 'Burano', cat: '街区', dur: '2 小时',
      desc: '渔民为了让出海回来的丈夫在雾里认出自家房子，把外墙刷成荧光色。现在刷什么颜色要报备政府。岛上还以手工蕾丝闻名，蕾丝博物馆在一栋老学校里。',
      hours: '全天；博物馆 10:00–17:00', price: '岛屿免费；博物馆 €6',
      booking: { level: 'none' },
      access: '水上巴士 12 线从 F.te Nove 出发约 40 分钟（经 Murano）', tip: '从 Murano 到 Burano 的 12 线班次少，先查好回程时间。冬天下午光线最好。'
    },
    {
      id: 'accademia_bridge', key: 'accademia_bridge', city: 'venice', base: 'venice',
      coord: [45.4314519, 12.3287632],
      name: '学院桥', it: "Ponte dell'Accademia", cat: '古迹', dur: '20 分钟',
      desc: '大运河上四座桥之一，木结构，1933 年重建。桥上看大运河、安康圣母教堂和日落，是威尼斯最经典也最免费的机位。',
      hours: '全天开放', price: '免费',
      booking: { level: 'none' },
      access: '圣马可步行 15 分钟；或水上巴士 1/2 线到 Accademia 站',
      tip: '傍晚来最好，桥上往南看是安康圣母教堂的剪影。人多时靠边站着拍，别挡路。'
    },
    {
      id: 'grand_canal', key: 'grand_canal', city: 'venice', base: 'venice',
      coord: [45.4377730, 12.3355904],
      name: '大运河', short: '大运河', it: 'Canal Grande', cat: '街区', dur: '乘船 40 分钟',
      desc: '威尼斯主水道，S 形贯穿全城 4 公里，两岸是 13–18 世纪的宫殿立面。坐 1 线水上巴士从头到尾，等于上一堂威尼斯建筑史。',
      hours: '全天', price: '含在水上巴士通票内',
      booking: { level: 'none' },
      access: '1 线慢船全程约 45 分钟（看建筑）；2 线快船直达圣马可',
      tip: '想看建筑选 1 线，赶时间选 2 线。站船尾露天区视野最好，但冬天风大。'
    },
    {
      id: 'doge_palace', key: 'doge_palace', city: 'venice', base: 'venice',
      coord: [45.4342108, 12.3405920],
      name: '总督宫', it: 'Palazzo Ducale', cat: '博物馆', dur: '1.5–2 小时',
      desc: '威尼斯共和国千年的权力中心，哥特式立面像蕾丝。内部有黄金阶梯、大议会厅（丁托列托的《天堂》是世界上最大的油画之一），以及从宫殿通向监狱、正是叹息桥内部的那段路。',
      hours: '11/1–3/31 冬季 09:00–18:00，最后入场 17:00', price: '现场 €35 / 线上 €30（提前 30 天以上）；优惠 €15',
      booking: { level: 'recommended', label: '线上买更便宜，无时段', url: 'https://muve.vivaticket.it/it/tour/palazzo-ducale/2478', note: '一张票含圣马可广场四馆：总督宫 + Correr + 考古博物馆 + 马尔恰纳图书馆大厅。按日期进，不选时段；12/29 前买才是 €30，之后 €35' },
      access: '圣马可广场东侧，大教堂步行 2 分钟',
      tip: '优惠票 €15 适用于 15–25 岁学生、6–14 岁、65 岁以上。叹息桥是从宫殿内部走过的，不是在外面看。'
    },
    {
      id: 'santa_margherita', key: 'santa_margherita', city: 'venice', base: 'venice',
      name: '圣玛格丽特广场', short: '圣玛格丽特', it: 'Campo Santa Margherita', cat: '街区', dur: '1 小时',
      desc: '威尼斯大学旁边的广场，学生、本地人和游客混在一起。晚上广场四周的 bacari（小酒馆）把桌子摆到石板地上，一杯 spritz 配几块 cicchetti，是最便宜的威尼斯晚餐。',
      hours: '全天；酒吧 18:00 后热闹', price: '免费',
      booking: { level: 'none' },
      access: '从里亚托桥步行 10 分钟；水上巴士 Ca\' Rezzonico 站 5 分钟', tip: '站着喝比坐下便宜一半；cicchetti 每块 €1.5–2.5，可以边走边吃。'
    },

    /* ===== 米兰 ===== */
    {
      id: 'duomo_mi', tier: 'must', key: 'duomo_mi', city: 'milan', base: 'milan',
      name: '米兰大教堂', it: 'Duomo di Milano', cat: '教堂', dur: '1.5 小时',
      desc: '建了将近六百年的哥特教堂，135 座尖塔像石头的森林，顶上立着 4 米高的金色圣母像 Madonnina。屋顶是可以走上去的，在尖塔之间穿行，大理石被六百年的人踩得发亮。',
      hours: '教堂 09:00–19:00（最后入场 18:10）；屋顶 09:00–19:00', price: '教堂 €10；屋顶步行 €16 / 电梯 €22（以官网为准）',
      booking: { level: 'recommended', label: '建议预约', url: 'https://www.duomomilano.it/', note: '安检队伍长，线上票走另一条通道。屋顶票分电梯/楼梯两种。' },
      access: '地铁 M1/M3 Duomo 站出站即到', tip: '屋顶一定要上去，冬天空气干净时能看到阿尔卑斯山。日落前一小时光线最好。'
    },
    {
      id: 'galleria', key: 'galleria', city: 'milan', base: 'milan',
      name: '埃马努埃莱二世拱廊', short: '二世拱廊', it: 'Galleria Vittorio Emanuele II', cat: '街区', dur: '30 分钟',
      desc: '1867 年落成的玻璃穹顶商业街，连接大教堂广场和斯卡拉歌剧院。地面中央的公牛马赛克被踩出了一个凹坑——米兰人说用脚跟踩着公牛转一圈会带来好运。',
      hours: '全天；店铺 10:00–19:30', price: '免费',
      booking: { level: 'none' },
      access: '大教堂广场北侧', tip: '转圈时小心钱包；拱廊二楼的 Camparino 是站着喝开胃酒的好地方。'
    },
    {
      id: 'cenacolo', tier: 'must', key: 'cenacolo', city: 'milan', base: 'milan',
      name: '《最后的晚餐》', it: 'Cenacolo Vinciano', cat: '博物馆', dur: '45 分钟',
      desc: '达芬奇 1495–1498 年画在圣母感恩堂食堂墙上的壁画，也是他实验性干壁技法失败的现场——画完二十年就开始剥落。经过五百年修复，十二使徒的表情依然清晰得可怕。每批只放 35 人，进 15 分钟。',
      hours: '周二至周日 08:15–19:00（最后入场 18:45），周一、1/1、12/25 闭馆', price: '€15；欧盟 18–25 岁 €2；18 岁以下免费',
      booking: { level: 'required', label: '极难抢，必须预约', url: 'https://cenacolovinciano.org/', note: '按季度放票：9 月放 11–1 月、12 月放 2–4 月、3 月放 5–7 月；每周三 12:00 追加下周余票。每场 15 分钟限 40 人，须提前 30 分钟到，迟到作废。' },
      access: '地铁 M1/M2 Cadorna 站步行 8 分钟；M2 S. Ambrogio 站 5 分钟', tip: '提前 20 分钟到，需换票、过安检、存包；室内不能拍照。'
    },
    {
      id: 'brera', key: 'brera', city: 'milan', base: 'milan',
      name: '布雷拉美术馆', it: 'Pinacoteca di Brera', cat: '博物馆', dur: '2 小时',
      desc: '米兰最重要的绘画收藏，威尼斯画派和伦巴第画派的主场。拉斐尔的《圣母的婚礼》是镇馆之作，卡拉瓦乔的《以马忤斯的晚餐》、曼特尼亚的《哀悼基督》都在同一层。美术馆所在的街区本身是米兰最有味道的文艺区。',
      hours: '周二至周日 08:30–19:15，周一闭馆', price: 'La Grande Brera €25（含 Pinacoteca + Palazzo Citterio，7 天有效）；普通票 €15',
      booking: { level: 'recommended', label: '建议预约', url: 'https://pinacotecabrera.org/', note: '现场通常不排长队，但旺季建议线上。' },
      access: '地铁 M2 Lanza 站步行 5 分钟；M3 Montenapoleone 站 7 分钟', tip: '周边 Brera 街区的小酒馆晚上很热闹，看完展正好吃饭。'
    },
    {
      id: 'sforza', key: 'sforza', city: 'milan', base: 'milan',
      name: '斯福尔扎城堡', it: 'Castello Sforzesco', cat: '古迹', dur: '1.5 小时',
      desc: '十五世纪米兰公爵的城堡，达芬奇曾在这里为斯福尔扎家族工作。现在里面是几座市立博物馆，最值得看的是米开朗基罗临终前未完成的《隆达尼尼圣殇》。庭院的红砖塔楼和护城河都是免费的。',
      hours: '城堡庭院 07:00–19:30；博物馆 10:00–17:30，周一闭馆', price: '庭院免费；博物馆 €5',
      booking: { level: 'none' },
      access: '地铁 M1 Cairoli 站；从大教堂步行 12 分钟', tip: '穿过城堡就是森皮奥内公园，出来正好去和平门（Arco della Pace）。'
    },
    {
      id: 'sempione', key: 'sempione', city: 'milan', base: 'milan',
      name: '森皮奥内公园', it: 'Parco Sempione', cat: '自然', dur: '45 分钟',
      desc: '米兰的中央公园，城堡背后一大片绿地，尽头是拿破仑时期建的和平门。旁边有 Branca 塔（可以登顶看城市）。本地人在这里跑步、遛狗、躺着晒太阳。',
      hours: '06:30–23:00', price: '免费',
      booking: { level: 'none' },
      access: '斯福尔扎城堡后门直接进入', tip: '公园里的小咖啡亭便宜；Branca 塔 €6 登顶，视角比大教堂屋顶更「城市」。'
    },
    {
      id: 'navigli', key: 'navigli', city: 'milan', base: 'milan',
      name: '纳维利运河区', it: 'Navigli', cat: '街区', dur: '2 小时',
      desc: '达芬奇参与设计的水闸系统留下的两条运河，现在是米兰的夜生活中心。傍晚六点开始，沿岸酒吧摆出 aperitivo 自助——点一杯酒，小食随便吃。运河边停着船屋和旧货市场。',
      hours: '全天；aperitivo 18:00–21:00', price: '开胃酒 €8–12（含小食）',
      booking: { level: 'none' },
      access: '地铁 M2 Porta Genova 站步行 5 分钟', tip: '周日下午有古着/旧书市集（Mercatone dell\'Antiquariato，每月最后一个周日）。'
    },
    {
      id: 'montenapoleone', key: 'montenapoleone', city: 'milan', base: 'milan',
      name: '蒙特拿破仑大街', it: 'Via Monte Napoleone', cat: '购物', dur: '1.5 小时',
      desc: '「黄金四边形」的主街，全球租金最贵的商业街之一。整条街都是旗舰店：Prada、Armani、Bottega Veneta、Loro Piana。街角的 Pasticceria Cova 是米兰老派下午茶。',
      hours: '店铺 10:00–19:30（周日部分营业）', price: '—',
      booking: { level: 'none' },
      access: '地铁 M3 Montenapoleone 站出站即到', tip: '意大利退税（Tax Free）单笔满 €154.94 可办，记得带护照，店里直接开单。'
    },
    {
      id: 'spiga', key: 'spiga', city: 'milan', base: 'milan',
      name: '斯皮加大街', it: 'Via della Spiga', cat: '购物', dur: '45 分钟',
      desc: '黄金四边形的另一条主街，比蒙特拿破仑更安静，弯弯曲曲的步行街，两侧是高级珠宝、独立设计师店和几间老式手工作坊。适合不想挤人群的逛法。',
      hours: '店铺 10:00–19:30', price: '—',
      booking: { level: 'none' },
      access: '地铁 M3 Montenapoleone 站 3 分钟', tip: '街中间有几家不打折也值得看的手工皮具店。'
    },
    {
      id: 'rinascente', key: 'rinascente', city: 'milan', base: 'milan',
      name: '文艺复兴百货', it: 'La Rinascente', cat: '购物', dur: '1 小时',
      desc: '米兰的老牌百货，就在大教堂广场对面。负一层是设计家居，顶层有餐厅和屋顶露台，正对大教堂的尖塔——不买东西也值得上去看一眼。',
      hours: '09:30–21:00（周日 10:00–20:00）', price: '—',
      booking: { level: 'none' },
      access: '大教堂广场东侧，地铁 Duomo 站', tip: '退税柜台在顶层，买完直接办；屋顶餐厅的咖啡比广场上的便宜。'
    },

    /* ===== 科莫 ===== */
    {
      id: 'como_duomo', tier: 'optional', key: 'como_duomo', city: 'como', base: 'milan',
      name: '科莫大教堂', it: 'Duomo di Como', cat: '教堂', dur: '30 分钟',
      desc: '科莫湖畔的哥特—文艺复兴过渡期大教堂，立面上同时有哥特尖券和文艺复兴的圆拱，像一部建筑断代史。内部挂着一组十六世纪的挂毯，讲的是《圣母生平》。',
      hours: '07:30–19:00', price: '免费',
      booking: { level: 'none' },
      access: '从科莫 S. Giovanni 站步行 12 分钟到湖边即达', tip: '教堂前的广场是看湖和缆车山的好位置。'
    },
    {
      id: 'funicolare', key: 'funicolare', city: 'como', base: 'milan',
      name: '科莫—布鲁纳特缆车', it: 'Funicolare Como–Brunate', cat: '交通', dur: '1.5 小时',
      desc: '1894 年通车的齿轨缆车，七分钟从湖边爬到海拔 500 米的布鲁纳特村。车厢是斜着建的，窗外整片湖面会一寸寸展开。山顶的观景台能看到阿尔卑斯山南麓。',
      hours: '06:00–24:00，全程 7 分钟；冬季班次约 15–30 分钟一班', price: '单程约 €3 / 往返约 €6（现场或 ATM App 购票）',
      booking: { level: 'none', note: '现场买票，节假日排队 20 分钟。' },
      access: '科莫湖滨 Piazza de Gasperi 缆车站，从大教堂步行 5 分钟', tip: '冬天山顶常有雾或雪，出发前看官网摄像头；上山后步行 10 分钟到 Faro Voltiano 灯塔视角最好。'
    },
    {
      id: 'brunate', key: 'brunate', city: 'como', base: 'milan',
      name: '布鲁纳特观景台', it: 'Brunate', cat: '自然', dur: '1 小时',
      desc: '缆车终点的小村子，海拔 715 米，从十九世纪起就是米兰人的避暑地。沿村道再走十五分钟到 Volta 灯塔，整条科莫湖的 Y 形轮廓、对岸的别墅和远处的雪山会一起出现。',
      hours: '全天开放', price: '免费（含在缆车行程内）',
      booking: { level: 'none' },
      access: '缆车终点站出站即村中心', tip: '穿防滑鞋，冬天的石板路会结冰；山顶温度比湖边低 5–8 度。'
    },
    /* ===== 2026-12-10 按行程修改补充 ===== */
    /* ===== 2026-12-13 v5 新增 ===== */
    {
      id: 'terme_caracalla', key: 'terme_caracalla', city: 'rome', base: 'rome',
      coord: [41.8806379, 12.4923655],
      name: '卡拉卡拉浴场', it: 'Terme di Caracalla', cat: '古迹', dur: '1.5 小时',
      desc: '公元 216 年落成的巨型浴场，能同时容纳 1600 人洗浴，是罗马保存最完整的帝国建筑群之一。地面只剩残墙和巨大的拱厅，看的是体量本身。地下的锅炉房、磨坊和密特拉神庙只在不定期夜间专场开放。',
      hours: '周二–周日 09:00 起，冬季约 16:30 停止入场；周一闭馆',
      price: '€8（优惠 €2）· 实名票，只在 museiitaliani 官网/app 或现场买',
      booking: { level: 'recommended', label: '现场或官网买，无时段', note: '没有导览和免排队服务；票实名，买时填护照名' },
      tip: '没有导览和免排队服务；入口在 Viale delle Terme di Caracalla 52，B 线 Circo Massimo 站步行 8 分'
    },
    {
      id: 'palazzo_massimo', key: 'palazzo_massimo', city: 'rome', base: 'rome',
      coord: [41.9016, 12.4985],
      name: '罗马国家博物馆 · 马西莫宫', it: 'Palazzo Massimo alle Terme', cat: '博物馆', dur: '2 小时',
      desc: '罗马国家博物馆四个馆里最好的一个，就在 Termini 站旁边。镇馆的是《掷铁饼者》罗马摹本、奥古斯都像和利维亚别墅的整间湿壁画。一票通用四个馆，一周内有效。',
      hours: '周二–周日 09:00–19:00，18:00 停止入场；周一闭馆',
      price: '€15 一票四馆，一周有效（Crypta Balbi 暂停开放）',
      booking: { level: 'recommended', label: '现场或官网买，无时段', note: '周一闭馆；票一周内有效，可分开逛四个馆' },
      tip: '同一张票还能进阿尔滕普斯宫（纳沃纳旁边）、戴克里先浴场（Termini 站内）'
    },
    {
      id: 'san_giovanni_laterano', key: 'san_giovanni_laterano', city: 'rome', base: 'rome',
      coord: [41.8859, 12.5057],
      name: '圣若望拉特朗大殿', it: 'San Giovanni in Laterano', cat: '教堂', dur: '45 分钟',
      desc: '罗马四大特级宗座圣殿之首，教宗在梵蒂冈之前的驻地。内部尺度惊人，巴洛克改装的巨柱和穹顶压得住人。免费，人比圣彼得少得多。',
      hours: '每天约 07:00–18:30；回廊另收费，周日可能停止开放',
      price: '免费（回廊约 €4）',
      booking: { level: 'none' },
      tip: '对面就是圣阶（Scala Santa），28 级，免费，10 分钟能上去看一眼'
    },
    {
      id: 'sant_ignazio', key: 'sant_ignazio', city: 'rome', base: 'rome',
      coord: [41.8996, 12.4797],
      name: '圣伊纳爵堂', it: "Sant'Ignazio di Loyola", cat: '教堂', dur: '20 分钟',
      desc: '罗马最被低估的一处。天花板上那幅《圣依纳爵的荣耀》是安德烈亚·波佐的透视幻觉画，把平的顶画成一座开向天空的穹顶；教堂其实没有穹顶，只有一个平面。',
      hours: '每天约 07:30–19:00，午间可能短暂关闭',
      price: '免费',
      booking: { level: 'none' },
      tip: '大厅地上有一块铜盘，站上去看天花板，透视效果最好'
    },
    {
      id: 'via_coronari', key: 'via_coronari', city: 'rome', base: 'rome',
      coord: [41.9003, 12.4703],
      name: 'Via dei Coronari 古董街', it: 'Via dei Coronari', cat: '街区', dur: '45 分钟',
      desc: '连接圣天使桥和纳沃纳的一条直线老街，两侧全是古董、版画、修复家具。文艺复兴时这里是朝圣者去做扇子和念珠的地方，现在还是罗马最像旧城的一条街。',
      hours: '街道全天；古董店多 10:00–13:00、15:30–19:30，周日下午多数关门',
      price: '免费',
      booking: { level: 'none' },
      tip: '北端就是圣天使桥，南端接 Piazza Navona；下午去才开得齐'
    },
    {
      id: 'scala', key: 'scala', city: 'milan', base: 'milan',
      coord: [45.46743, 9.18951],
      name: '斯卡拉歌剧院 + 博物馆', it: 'Teatro alla Scala / Museo Teatrale', cat: '剧院', dur: '1 小时',
      desc: '1778 年开幕的歌剧院，威尔第和托斯卡尼尼的舞台。旁边就是剧院博物馆，藏有手稿、服装、肖像和乐器，凭博物馆票可以从三楼包厢望进剧场内部。',
      hours: '博物馆每天 09:30–17:30，最后入场 17:00',
      price: '博物馆 €12（优惠 €8）；剧场只有无排练、无演出时才可看',
      booking: { level: 'recommended', label: '现场或官网买，无时段', note: '每天 09:30–17:30，最后入场 17:00；1 月是演出季，看戏要另买票' },
      tip: '从布雷拉步行 8 分钟；1 月是演出季，晚上有场次可另行购票'
    },
    {
      id: 'santa_maria_popolo', key: 'santa_maria_popolo', city: 'rome', base: 'rome',
      coord: [41.9111, 12.4762],
      name: '人民圣母堂', it: 'Santa Maria del Popolo', cat: '教堂', dur: '30 分钟',
      desc: '人民广场北侧的小教堂，里面藏着两幅卡拉瓦乔：《圣保罗的皈依》和《圣彼得受难》，还有拉斐尔设计的基吉礼拜堂。人少、免费，是罗马最被低估的一间教堂。',
      hours: '周一至周六 07:30–12:30, 16:00–19:00；周日 08:00–13:30, 16:30–19:00',
      price: '免费',
      booking: { level: 'none' },
      access: '人民广场北端，地铁 A 线 Flaminio 出站即到',
      tip: '看画要投币开灯（€1），光线很暗，别指望手机能拍清。'
    },
    {
      id: 'campidoglio', key: 'campidoglio', city: 'rome', base: 'rome',
      coord: [41.8931, 12.4828],
      name: '卡比托利欧博物馆', it: 'Musei Capitolini', cat: '博物馆', dur: '2 小时',
      desc: '世界上最古老的公共博物馆（1471 年起），米开朗基罗设计的广场三面围合。镇馆的是《母狼》、马可·奥勒留骑马像、巨像残肢和卡拉瓦乔的《施洗者圣约翰》。地下还有古罗马神庙遗址。',
      hours: '每天 09:30–19:30（12/25、1/1 闭馆）',
      price: '€15（含当期特展 €16.5）；现场买不收预售费，线上买 +€1',
      booking: { level: 'recommended', label: '不用抢，现场买即可', url: 'https://www.museicapitolini.org', note: '官网明确写：当天在售票处直接买，现金或刷卡，不收预售费；只有提前买才加 €1。' },
      access: '威尼斯广场旁，Campidoglio 山顶；地铁 B 线 Colosseo 步行 10 分钟',
      tip: '从广场背面能俯瞰古罗马广场，比买票进去看更有味道。塔楼观景台另收 €5。'
    },
    {
      id: 'san_bernardino', key: 'san_bernardino', city: 'milan', base: 'milan',
      coord: [45.4626, 9.1948],
      name: '圣贝尔纳迪诺骸骨教堂', it: 'San Bernardino alle Ossa', cat: '教堂', dur: '20 分钟',
      desc: '米兰的「人骨教堂」：一间小礼拜堂的四壁和穹顶几乎全部用人骨装饰，传说是 13 世纪公墓和医院亡者的遗骨。规模不大，但冲击力强，离大教堂 3 分钟。',
      hours: '周一至周五 08:00–12:00, 14:00–18:00；周六 08:00–12:00；周日不开放',
      price: '免费（投币捐 €1 开灯）',
      booking: { level: 'none' },
      access: '大教堂东南 350 米，Via Verziere 附近；地铁 M1/M3 Duomo 步行 4 分钟',
      tip: '⚠️ 周日不开——只能排在周一到周五。进去安静，别用闪光灯。'
    }
  ];

  /* ---------------- 餐厅 ---------------- */
  const food = [
    { id: 'f_armando', key: 'pantheon', city: 'rome', name: 'Armando al Pantheon', note: '万神殿旁的家庭餐厅，做正统罗马菜（cacio e pepe、carciofi）。必须电话或官网订位，午市比晚市好订。', price: '€€' },
    { id: 'f_roscioli', key: 'campo_fiori', city: 'rome', name: 'Roscioli', note: '熟食店 + 餐厅，火腿芝士柜台可以现买现吃。菜单有英文，服务员习惯游客。', price: '€€' },
    { id: 'f_daenzo', key: 'trastevere', city: 'rome', name: 'Da Enzo al 29', note: 'Trastevere 最火的罗马菜小馆，不接受订位，18:30 前去排队约 20 分钟。', price: '€€' },
    { id: 'f_bonci', key: 'vatican_museums', city: 'rome', name: 'Pizzarium Bonci', note: '梵蒂冈博物馆后门的切片披萨，按重量称，指一下就能点，最省沟通。', price: '€' },
    { id: 'f_giolitti', key: 'trevi', city: 'rome', name: 'Giolitti', note: '1900 年开业的冰淇淋店，先付钱拿票再选口味，队伍走得快。', price: '€' },
    { id: 'f_santeustachio', key: 'pantheon', city: 'rome', name: 'Sant\'Eustachio Il Caffè', note: '1938 年的咖啡吧，站着喝一杯 gran caffè 约 €1.5。', price: '€' },
    { id: 'f_antico', key: 'duomo_fi', city: 'florence', name: 'All\'Antico Vinaio', note: '佛罗伦萨最出名的意式三明治（schiacciata），排队但翻台快，指着菜单点即可。', price: '€' },
    { id: 'f_nerbone', key: 'mercato_centrale', city: 'florence', name: 'Nerbone', note: '中央市场一楼 1872 年的牛肚包摊，柜台点单、站着吃，5 分钟搞定。', price: '€' },
    { id: 'f_mario', key: 'mercato_centrale', city: 'florence', name: 'Trattoria Mario', note: '只做午市、拼桌、现金，菜单写在小黑板上。最地道的佛罗伦萨家常菜。', price: '€' },
    { id: 'f_santospirito', key: 'ponte_vecchio', city: 'florence', name: 'Osteria Santo Spirito', note: '过河后的广场边上，招牌是松露芝士焗饭，分量很大。', price: '€€' },
    { id: 'f_vivoli', key: 'santa_croce', city: 'florence', name: 'Vivoli', note: '1930 年的冰淇淋老店，本地人比游客多。', price: '€' },
    { id: 'f_gilli', key: 'signoria', city: 'florence', name: 'Caffè Gilli', note: '共和广场上的百年咖啡厅，有座位可以坐下来歇脚。', price: '€€' },
    { id: 'f_testiere', key: 'san_marco', city: 'venice', name: 'Osteria alle Testiere', note: '只有 9 张桌的海鲜小馆，当天菜单看鱼市。必须提前订位。', price: '€€€' },
    { id: 'f_madonna', key: 'rialto', city: 'venice', name: 'Trattoria alla Madonna', note: '1954 年开的威尼斯老店，菜单有图，服务员很习惯游客。', price: '€€' },
    { id: 'f_domori', key: 'rialto', city: 'venice', name: 'Cantina Do Mori', note: '1472 年营业至今的 bacaro，站着喝一杯 ombra + 一块 cicchetto。', price: '€' },
    { id: 'f_dalmoro', key: 'san_marco', city: 'venice', name: 'Dal Moro\'s', note: '现炒外卖意面，盒装带走坐在运河边吃，€8 左右。', price: '€' },
    { id: 'f_luini', key: 'duomo_mi', city: 'milan', name: 'Luini Panzerotti', note: '大教堂旁 1888 年的炸馅饼店，指一下柜台就能买，€3 一个。', price: '€' },
    { id: 'f_marchesi', key: 'galleria', city: 'milan', name: 'Marchesi 1824', note: '拱廊二楼的百年甜点店，坐下来喝咖啡配一块 panettone。', price: '€€' },
    { id: 'f_camparino', key: 'galleria', city: 'milan', name: 'Camparino in Galleria', note: '拱廊入口的酒吧，站着喝一杯 Negroni sbagliato 配小食。', price: '€€' },
    { id: 'f_milanese', key: 'navigli', city: 'milan', name: 'Trattoria Milanese', note: '1933 年的米兰家常菜，risotto alla milanese 和 ossobuco 是招牌。', price: '€€' },
    { id: 'f_princi', key: 'montenapoleone', city: 'milan', name: 'Princi', note: '面包店 + 简餐，柜台自选，购物间隙最省时间的一顿。', price: '€' }
  ];

  /* ---------------- 购物 / 街区区块 ---------------- */
  const areas = [
    { id: 'a_moda', city: 'milan', name: '黄金四边形', center: [45.4685, 9.1948], radius: 330, color: '#2B4E82', desc: 'Via Monte Napoleone、Via della Spiga、Via Sant\'Andrea、Via Manzoni 围出的四边形，全球奢侈品牌旗舰店最密集的街区。退税柜台多，单笔 €154.94 起可办。' },
    { id: 'a_tornabuoni', city: 'florence', name: '托纳布奥尼街', center: [43.7708, 11.2508], radius: 200, color: '#9A6B24', desc: '佛罗伦萨的奢侈品街，从老桥北端一直通到新圣母广场，两侧是文艺复兴宫殿改的旗舰店。' },
    { id: 'a_corso', city: 'rome', name: '科尔索大街', center: [41.9058, 12.4792], radius: 260, color: '#A8392B', desc: '罗马老城的主轴，从人民广场到威尼斯广场，平价品牌和本地小店混在一起，逛起来不累。' }
  ];

  /* ---------------- 城际交通 ---------------- */
  const legs = [
    {
      id: 'l_fco_termini', from: 'fco', to: 'termini', mode: 'Leonardo Express', dur: '32 分钟', km: 32, day: 1,
      path: [[41.8003, 12.2389], [41.8180, 12.3100], [41.8560, 12.4300], [41.8720, 12.4660], [41.8850, 12.4920], [41.9010, 12.5017]],
      note: '机场每 15 分钟一班，直达不换乘，€14。'
    },
    {
      id: 'l_termini_smn', from: 'termini', to: 'smn', mode: 'Frecciarossa 高铁', dur: '1 小时 35 分', km: 274, day: 6,
      path: [[41.9010, 12.5017], [41.9106, 12.5290], [42.1500, 12.4500], [42.4600, 12.3860], [42.7200, 12.1100], [43.0100, 11.9500], [43.3000, 11.8500], [43.4650, 11.8800], [43.6500, 11.5000], [43.7764, 11.2479]],
      note: 'Frecciarossa 直达，二等座早鸟 €19.9 起。Italo 也走这条线。'
    },
    {
      id: 'l_smn_pisa', from: 'smn', to: 'pisa_centrale', mode: 'Regionale 区域火车', dur: '50–60 分钟', km: 80, day: 8,
      path: [[43.7764, 11.2479], [43.7400, 11.1500], [43.7190, 10.9460], [43.6800, 10.6500], [43.7166, 10.3985]],
      note: '无需订座，车站自助机买票，上车前记得打卡（convalidare）。'
    },
    {
      id: 'l_smn_siena', from: 'smn', to: 'siena_train', mode: 'Regionale / 转巴士', dur: '1 小时 30 分–2 小时', km: 75, day: 9,
      path: [[43.7764, 11.2479], [43.7300, 11.1500], [43.7190, 10.9460], [43.6000, 11.1000], [43.4500, 11.2000], [43.3187, 11.3308]],
      note: '多为 Empoli 换乘；也可坐直达巴士（Rapida）约 1 小时 15 分。'
    },
    {
      id: 'l_smn_sl', from: 'smn', to: 'sl', mode: 'Frecciarossa 高铁', dur: '2 小时 05 分', km: 258, day: 10,
      path: [[43.7764, 11.2479], [44.0500, 11.3000], [44.2000, 11.3500], [44.5060, 11.3431], [44.7000, 11.5000], [44.8380, 11.6190], [45.0500, 11.7000], [45.3000, 11.8000], [45.4170, 11.8790], [45.4830, 12.2320], [45.4410, 12.3208]],
      note: '经博洛尼亚、帕多瓦。注意终点是 Venezia S. Lucia，不是 Mestre。'
    },
    {
      id: 'l_sl_centrale', from: 'sl', to: 'centrale', mode: 'Frecciarossa 高铁', dur: '2 小时 25 分', km: 267, day: 12,
      path: [[45.4410, 12.3208], [45.4830, 12.2320], [45.4170, 11.8790], [45.4300, 11.5000], [45.4290, 10.9820], [45.5000, 10.6000], [45.5320, 10.2130], [45.6000, 9.9000], [45.5500, 9.5000], [45.4859, 9.2043]],
      note: '经维罗纳、布雷西亚。米兰中央车站下。'
    },
    {
      id: 'l_cadorna_como', from: 'cadorna', to: 'como_lago', mode: 'Trenord 区域火车', dur: '约 1 小时', km: 47, day: 14,
      path: [[45.4684, 9.1755], [45.5030, 9.1530], [45.6080, 9.0360], [45.6950, 9.0560], [45.7700, 9.0700], [45.8141, 9.0841]],
      note: 'Cadorna 发车，直达湖滨的 Como Nord Lago 站，约每 30 分钟一班；酒店在 M1 上，比去中央车站换车省事。'
    },
    {
      id: 'l_cadorna_mxp', from: 'cadorna', to: 'mxp', mode: 'Malpensa Express', dur: '43 分钟', km: 49, day: 16,
      path: [[45.4685, 9.1750], [45.5100, 9.1400], [45.6250, 9.0350], [45.6100, 8.8500], [45.6306, 8.7281]],
      note: 'Cadorna 直达 T1，€13；从中央车站坐大巴约 50 分钟。'
    }
  ];

  /* ---------------- 市内交通线路 ---------------- */
  const transit = [
    {
      id: 't_metro_a', city: 'rome', name: '地铁 A 线（红）', color: '#C8392B', dash: false,
      path: [[41.9095, 12.4586], [41.9127, 12.4749], [41.9067, 12.4849], [41.9037, 12.4889], [41.9025, 12.4957], [41.9010, 12.5017], [41.8945, 12.5062], [41.8855, 12.5090]],
      stations: ['Ottaviano', 'Flaminio', 'Spagna', 'Barberini', 'Repubblica', 'Termini', 'Vittorio E.', 'S. Giovanni'],
      note: '罗马唯一贯穿老城的地铁，梵蒂冈 / 西班牙广场 / Termini 都在线上。'
    },
    {
      id: 't_metro_b', city: 'rome', name: '地铁 B 线（蓝）', color: '#1F5C8F', dash: false,
      path: [[41.9106, 12.5290], [41.9010, 12.5017], [41.8900, 12.4930], [41.8896, 12.4924], [41.8843, 12.4816], [41.8760, 12.4790]],
      stations: ['Tiburtina', 'Termini', 'Cavour', 'Colosseo', 'Circo Massimo', 'Piramide'],
      note: '斗兽场站出来就是斗兽场，是全程最方便的一站。'
    },
    {
      id: 't_metro_m1', city: 'milan', name: '地铁 M1（红）', color: '#D4382C', dash: false,
      path: [[45.4642, 9.1900], [45.4655, 9.1860], [45.4680, 9.1800], [45.4685, 9.1750], [45.4645, 9.1700], [45.4600, 9.1850]],
      stations: ['Duomo', 'Cordusio', 'Cairoli', 'Cadorna', 'Conciliazione', 'S. Babila'],
      note: '大教堂—斯福尔扎城堡—Cadorna（去机场）一条线。'
    },
    {
      id: 't_metro_m3', city: 'milan', name: '地铁 M3（黄）', color: '#C9A227', dash: false,
      path: [[45.4859, 9.2043], [45.4800, 9.1990], [45.4760, 9.1950], [45.4710, 9.1920], [45.4642, 9.1900]],
      stations: ['Centrale', 'Repubblica', 'Turati', 'Montenapoleone', 'Duomo'],
      note: '中央车站到米兰大教堂的直达线，也经过蒙特拿破仑购物街。'
    },
    {
      id: 't_metro_m2', city: 'milan', name: '地铁 M2（绿）', color: '#2E8B57', dash: false,
      path: [[45.4859, 9.2043], [45.4830, 9.1900], [45.4800, 9.1855], [45.4780, 9.1820], [45.4720, 9.1790], [45.4685, 9.1750]],
      stations: ['Centrale', 'Gioia', 'Garibaldi', 'Moscova', 'Lanza', 'Cadorna'],
      note: '中央车站 ↔ Cadorna 直达，去马尔彭萨机场走这条。'
    },
    {
      id: 't_vap_1', city: 'venice', name: '水上巴士 1 线（大运河）', color: '#17656F', dash: false,
      path: [[45.4380, 12.3223], [45.4387, 12.3280], [45.4390, 12.3339], [45.4375, 12.3350], [45.4355, 12.3400], [45.4330, 12.3450], [45.4290, 12.3390], [45.4320, 12.3340]],
      stations: ['Ferrovia', 'Riva de Biasio', 'S. Marcuola', 'Rialto', 'S. Silvestro', 'S. Marco'],
      note: '沿大运河每一站都停的慢船，风景最好，坐全程约 40 分钟。'
    },
    {
      id: 't_vap_12', city: 'venice', name: '水上巴士 12 线（外岛）', color: '#1D8A93', dash: true,
      path: [[45.4436, 12.3380], [45.4520, 12.3480], [45.4560, 12.3530], [45.4600, 12.3500], [45.4855, 12.4180], [45.4845, 12.4160], [45.4760, 12.4260]],
      stations: ['F.te Nove', 'Murano', 'Burano'],
      note: '去玻璃岛、彩色岛的唯一公交线，班次约 30–60 分钟一班。'
    },
    {
      id: 't_tram_t2', city: 'florence', name: 'T2 电车（机场线）', color: '#B23A2E', dash: true,
      path: [[43.7764, 11.2479], [43.7800, 11.2300], [43.7870, 11.2050], [43.7950, 11.1900], [43.8100, 11.1900]],
      stations: ['S.M.N.', 'Guidoni', 'Novoli', 'Peretola 机场'],
      note: '只在去机场时用得上；老城内全部步行，不需要交通票。'
    }
  ];

  /* ---------------- 16 天 ---------------- */
  /* 16 天日程
     stops = 高精力版（完整）；lite = 低精力版（只走核心，省略的点在卡片里列为"体力好可加"）
     规则：需要预约的门票、火车班次两个版本完全相同，只在免预约的点上做取舍；交通全程公共交通，不打车 */
  const days = [
    {
      n: 1, city: 'rome', title: '抵达罗马 · 老城初走',
      sub: '05:30 落地 FCO → 酒店放行李 → 西班牙广场 → 许愿池 → 万神殿 → 纳沃纳',
      liteSub: 'FCO 机场 → Leonardo Express → Termini → 地铁 A 线回酒店，早点休息',
      stops: ['fco', 'termini', 'spagna', 'trevi', 'pantheon', 'navona'],
      legs: ['l_fco_termini'],
      stay: '罗马', note: '【2026-12-11 修正】出关 1 小时是常态，05:30 落地接 06:40 的 Leonardo Express 只有 10 分钟缓冲，太紧。现在按 **07:10 那班**排（每 30 分钟一班），07:50 到 Termini 转地铁 A 线，08:30 出门正好。出关特别顺利仍可赶 06:40，但不把它当计划。', food: ['f_bonci']
    },
    {
      n: 2, city: 'rome', title: '梵蒂冈一整天 · 到圣天使城堡',
      sub: '梵蒂冈博物馆 → 西斯廷礼拜堂 → 圣彼得大教堂 → 圣天使城堡',
      liteSub: '梵蒂冈博物馆 → 西斯廷礼拜堂 → 圣彼得大教堂（不登穹顶）',
      stops: ['vatican_museums', 'sanpietro', 'castel_sant_angelo'],
      lite: ['vatican_museums', 'sanpietro', 'castel_sant_angelo'],
      stay: '罗马', note: '【2026-12-10 对调】梵蒂冈从周三挪到 1/19 周二，这样完全避开 1/20 的教皇接见，上午圣彼得也正常开。08:30 出门（A 线 Cornelia → Cipro 3 站）→ 09:00 梵蒂冈博物馆（约 4 小时，西斯廷在路线末尾）→ 13:00 午饭 → 13:45 圣彼得大教堂（安检 30–60 分钟，登穹顶另买票现场买）→ 15:25 教堂礼品店 → 15:50 梵蒂冈邮局 → 16:10 humilis 梵蒂冈店（Via della Conciliazione 49）→ 16:35 圣天使城堡 → 18:05 回酒店。', food: ['f_bonci']
    },
    {
      n: 3, city: 'rome', title: '古罗马一整天 · 斗兽场到卡比托利欧', liteTitle: '古罗马 · 斗兽场与卡比托利欧',
      sub: '斗兽场 → 古罗马广场 → 帕拉蒂尼山 → 真理之口 → 马西莫斯竞技场 → 卡比托利欧博物馆',
      liteSub: '斗兽场 → 古罗马广场 → 真理之口 → 卡比托利欧',
      stops: ['colosseo', 'foro', 'palatino', 'bocca_verita', 'circus_maximus', 'campidoglio'],
      lite: ['colosseo', 'foro', 'bocca_verita', 'campidoglio'],
      stay: '罗马', note: '【2026-12-10 对调】斗兽场落在 1/20 周三。订 9:00 场，联票 24 小时有效，古罗马广场和帕拉蒂尼山用同一张票。去程 A 线到 Termini 换 B 线到 Colosseo。09:00 斗兽场 → 10:50 古罗马广场 → 12:30 午饭 → 13:15 帕拉蒂尼山 → 14:25 真理之口 → 15:10 逛店 → 15:25 马西莫斯竞技场 → 15:50 步行上山 → 16:05 卡比托利欧博物馆（1 小时 50 分，6–25 岁非居民 €9.50，现场买）→ 18:05 下山 → 18:30 Gelateria Fassi → 19:20 晚饭。', food: []
    },
    {
      n: 4, city: 'rome', title: '博尔盖塞 · 苹丘 · 人民广场', liteTitle: '博尔盖塞 · 公园 · 人民广场',
      sub: '博尔盖塞美术馆 → 博尔盖塞公园 → 苹丘平台 → 人民广场 → 人民圣母堂 → 圣天使桥 → Via dei Coronari',
      liteSub: '博尔盖塞美术馆 → 公园 → 人民广场 → 圣天使桥',
      stops: ['borghese', 'borghese_park', 'piazza_popolo', 'santa_maria_popolo', 'via_coronari'],
      lite: ['borghese', 'borghese_park', 'piazza_popolo'],
      stay: '罗马', note: '【2026-12-10 加内容】原来这天只有博尔盖塞，半天就完。现在补上公园到人民广场这一条下坡线：09:00 博尔盖塞（限时 2 小时，周四开）→ 11:05 美术馆书店 → 11:30 公园 → 12:35 午饭 → 13:20 苹丘平台（Pincio，看罗马全景）→ 13:45 人民广场 → 14:20 人民圣母堂（卡拉瓦乔两幅，免费，投币开灯 €1）→ 15:10 圣天使桥 + 台伯河（40 分钟）→ 15:55 Via dei Coronari 古董街（45 分钟，古董店 15:30 后才开得齐，桥头就是街口）→ 16:45 从 Lepanto 坐 A 线回酒店。去程 A 线 Cornelia → Spagna 7 站。', food: ['f_giolitti', 'f_santeustachio', 'f_armando']
    },
    {
      n: 5, city: 'rome', title: '鲜花广场 · 卡拉卡拉 · 拉特朗 · 国家博物馆', liteTitle: '鲜花广场 · 卡拉卡拉浴场',
      sub: '鲜花广场早市 → 卡拉卡拉浴场 → 圣若望拉特朗大殿 → 罗马国家博物馆（马西莫宫）',
      liteSub: '鲜花广场早市 → 卡拉卡拉浴场 → 马西莫宫',
      stops: ['campo_fiori', 'terme_caracalla', 'san_giovanni_laterano', 'palazzo_massimo'],
      lite: ['campo_fiori', 'terme_caracalla', 'palazzo_massimo'],
      stay: '罗马', note: '【2026-12-13 大改】犹太区和 Trastevere 整段去掉（不想晚上在街区里走）。改成三个馆，按地理位置串成一条线：09:00 鲜花广场早市（40 分钟）→ 10:20 卡拉卡拉浴场（1.5 小时；周一闭馆、冬季 16:30 前就停止入场，所以必须放上午）→ 12:40 B 线 Circo Massimo → Colosseo → 13:10 圣若望拉特朗大殿（免费，45 分钟）→ 14:30 罗马国家博物馆·马西莫宫（2 小时，就在 Termini 站旁，19:00 才关，放最后最灵活）→ 16:35 A 线回酒店。', food: ['f_roscioli', 'f_daenzo']
    },
    {
      n: 6, city: 'florence', title: '高铁去佛罗伦萨 · 老城初走', liteTitle: '高铁去佛罗伦萨 · 老城',
      sub: '09:30 发车 → 11:11 到 → 老桥逛店（先排画猫老爷爷）→ 圣母百花外观 + 洗礼堂 → 乔托钟楼',
      liteSub: '09:30 发车 → 11:11 到 → 老桥 → 圣母百花 → 钟楼',
      stops: ['smn', 'duomo_fi', 'campanile', 'ponte_vecchio'],
      lite: ['smn', 'duomo_fi', 'ponte_vecchio'],
      legs: ['l_termini_smn'],
      stay: '佛罗伦萨', note: '【2026-12-10 调整】换城日不排任何需要预约时段的项目——火车晚点是常态。所以这天的圣母百花只逛外观和洗礼堂，**登穹顶挪到 1/24**（那天下午 15:45 的时段）。乔托钟楼不用时段，凭 Brunelleschi Pass 直接上，放在今天。动线：11:11 到站 → 11:30 酒店寄行李 → 12:00 午饭 → 12:50 先过老桥 → 13:20 画猫的老爷爷（约 13:00 开摊，早到号最小）→ 13:45 Fallaci → 14:10 Favilli → 14:50 圣母百花外观 + 洗礼堂（现场票）→ 15:40 乔托钟楼（414 级，现场票）→ 16:35 回酒店。', food: ['f_antico', 'f_vivoli']
    },
    {
      n: 7, city: 'florence', title: '乌菲兹 · 领主广场 · 登穹顶', liteTitle: '艺术日：乌菲兹 · 下午休息',
      sub: '乌菲兹（早场）→ 领主广场 → 旧宫 → 圣十字 → 登穹顶（15:45 场）',
      liteSub: '乌菲兹（早场）→ 过老桥午饭 → 下午回酒店休息',
      stops: ['uffizi', 'signoria', 'vecchio', 'santa_croce', 'duomo_fi'],
      lite: ['uffizi', 'signoria', 'vecchio', 'duomo_fi'],
      stay: '佛罗伦萨', note: '【2026-12-10 调整】穹顶从换城日挪到这天。乌菲兹订 8:15 第一场（3 小时），出来领主广场、旧宫、圣十字一路往东，15:10 回大教堂，**15:45 登穹顶**（周一至周六全天可上；周日 12:30 后才开，今天周日，15:45 没问题）。463 级台阶无电梯，上下约 1 小时。下来在 SMN 香水收尾，17:30 回酒店。', food: ['f_santospirito']
    },
    {
      n: 8, city: 'florence', title: '中央市场 · 米开朗基罗广场看日落', liteTitle: '中央市场 · 河对岸',
      sub: '中央市场早午饭 → 圣洛伦佐街区 → 下午河对岸 → 傍晚米开朗基罗广场看日落',
      liteSub: '中央市场 → 下午河对岸 → 傍晚米开朗基罗广场',
      stops: ['mercato_centrale', 'oltrarno', 'san_miniato', 'michelangelo'],
      lite: ['mercato_centrale', 'oltrarno', 'michelangelo'],
      stay: '佛罗伦萨', note: '【2026-12-11 修正】周一乌菲兹、学院、皮蒂宫全闭，所以上午用市场补上：09:15 中央市场（一楼买二楼吃）→ 10:40 圣洛伦佐街区 → **11:15 Trattoria Zà Zà 午饭**（就在市场对面，11:00 刚开门不排队，饭点能排一小时）。12:20 回酒店休息。**下午才出门**，而且顺序改了：原来 17:30 才到圣米尼亚托，但教堂周一到周六 **15:00–18:00** 就关（周日 15:00–17:30），根本来不及。现在先教堂后观景台，再把出门提前到 14:45：14:45 过河 → 15:15 河对岸区（30 分钟）→ 16:15 圣米尼亚托（30 分钟，关门前先进去）→ 17:00 米开朗基罗广场等日落（1 月约 17:15）→ 17:55 坐 12 / 13 路下山。', food: []
    },
    {
      n: 9, city: 'florence', title: '学院美术馆 · 皮蒂宫 · 波波里', liteTitle: '学院美术馆 · 皮蒂宫',
      sub: '学院美术馆（大卫）→ 顺路逛三家小店 → 皮蒂宫 → 波波里花园',
      liteSub: '学院美术馆（早场）→ 皮蒂宫 → 波波里花园 → 下午回酒店',
      stops: ['accademia', 'pitti', 'boboli'],
      lite: ['accademia', 'pitti', 'boboli'],
      stay: '佛罗伦萨', note: '【2026-12-05】学院美术馆订 8:15 场（周二开馆），看完沿 Via Ricasoli 往北顺路三家小店：Altrimondi（925 银饰）、美第奇礼拜堂商店（冰箱贴备选）、圣母领报大殿旁的饰品摊，每家留 20 分钟。然后过河到皮蒂宫和波波里花园——这两处含在乌菲兹的 PassePartout 5 天票里（1/24 起算，到 1/28 有效），不用另买。', food: ['f_mario', 'f_vivoli']
    },
    {
      n: 10, city: 'venice', title: '高铁去威尼斯 · 大运河到圣马可',
      sub: '09:20 发车 → 11:30 到 S. Lucia → 酒店放行李 → 2 线沿大运河到里亚托 → 圣马可广场（大教堂只看外观）→ 沉船书店 → 总督宫外观 → 叹息桥',
      liteSub: '09:20 发车 → 11:30 到 S. Lucia → 酒店放行李 → 2 线直达圣马可广场 → 里亚托 → 叹息桥',
      stops: ['sl', 'rialto', 'san_marco', 'basilica_sm', 'doge_palace', 'sospiri'],
      lite: ['sl', 'rialto', 'san_marco', 'basilica_sm', 'doge_palace'],
      legs: ['l_smn_sl'],
      stay: '威尼斯', note: '【2026-12-10 狂欢节提醒】1/27–1/29 整段都在威尼斯狂欢节（2027/1/23–2/9）里，这三件事必须提前办：① 水上巴士通票在 Venezia Unica 官网或 App 提前买（48 小时约 €35、72 小时约 €45，以官网为准），别到码头排队；② 圣马可大教堂和总督宫都要提前订好时段票，狂欢节期间现场基本买不到；③ 里亚托、圣马可一带人流比平时大得多，2 线船舱很挤，背包背前面。动线：S. Lucia 出站过宪法桥到 Piazzale Roma，People Mover 一站到 Tronchetto 岛酒店放行李（约 15 分钟），再回 Tronchetto 码头上 2 线沿大运河到里亚托——这一程本身就是游览。高精力版里亚托下船吃午饭、步行 10 分钟到圣马可；低精力版直接坐到 San Marco。大教堂不再现场排队——**2025 年 7 月起改为线上实名时段票**（约 €10），现场不卖，所以挪到 1/28 一起买；这天只看广场和外观（45 分钟），16:00 沉船书店，16:25 看总督宫外观和叹息桥，17:00 从 San Marco 码头坐 2 线回酒店。通票今天中午激活，48 小时够用到 1/29 上午离岛。', food: ['f_domori', 'f_dalmoro']
    },
    {
      n: 11, city: 'venice', title: '总督宫 · 圣马可 · 玻璃岛 · 彩色岛', liteTitle: '总督宫 · 圣马可 · 外岛',
      sub: '09:10 总督宫（开门第一场）→ 11:00 圣马可大教堂 → 穆拉诺玻璃岛 → 布拉诺彩色岛（50 分钟）→ 回主岛 → 傍晚学院桥看日落 → 圣玛格丽特广场吃 cicchetti',
      liteSub: '圣马可 → 总督宫 → 穆拉诺 → 布拉诺 → 学院桥日落',
      stops: ['san_marco', 'basilica_sm', 'doge_palace', 'murano', 'burano', 'accademia_bridge', 'santa_margherita'],
      lite: ['san_marco', 'basilica_sm', 'doge_palace', 'murano', 'burano', 'accademia_bridge'],
      stay: '威尼斯', note: '【2026-12-10 狂欢节提醒】这天继续用前一天激活的水上巴士通票（外岛线也在通票里）。狂欢节期间 12 线比平时更满，尽量坐早班。动线：08:30 出门 → 2 线到圣马可 → **09:10 总督宫**（1.5 小时，开门第一场几乎没人）→ 10:50 走 90 米 → **11:00 圣马可大教堂**（45 分钟；官网写明 09:30 才开门，且必须按预订时段进场）→ 11:55 午饭 → 12:45 3 线去穆拉诺（35 分）→ 逛 1.5 小时 → 12 线到布拉诺（30 分）→ 逛 50 分钟 → 12 线回 Fondamente Nove（40 分）→ 步行到学院桥（17:15）→ 看日落→ 走到圣玛格丽特广场吃晚饭 → 18:15 往回走，18:50 前到酒店。12 线班次 30–60 分钟一班，到 Burano 码头先拍下回程时刻。', food: []
    },
    {
      n: 12, city: 'milan', title: '上午高铁去米兰 · 下午大教堂',
      sub: '12:10 发车 → 14:35 到 Milano Centrale → 酒店放行李 → 大教堂与屋顶 → 埃马努埃莱二世拱廊',
      stops: ['centrale', 'duomo_mi', 'galleria'],
      legs: ['l_sl_centrale'],
      stay: '米兰', note: '早上不再进主岛折返：退房后 People Mover + 步行 15 分钟到 S. Lucia，坐 12:10 的高铁（两个版本同一班车），14:35 到米兰。Centrale 坐 M2 到 Cadorna 换 M1 到 Bisceglie（约 40 分钟）放行李，再坐 M1 直达 Duomo（20 分钟）。大教堂屋顶趁天亮先上，17:45 拱廊走一圈，18:20 步行 15 分钟到 Via Turati 30 的 **Biancolatte** 吃晚饭（早午餐/甜品/晚餐都做，可官网订位），20:10 从 Duomo 坐 M1 回酒店。', food: ['f_luini', 'f_camparino']
    },
    {
      n: 13, city: 'milan', title: '斯福尔扎 · 森皮奥内 · 布雷拉 · 斯卡拉', liteTitle: '斯福尔扎 · 布雷拉 · 斯卡拉',
      sub: '斯福尔扎城堡 → 森皮奥内公园 → 和平门 → 布雷拉美术馆 → 布雷拉区 → 斯卡拉歌剧院博物馆',
      liteSub: '斯福尔扎城堡 → 森皮奥内公园 → 布雷拉 → 斯卡拉',
      stops: ['sforza', 'sempione', 'brera', 'brera_district', 'scala'],
      lite: ['sforza', 'sempione', 'brera', 'scala'],
      stay: '米兰', note: '【2026-12-13 加回斯卡拉】你们要求加回，就加。上午照旧往北走一段：09:00 斯福尔扎城堡（1.5 小时）→ 10:40 穿森皮奥内公园 → 11:10 和平门（Arco della Pace）拍照 → 11:40 折回往东 → 12:20 午饭 → 13:10 布雷拉美术馆（2 小时）→ 15:20 布雷拉区逛店（40 分钟）→ 16:05 步行 8 分钟到斯卡拉 → 16:15 斯卡拉歌剧院博物馆（1 小时，17:00 停止入场，€12）→ 17:20 从 Duomo 坐 M1 回酒店。', food: []
    },
    {
      n: 14, city: 'milan', title: '最后的晚餐 · 运河古董市集', liteTitle: '最后的晚餐 · 运河',
      sub: '07:45 验票 → 08:15 《最后的晚餐》→ 圣玛利亚感恩教堂 → 纳维利古董市集 → 下午自由',
      liteSub: '《最后的晚餐》→ 教堂 → 下午回酒店',
      stops: ['santa_maria_grazie', 'cenacolo', 'navigli'],
      lite: ['santa_maria_grazie', 'cenacolo', 'navigli'],
      stay: '米兰', note: '【2026-12-10 按已购票重排】票是 **08:15 场**，必须 **07:45 到售票处验证件**（提前 30 分钟，迟到作废），所以 07:00 出门。看完壁画 08:30 出来，接着看教堂本体（免费，40 分钟）。09:20 出发去运河区——1/31 正好是 1 月最后一个周日，**Navigli 古董市集 08:30 开**，沿运河逛到 11:20，再走 5 分钟到 **BIVIO 女装店**（Via G. G. Mora 4，每天 11:00–19:30），11:55 午饭在河边。下午自由：想补就回大教堂一带（骸骨教堂周日不开，所以挪到明天），想歇就回酒店。', food: []
    },
    {
      n: 15, city: 'milan', title: '购物 · 退税 · 骸骨教堂', liteTitle: '购物 · 退税',
      sub: 'Corso Buenos Aires → 西太后 → 文艺复兴百货退税 → 圣贝尔纳迪诺骸骨教堂',
      liteSub: '蒙特拿破仑大街 → 文艺复兴百货（顶层办退税）→ 回酒店收拾行李',
      stops: ['corso_buenos_aires', 'san_bernardino'],
      lite: ['corso_buenos_aires'],
      stay: '米兰', note: '【2026-12-10 加骸骨教堂】周一《最后的晚餐》和布雷拉都闭馆，正好留给购物。10:00 M1 到 San Babila → 布宜诺斯艾利斯大道 → **11:55 BIVIO 男女装店（Via Lambro 12）** → 12:30 西太后（Corso Venezia）→ 13:15 午饭 → **14:05 Subdued（Via Borgogna 7）** → 14:35 文艺复兴百货办退税（单店满 €154.94，护照随身）→ 15:25 圣贝尔纳迪诺骸骨教堂（大教堂东南 350 米，**周一开、周日不开**）→ 15:55 回酒店收拾行李。', food: ['f_princi', 'f_marchesi', 'f_milanese']
    },
    {
      n: 16, city: 'milan', title: '返程 · 马尔彭萨机场',
      sub: 'M1 到 Cadorna → Malpensa Express 直达 T1',
      stops: ['cadorna', 'mxp'],
      legs: ['l_cadorna_mxp'],
      stay: '—', note: '起飞前 3.5 小时从酒店出发：M1 到 Cadorna 15 分钟，Malpensa Express 43 分钟直达 T1。国际航班 + 退税盖章，提前 3 小时到机场。', food: []
    }
  ];

  /* ---------------- 城市内每日路线（连线顺序） ---------------- */
  // 每个城市每天的推荐步行/交通顺序，用于绘制带箭头的路线
  /* 每日路径：一天按顺序走过的点。城市 id（'rome' / 'florence' / 'venice' / 'milan'）代表当晚的酒店。
     大部分天是环：酒店 → …… → 酒店。换城日从旧酒店出发、到新酒店收尾；一日游中间夹着往返火车。
     相邻两点是一"段"：两端都是车站且有 legs 的是城际段（地图上画在城际线层），其余画在市内路线层；每段怎么走见下面的 hops。
     低精力版自动只保留 days[].lite 里的景点（车站、酒店保留）；liteMode 是低精力版的一句话交通说明 */
  const routes = {
    rome: [
      { day: 1, stops: ['spagna', 'trevi', 'pantheon', 'navona'], mode: '机场快线 + 地铁 A 线回酒店' },
      { day: 2, stops: ['vatican_museums', 'sanpietro', 'castel_sant_angelo'], mode: '地铁 A 线 Cornelia → Cipro，步行串完，Lepanto 回', liteMode: '地铁 A 线来回 + 步行' },
      { day: 3, stops: ['colosseo', 'foro', 'palatino', 'bocca_verita', 'circus_maximus', 'campidoglio'], mode: '地铁 A→B 线去，步行串完，下山到 Venezia 坐 8 路回', liteMode: '地铁 A→B 线去，步行，B→A 线回' },
      { day: 4, stops: ['borghese', 'borghese_park', 'piazza_popolo', 'santa_maria_popolo', 'via_coronari'], mode: '地铁 A 线 Spagna 去，一路下坡步行到圣天使桥，Lepanto 回', liteMode: '地铁 A 线 Spagna 来回，中间步行' },
      { day: 5, stops: ['campo_fiori', 'terme_caracalla', 'san_giovanni_laterano', 'palazzo_massimo'], mode: 'A 线去鲜花广场，步行到卡拉卡拉，B→A 线串拉特朗和 Termini，A 线回', liteMode: 'A 线去，B→A 线回来' }
    ],
    florence: [
      { day: 6, stops: ['ponte_vecchio', 'duomo_fi', 'campanile'], mode: '地铁 + 高铁 → 酒店放行李 → 先过老桥逛店，再回大教堂，T1 电车回酒店', liteMode: '地铁 + 高铁 → 酒店放行李 → 步行，T1 电车回酒店' },
      { day: 7, stops: ['uffizi', 'signoria', 'vecchio', 'santa_croce', 'duomo_fi'], mode: '步行串完，回大教堂登穹顶，T1 电车回酒店' },
      { day: 8, stops: ['mercato_centrale', 'oltrarno', 'san_miniato', 'michelangelo'], mode: '上午中央市场，下午过河，12 / 13 路公交下山' },
      { day: 9, stops: ['accademia', 'pitti', 'boboli'], mode: '步行去学院美术馆，过河到皮蒂宫，T1 电车回酒店' }
    ],
    venice: [
      { day: 10, stops: ['rialto', 'san_marco', 'sospiri'], mode: '高铁 → People Mover 到酒店 → 水上巴士 2 线沿大运河 → 步行 → 2 线回', liteMode: '高铁 → People Mover 到酒店 → 水上巴士 2 线到圣马可广场 → 2 线回' },
      { day: 11, stops: ['basilica_sm', 'doge_palace', 'murano', 'burano', 'accademia_bridge', 'santa_margherita'], mode: '2 线到圣马可 → 圣马可 + 总督宫 → 3 线 Murano → 12 线 Burano → 回主岛 → 步行学院桥', liteMode: '2 线圣马可 → 3 线 Murano → 12 线 Burano → 回主岛' }
    ],
    milan: [
      { day: 12, stops: ['duomo_mi', 'galleria'], mode: '高铁 → 地铁 M2 + M1 先回酒店放行李 → M1 直达 Duomo 来回' },
      { day: 13, stops: ['sforza', 'sempione', 'brera', 'brera_district', 'scala'], mode: '地铁 M1 去 Cairoli，向北穿公园，步行回 Brera 再到斯卡拉，M1 Duomo 回', liteMode: '地铁 M1 来回 + 步行' },
      { day: 14, stops: ['santa_maria_grazie', 'cenacolo', 'navigli'], mode: 'M1 去 Conciliazione，2 路电车到运河区，M2 Porta Genova 回' },
      { day: 15, stops: ['corso_buenos_aires', 'san_bernardino'], mode: 'M1 到 San Babila，步行沿大道往南，Duomo 一带收尾，M1 回', liteMode: '地铁 M1 来回 + 步行' },
      { day: 16, stops: ['milan', 'cadorna', 'mxp'], mode: '地铁 M1 + Malpensa Express' }
    ]
  };

  /* 每一段怎么走。key = '起点>终点'，用 routes 里的写法（城市 id = 酒店）
     sum：一句话概括；steps：[方式, 说明, 分钟]，方式 = walk 步行 / metro 地铁 / tram 电车 / bus 公交 / train 火车 /
          boat 水上巴士 / mover People Mover / funi 缆车；min：门到门大约几分钟（含走到站、等车）
     alt：差不多的备选；taxi：打车大约几分钟（数字），或一句话（不能打 / 不必打 / 注意事项）
     没写的段按步行估算（直线距离 × 1.3，每分钟 75 米）；城际火车段没写时取 legs 的车型与时长。
     时间是 1 月平日的经验值，地铁、电车按白天班次估，出行前用 Google Maps 实时查一下 */
  const hops = {
    // —— 罗马（酒店在 A 线 Cornelia 站旁）——
    'campo_fiori>terme_caracalla': { sum: '步行 30 分钟，或打车', min: 30,
      steps: [['walk', '沿 Via di S. Teodoro 往南，过 Circo Massimo 一侧', 28], ['walk', '到 Viale delle Terme di Caracalla 52 入口', 2]],
      alt: 'B 线 Colosseo 绕行不顺；直接打车约 10 分钟更省力', taxi: 10 },
    'terme_caracalla>palazzo_massimo': { sum: '地铁 B 线 Circo Massimo → Termini', min: 22,
      steps: [['walk', '步行 8 分到 Circo Massimo 站', 8], ['metro', 'B 线 → Termini，3 站', 7], ['walk', '出站步行 4 分到马西莫宫', 5]],
      alt: '打车约 12 分钟', taxi: 12 },
    'san_giovanni_laterano>palazzo_massimo': { sum: '地铁 A 线 S. Giovanni → Termini', min: 12,
      steps: [['walk', '步行 4 分到 S. Giovanni 站', 4], ['metro', 'A 线 → Termini，2 站', 4], ['walk', '步行 4 分到马西莫宫', 4]],
      alt: '步行 1.8 km 约 25 分钟；打车约 10 分钟', taxi: 10 },
    'doge_palace>murano': { sum: '水上巴士：步行到 Fondamente Nove，12 线到 Murano', min: 45,
      steps: [['walk', '步行 12 分到 Fondamente Nove', 12], ['boat', '12 线 → Murano Colonna，约 30 分', 30]],
      alt: 'San Zaccaria 坐 4.1 / 4.2 线也行，约 35 分钟；先看班次再走', taxi: '水上出租约 15 分钟，价格很贵，不建议' },
    'fco>termini': { sum: 'Leonardo Express 机场快线', min: 45,
      steps: [['walk', '出关后跟 Treni 标志走到机场火车站', 10], ['train', 'Leonardo Express 直达 Termini，中途不停，€14', 32]],
      alt: 'FL1 区域火车（约 €8）到 Trastevere / Ostiense，不进 Termini，再转车不顺路',
      taxi: '可以：机场到城墙内是固定价 €55，酒店在城墙外按表计价，约 40 分钟' },
    'termini>rome': { sum: '地铁 A 线 → Cornelia', min: 30,
      steps: [['metro', 'A 线（方向 Battistini）→ Cornelia，10 站', 18], ['walk', '出站步行到酒店', 5]], taxi: 25 },
    'rome>vatican_museums': { sum: '地铁 A 线 → Cipro + 步行', min: 25,
      steps: [['walk', '步行到 A 线 Cornelia 站', 5], ['metro', 'A 线 → Cipro（Musei Vaticani），3 站', 5], ['walk', '出站步行到博物馆入口', 8]],
      alt: 'Ottaviano 站下（4 站），步行 10 分钟', taxi: 12 },
    'vatican_museums>sanpietro': { sum: '步行，沿梵蒂冈城墙', min: 18,
      steps: [['walk', '出博物馆沿城墙走到圣彼得广场', 18]], taxi: '不必，沿城墙走就到' },
    'sanpietro>rome': { sum: '步行 + 地铁 A 线 Ottaviano → Cornelia', min: 25,
      steps: [['walk', '步行到 A 线 Ottaviano 站', 10], ['metro', 'A 线 → Cornelia，4 站', 7], ['walk', '出站步行到酒店', 5]], taxi: 15 },
    'rome>colosseo': { sum: '地铁 A 线 → Termini 换 B 线', min: 35,
      steps: [['walk', '步行到 A 线 Cornelia 站', 5], ['metro', 'A 线 → Termini，10 站', 18], ['metro', '换 B 线（方向 Laurentina）→ Colosseo，2 站', 7], ['walk', '出站就是斗兽场', 2]],
      alt: 'A 线 Termini 下车后步行 20 分钟', taxi: 25 },
    'colosseo>palatino': { sum: '步行，遗址区内', min: 8, steps: [['walk', '到 Via di San Gregorio 入口，同一张联票', 8]], taxi: '遗址区内，只能步行' },
    'palatino>foro': { sum: '步行下山', min: 10, steps: [['walk', '从帕拉蒂尼山走下古罗马广场', 10]], taxi: '遗址区内，只能步行' },
    'colosseo>foro': { sum: '步行', min: 8, steps: [['walk', '走到帝国大道一侧的古罗马广场入口', 8]], taxi: '太近，不必打车' },
    'foro>altare_patria': { sum: '步行', min: 8, steps: [['walk', '从卡比托利欧一侧出口出来就到', 8]], taxi: '太近，不必打车' },
    'bocca_verita>rome': { sum: '步行 + 地铁 B 线 → Termini 换 A 线', min: 45,
      steps: [['walk', '步行到 B 线 Circo Massimo 站', 8], ['metro', 'B 线 → Termini，3 站', 6], ['metro', '换 A 线 → Cornelia，10 站', 18], ['walk', '出站步行到酒店', 5]], taxi: 25 },
    'altare_patria>rome': { sum: '步行 + 地铁 B 线 → Termini 换 A 线', min: 45,
      steps: [['walk', '沿帝国大道步行到 B 线 Colosseo 站', 12], ['metro', 'B 线 → Termini，2 站', 4], ['metro', '换 A 线 → Cornelia，10 站', 18], ['walk', '出站步行到酒店', 5]],
      alt: 'Piazza Venezia 坐 64 路公交到 Termini，再换 A 线', taxi: 25 },
    'rome>borghese': { sum: '地铁 A 线 → Spagna + 穿公园步行', min: 40,
      steps: [['walk', '步行到 A 线 Cornelia 站', 5], ['metro', 'A 线 → Spagna，7 站', 13], ['walk', '从站内出口上坡，穿过博尔盖塞公园到美术馆', 18]],
      alt: 'Flaminio 站下（6 站），穿公园步行约 20 分钟', taxi: '可以，约 20 分钟，能停在美术馆门口' },
    'borghese>spagna': { sum: '步行，一路下坡', min: 20, steps: [['walk', '穿过公园到 Pincio 平台，沿台阶下到西班牙广场', 20]], taxi: 10 },
    'navona>rome': { sum: '步行过桥 + 地铁 A 线 Lepanto → Cornelia', min: 35,
      steps: [['walk', '过 Ponte Umberto I 桥步行到 A 线 Lepanto 站', 20], ['metro', 'A 线 → Cornelia，5 站', 9], ['walk', '出站步行到酒店', 5]],
      alt: '步行 20 分钟回 A 线 Spagna 站（7 站）', taxi: 20 },
    'pantheon>rome': { sum: '步行 + 地铁 A 线 Spagna → Cornelia', min: 35,
      steps: [['walk', '步行到 A 线 Spagna 站', 15], ['metro', 'A 线 → Cornelia，7 站', 13], ['walk', '出站步行到酒店', 5]], taxi: 20 },
    'rome>campo_fiori': { sum: '地铁 A 线 → Spagna + 步行穿老城', min: 45,
      steps: [['walk', '步行到 A 线 Cornelia 站', 5], ['metro', 'A 线 → Spagna，7 站', 13], ['walk', '穿过老城步行到鲜花广场', 22]],
      alt: 'Lepanto 站下（5 站），过河步行约 25 分钟', taxi: '可以，约 20 分钟；广场是步行区，停在 Corso Vittorio Emanuele 路边' },
    'campo_fiori>trastevere': { sum: '步行过 Ponte Sisto 桥', min: 12, steps: [['walk', '过 Ponte Sisto 桥进特拉斯提弗列', 12]], taxi: '太近，不必打车' },
    'trastevere>rome': { sum: '8 路电车 + FL3 火车 + 地铁 A 线', min: 45,
      steps: [['tram', '8 路电车 → Stazione Trastevere', 10], ['train', 'FL3 区域火车 → Valle Aurelia（约每 15–30 分钟一班，Metrebus 单程票通用）', 12], ['metro', '换 A 线 → Cornelia，2 站', 4], ['walk', '出站步行到酒店', 5]],
      alt: '8 路电车坐到 Largo Argentina，步行约 18 分钟到 A 线 Spagna 站', taxi: 20 },
    'campo_fiori>rome': { sum: '步行到圣天使桥 + 地铁 A 线 Ottaviano → Cornelia', min: 50,
      steps: [['walk', '沿 Via Giulia 步行到圣天使桥', 18], ['walk', '过桥沿 Via Crescenzio 走到 A 线 Ottaviano 站', 15], ['metro', 'A 线 → Cornelia，4 站', 7], ['walk', '出站步行到酒店', 5]],
      alt: '走累了：Corso Vittorio Emanuele 坐 64 路到 Termini 换 A 线，时间差不多', taxi: 18 },

    // —— 换城：罗马 → 佛罗伦萨（酒店在 Fortezza 一带，离 SMN 车站 1 km）——
    'rome>termini': { sum: '地铁 A 线 → Termini（拖行李）', min: 35,
      steps: [['walk', '拖行李步行到 A 线 Cornelia 站', 6], ['metro', 'A 线 → Termini，10 站', 18], ['walk', '站内走到高铁站台，留出找站台的时间', 10]], taxi: '可以，约 25 分钟，拖行李时最省事' },
    'smn>florence': { sum: '步行 1 km', min: 15,
      steps: [['walk', '出站沿 Viale F.lli Rosselli 直走到酒店', 14]], alt: 'T1 电车到 Fortezza 站，再走 5 分钟（拖行李时）', taxi: '可以，车站门口有出租车站，约 5 分钟' },
    'florence>smn': { sum: '步行 1 km', min: 15,
      steps: [['walk', '沿 Viale F.lli Rosselli 步行到车站', 14]], alt: 'Fortezza 站坐 T1 电车到车站', taxi: 5 },
    'florence>duomo_fi': { sum: '步行，经车站穿老城', min: 22,
      steps: [['walk', '经 SMN 车站穿老城步行到大教堂', 22]], alt: 'T1 电车到车站，再步行 10 分钟', taxi: '可以，约 8 分钟；大教堂广场是步行区，停在附近路口' },
    'ponte_vecchio>michelangelo': { sum: '步行上山（台阶）', min: 25,
      steps: [['walk', '过老桥经 San Niccolò，沿台阶上到广场', 25]], alt: '不想爬坡：坐 12 / 13 路公交上山', taxi: 10 },
    'michelangelo>florence': { sum: '12 / 13 路公交下山 + T1 电车', min: 40,
      steps: [['bus', '12 / 13 路公交下山到 SMN 车站', 25], ['tram', 'T1 电车 → Fortezza 站', 5], ['walk', '步行到酒店', 5]], alt: '下山步行回酒店约 45 分钟', taxi: 15 },
    'ponte_vecchio>florence': { sum: '步行到车站 + T1 电车', min: 25,
      steps: [['walk', '步行到 SMN 车站', 15], ['tram', 'T1 电车 → Fortezza 站', 5], ['walk', '步行到酒店', 5]], alt: '直接走回酒店约 30 分钟', taxi: 10 },
    'florence>uffizi': { sum: '步行，经车站、大教堂', min: 28,
      steps: [['walk', '经车站、大教堂步行到乌菲兹', 28]], alt: 'T1 电车到车站，再步行 15 分钟', taxi: '可以，约 10 分钟，停在附近路口' },
    'uffizi>pitti': { sum: '步行过老桥', min: 10, steps: [['walk', '沿河走过老桥到皮蒂宫', 10]], taxi: '太近，不必打车' },
    'pitti>boboli': { sum: '步行', min: 3, steps: [['walk', '皮蒂宫后面就是花园入口', 3]], taxi: '同一处，不必打车' },
    'accademia>pitti': { sum: '步行过河', min: 25,
      steps: [['walk', '沿 Via Ricasoli 往南到 Duomo', 6], ['walk', '穿老城到老桥过河', 14], ['walk', '沿 Via Guicciardini 到皮蒂宫', 5]], alt: '打车约 10 分钟，€10 左右', taxi: 10 },
    'florence>michelangelo': { sum: '12 / 13 路公交上山', min: 35,
      steps: [['walk', '步行到 SMN 车站前的公交站', 12], ['bus', '12 / 13 路 → Piazzale Michelangelo，约 20 分钟', 20]], alt: '打车约 12 分钟，€12 左右；步行上山约 40 分钟', taxi: 12 },
    'michelangelo>san_miniato': { sum: '步行上坡', min: 10,
      steps: [['walk', '沿台阶和坡道上行到圣米尼亚托教堂', 10]], taxi: '太近，不必打车' },
    'san_miniato>oltrarno': { sum: '步行下山过河', min: 25,
      steps: [['walk', '下山经 Via di San Niccolò 到河边', 15], ['walk', '过 Ponte alle Grazie 进 Oltrarno', 10]], taxi: '太近，不必打车' },
    'oltrarno>florence': { sum: '步行到车站 + T1 电车', min: 35,
      steps: [['walk', '穿过 Santo Spirito 走到河边', 10], ['walk', '过老桥往 SMN 车站走', 15], ['tram', 'T1 电车 → Fortezza 站', 5], ['walk', '步行到酒店', 5]], alt: '直接走回酒店约 35 分钟', taxi: 15 },
    'boboli>florence': { sum: '步行到车站 + T1 电车', min: 35,
      steps: [['walk', '过河步行到 SMN 车站', 25], ['tram', 'T1 电车 → Fortezza 站', 5], ['walk', '步行到酒店', 5]], taxi: 12 },
    'uffizi>florence': { sum: '步行到车站 + T1 电车', min: 28,
      steps: [['walk', '步行到 SMN 车站', 18], ['tram', 'T1 电车 → Fortezza 站', 5], ['walk', '步行到酒店', 5]], alt: '直接走回酒店约 30 分钟', taxi: 10 },
    'florence>accademia': { sum: '步行，经 Piazza dell\'Indipendenza', min: 20,
      steps: [['walk', '往东南经 Piazza dell\'Indipendenza 步行到学院美术馆', 20]], taxi: 8 },
    'santa_croce>florence': { sum: '步行穿老城', min: 32,
      steps: [['walk', '穿老城步行回酒店', 32]], alt: '走到 SMN 车站坐 T1 电车到 Fortezza，时间差不多', taxi: 12 },
    'mercato_centrale>florence': { sum: '步行', min: 12, steps: [['walk', '步行回酒店', 12]], taxi: 6 },
    'pisa_centrale>miracoli': { sum: '步行，或 LAM Rossa 公交', min: 22,
      steps: [['walk', '沿 Corso Italia 过阿诺河一路往北', 22]], alt: 'LAM Rossa（红线）公交，约 10 分钟', taxi: 7 },
    'duomo_pisa>pisa_centrale': { sum: '步行，或 LAM Rossa 公交', min: 22,
      steps: [['walk', '原路往南走回车站', 22]], alt: 'LAM Rossa（红线）公交，约 10 分钟', taxi: 7 },
    'miracoli>torre_pisa': { sum: '步行', min: 2, steps: [['walk', '同一片草坪', 2]], taxi: '同一处，不必打车' },
    'torre_pisa>duomo_pisa': { sum: '步行', min: 2, steps: [['walk', '斜塔旁边就是大教堂', 2]], taxi: '同一处，不必打车' },

    // —— 换城：佛罗伦萨 → 威尼斯（酒店在 Tronchetto 岛，People Mover 一站到 Piazzale Roma）——
    'termini>spagna': { sum: '地铁 A 线', min: 12,
      steps: [['walk', '走到 Termini 地铁站', 3], ['metro', 'A 线 → Spagna，5 站', 8]], taxi: '约 10 分钟，€10 起' },
    'accademia>michelangelo': { sum: '步行 + 上山', min: 35,
      steps: [['walk', '沿 Via Ricasoli 往南到河边', 10], ['walk', '过河后上山（坡道 + 台阶）', 25]], taxi: '约 10 分钟，€12 起' },
    'centrale>duomo_mi': { sum: '地铁 M3 直达', min: 12,
      steps: [['walk', '站内走到 M3 站台', 4], ['metro', 'M3 → Duomo，4 站', 8]], taxi: '约 12 分钟，€12 起' },
    'cenacolo>navigli': { sum: '步行 + 电车 2 路', min: 28,
      steps: [['walk', '走到 Corso Magenta 电车站', 5], ['tram', '2 路电车 → Porta Genova', 18], ['walk', '步行到运河区', 5]], taxi: '约 10 分钟，€10 起' },
    'sl>venice': { sum: '步行过桥 + People Mover', min: 15,
      steps: [['walk', '出站过宪法桥到 Piazzale Roma', 8], ['mover', 'People Mover → Tronchetto，1 站，€1.50', 3], ['walk', '步行到酒店', 3]],
      taxi: '主岛没有出租车；水上出租可以直达，约 €60 起' },
    'venice>sl': { sum: 'People Mover + 步行过桥', min: 15,
      steps: [['walk', '步行到 People Mover 站', 3], ['mover', 'People Mover → Piazzale Roma', 3], ['walk', '过宪法桥到 S. Lucia 车站', 8]],
      taxi: '主岛没有出租车；水上出租约 €60 起' },
    'venice>rialto': { sum: '水上巴士 2 线，沿大运河', min: 30,
      steps: [['walk', '步行到 Tronchetto 码头', 3], ['boat', '水上巴士 2 线 → Rialto，沿大运河', 25]],
      alt: 'Piazzale Roma 坐 1 线，站站停，约 35 分钟', taxi: '水上出租约 15 分钟，€70 起；主岛没有陆地出租车' },
    'rialto>san_marco': { sum: '步行穿小巷', min: 12, steps: [['walk', '跟着 Per S. Marco 的黄色指示牌走', 12]], taxi: '主岛没有出租车' },
    'san_marco>basilica_sm': { sum: '步行', min: 1, steps: [['walk', '广场东头就是大教堂', 1]], taxi: '主岛没有出租车' },
    'basilica_sm>sospiri': { sum: '步行', min: 3, steps: [['walk', '绕过总督宫走到海边', 3]], taxi: '主岛没有出租车' },
    'sospiri>venice': { sum: '水上巴士 2 线回 Tronchetto', min: 45,
      steps: [['walk', '步行到 San Zaccaria / San Marco 码头', 3], ['boat', '水上巴士 2 线 → Tronchetto', 35], ['walk', '步行到酒店', 3]],
      alt: 'San Zaccaria 坐 1 线到 Piazzale Roma，再坐 People Mover，慢一些', taxi: '水上出租约 20 分钟，€80 起' },
    'venice>san_marco': { sum: '水上巴士 2 线直达', min: 45,
      steps: [['walk', '步行到 Tronchetto 码头', 3], ['boat', '水上巴士 2 线 → San Marco，沿大运河', 40]], taxi: '水上出租约 20 分钟，€80 起' },
    'venice>murano': { sum: 'People Mover + 水上巴士', min: 40,
      steps: [['mover', 'People Mover → Piazzale Roma', 3], ['boat', '水上巴士 3 / 4.1 / 4.2 线 → Murano（以码头时刻表为准）', 30]], taxi: '水上出租约 20 分钟，€80 起' },
    'murano>burano': { sum: '水上巴士 12 线', min: 40,
      steps: [['walk', '走到 Murano Faro 码头', 5], ['boat', '12 线 → Burano，班次稀，先拍下时刻表', 35]], taxi: '水上出租约 20 分钟，€80 起' },
    'burano>santa_margherita': { sum: '12 线 + 环岛线 + 步行', min: 85,
      steps: [['boat', '12 线 → Fondamente Nove', 45], ['boat', '换 4.1 / 5.1 环岛线 → Piazzale Roma', 25], ['walk', '步行到圣玛格丽特广场', 10]],
      alt: 'Fondamente Nove 下船后步行约 30 分钟穿过主岛', taxi: '水上出租约 35 分钟，€100 起' },
    'santa_margherita>venice': { sum: '步行 + People Mover', min: 18,
      steps: [['walk', '步行到 Piazzale Roma', 10], ['mover', 'People Mover → Tronchetto', 3], ['walk', '步行到酒店', 3]], taxi: '主岛没有出租车' },
    'venice>burano': { sum: 'People Mover + 环岛线 + 12 线', min: 80,
      steps: [['mover', 'People Mover → Piazzale Roma', 3], ['boat', '4.2 / 5.2 环岛线 → Fondamente Nove', 25], ['boat', '换 12 线 → Burano', 45]], taxi: '水上出租约 35 分钟，€100 起' },
    'burano>venice': { sum: '12 线 + 环岛线 + People Mover', min: 80,
      steps: [['boat', '12 线 → Fondamente Nove', 45], ['boat', '换 4.1 / 5.1 环岛线 → Piazzale Roma', 25], ['mover', 'People Mover → Tronchetto', 3]], taxi: '水上出租约 35 分钟，€100 起' },
    'burano>accademia_bridge': { sum: '12 线 + 步行/1 线', min: 50,
      steps: [['boat', '12 线 → Fondamente Nove', 45], ['walk', '步行到学院桥约 30 分钟，或换 1 线两站', 5]],
      alt: '在 Fondamente Nove 换 1 线到 Accademia 站，下船即桥', taxi: '水上出租约 35 分钟，€100 起' },
    'accademia_bridge>santa_margherita': { sum: '步行', min: 8,
      steps: [['walk', '过桥沿 Dorsoduro 主街往西', 8]], taxi: '主岛没有出租车' },
    'accademia_bridge>venice': { sum: '1 线 + People Mover', min: 45,
      steps: [['walk', '步行到 Accademia 码头', 3], ['boat', '1 线 → Piazzale Roma', 25], ['mover', 'People Mover → Tronchetto', 3]], taxi: '水上出租约 20 分钟，€80 起' },

    // —— 换城：威尼斯 → 米兰（酒店离 M1 Bisceglie 站步行 7 分钟）——
    'centrale>milan': { sum: '地铁 M2 → Cadorna 换 M1', min: 40,
      steps: [['metro', 'M2（绿线）→ Cadorna，5 站', 10], ['metro', '换 M1（红线，方向 Bisceglie）→ Bisceglie，9 站', 15], ['walk', '出站步行到酒店', 7]],
      alt: 'M3 到 Duomo 换 M1，多换一段，时间差不多', taxi: 25 },
    'milan>duomo_mi': { sum: '地铁 M1 → Duomo', min: 30,
      steps: [['walk', '步行到 M1 Bisceglie 站', 7], ['metro', 'M1 → Duomo，12 站', 20]], taxi: 25 },
    'galleria>milan': { sum: '地铁 M1 → Bisceglie', min: 32,
      steps: [['walk', '步行到 M1 Duomo 站', 3], ['metro', 'M1 → Bisceglie，12 站', 20], ['walk', '出站步行到酒店', 7]], taxi: 25 },
    'milan>cenacolo': { sum: '地铁 M1 → Conciliazione + 步行', min: 30,
      steps: [['walk', '步行到 M1 Bisceglie 站', 7], ['metro', 'M1 → Conciliazione，8 站', 14], ['walk', '步行到感恩圣母堂', 6]], alt: 'Cadorna 站下，步行 10 分钟', taxi: 18 },
    'brera>milan': { sum: '地铁 M2 Lanza → Cadorna 换 M1', min: 35,
      steps: [['walk', '步行到 M2 Lanza 站', 6], ['metro', 'M2 → Cadorna，1 站', 2], ['metro', '换 M1 → Bisceglie，9 站', 15], ['walk', '出站步行到酒店', 7]], taxi: 22 },
    'milan>sforza': { sum: '地铁 M1 → Cairoli + 步行', min: 30,
      steps: [['walk', '步行到 M1 Bisceglie 站', 7], ['metro', 'M1 → Cairoli，10 站', 17], ['walk', '出站步行到城堡', 4]], taxi: 20 },
    'sforza>milan': { sum: '地铁 M1 Cairoli → Bisceglie', min: 30,
      steps: [['walk', '步行到 M1 Cairoli 站', 4], ['metro', 'M1 → Bisceglie，10 站', 17], ['walk', '出站步行到酒店', 7]], taxi: 20 },
    'milan>cadorna': { sum: '地铁 M1 → Cadorna', min: 25,
      steps: [['walk', '步行到 M1 Bisceglie 站', 7], ['metro', 'M1 → Cadorna，9 站', 15]], taxi: 18 },
    'cadorna>milan': { sum: '地铁 M1 → Bisceglie', min: 25,
      steps: [['metro', 'M1 → Bisceglie，9 站', 15], ['walk', '出站步行到酒店', 7]], taxi: 18 },
    'como_lago>como_duomo': { sum: '步行', min: 5, steps: [['walk', '出站穿过 Piazza Cavour 到大教堂', 5]], taxi: '太近，不必打车' },
    'como_lago>funicolare': { sum: '步行，沿湖往北', min: 7, steps: [['walk', '出站沿湖边往北走到缆车下站', 7]], taxi: '太近，不必打车' },
    'funicolare>como_lago': { sum: '步行，沿湖往南', min: 7, steps: [['walk', '沿湖边走回 Como Nord Lago 站', 7]], taxi: '太近，不必打车' },
    'como_duomo>funicolare': { sum: '步行', min: 8, steps: [['walk', '沿湖边走到缆车下站', 8]], taxi: '太近，不必打车' },
    'funicolare>brunate': { sum: '缆车上山', min: 10,
      steps: [['funi', '缆车上山，约每 15–30 分钟一班', 7]], taxi: '可以开车上山，约 20 分钟，但缆车更快' },
    'brunate>funicolare': { sum: '缆车下山', min: 10,
      steps: [['funi', '缆车下山', 7]], taxi: '可以开车下山，约 20 分钟' },
    'milan>montenapoleone': { sum: '地铁 M1 → San Babila', min: 32,
      steps: [['walk', '步行到 M1 Bisceglie 站', 7], ['metro', 'M1 → San Babila，13 站', 22], ['walk', '出站步行到蒙特拿破仑大街', 3]], taxi: 25 },
    'corso_buenos_aires>san_bernardino': { sum: '地铁 M1 → Duomo + 步行', min: 25,
      steps: [['walk', '步行到 M1 Porta Venezia 站', 6], ['metro', 'M1 → Duomo，4 站', 8], ['walk', '步行到 Via Verziere 的骸骨教堂', 6]],
      alt: '沿 Corso Buenos Aires 走到底再穿过 Duomo 一带，约 25 分钟', taxi: 12 },
    'rinascente>navigli': { sum: '3 路电车直达运河区', min: 22,
      steps: [['walk', '步行到 Via Torino 电车站', 5], ['tram', '3 路电车 → Porta Ticinese / 运河区', 15]],
      alt: 'M1 Duomo → Cadorna 换 M2 → Porta Genova；或步行约 25 分钟。买得多可先回酒店放东西', taxi: 12 },
    'navigli>milan': { sum: '地铁 M2 Porta Genova → Cadorna 换 M1', min: 38,
      steps: [['walk', '步行到 M2 Porta Genova 站', 5], ['metro', 'M2 → Cadorna，3 站', 6], ['metro', '换 M1 → Bisceglie，9 站', 15], ['walk', '出站步行到酒店', 7]], taxi: 20 },
    'rinascente>milan': { sum: '地铁 M1 Duomo → Bisceglie', min: 30,
      steps: [['walk', '步行到 M1 Duomo 站', 2], ['metro', 'M1 → Bisceglie，12 站', 20], ['walk', '出站步行到酒店', 7]], taxi: 25 },
    'cadorna>mxp': { sum: 'Malpensa Express 直达 T1', min: 50,
      steps: [['train', 'Malpensa Express → Malpensa T1，€13', 43]], taxi: '可以，约 45 分钟，车费 €100 左右' }
  };

  /* ---------------- 想买的东西（按天整理，来自手写清单） ---------------- */
  const shops = [
    {
      id: 'shop_sanpietro', city: 'rome', day: 2,
      name: '圣彼得大教堂礼品店', coord: [41.9021569, 12.4537105],
      what: '念珠 · 圣水 · 带盒项链', price: '白念珠 €8 · 黑念珠 €5 · 戒指 €5',
      note: '进教堂后沿左侧走到头左转，圆形拱门就是入口。买完在出口可找神父做 blessing。别在外面摊贩买，质量差得多。'
    },
    {
      id: 'shop_post_vatican', city: 'rome', day: 2,
      name: '梵蒂冈邮局', coord: [41.9036, 12.4562],
      what: '千禧年限定邮票', price: '—',
      note: '邮票只有邮局内卖，旁边还有一间礼品店。'
    },
    {
      id: 'shop_bocca_souvenir', city: 'rome', day: 3,
      name: '真理之口周边纪念品摊', coord: [41.88802, 12.48153],
      what: '冰箱贴', price: '€3',
      note: '真理之口旁边还有一座教堂可顺路看。'
    },
    {
      id: 'shop_porta_portese', city: 'rome', day: 1,
      name: 'Porta Portese 跳蚤市场', coord: [41.8840692, 12.4741082],
      what: '冰箱贴 · 杂货', price: '冰箱贴 €1',
      note: '⚠️ 只在周日上午开（约 06:30–14:00）。你在罗马只有一个周日（1/18，落地当天），多半赶不上。'
    },
    {
      id: 'shop_borghese_book', city: 'rome', day: 4,
      name: '博尔盖塞美术馆书店', coord: [41.9141133, 12.4921053],
      what: '立体书', price: '—',
      note: '美术馆出口的书店，立体书是这里的特色。'
    },
    {
      id: 'shop_humilis_rome', city: 'rome', day: 1,
      name: 'humilis（西班牙广场店）', coord: [41.9062, 12.4800],
      what: '鸢尾花手链 · 戒指 · 吊坠', price: '—',
      note: '官网确认地址：Piazza di Spagna, 53 —— 就在台阶旁的购物区里。10:00–19:00，一周七天。最稳时段 11:00–18:00；广场人流大，早或晚略好。'
    },
    {
      id: 'shop_humilis_vatican', city: 'rome', day: 2,
      name: 'humilis（梵蒂冈店）', coord: [41.9028, 12.4638],
      what: '鸢尾花手链 · 戒指 · 吊坠', price: '—',
      note: '官网确认地址：Via della Conciliazione, 49 —— 就在圣彼得广场通往圣天使城堡的那条大道上，D3 的步行线正好穿过，不用绕路。'
    },
    {
      id: 'shop_fallaci', city: 'florence', day: 6,
      name: 'Gioielleria R. Fallaci', coord: [43.7683475, 11.2533287],
      what: '鸢尾花首饰', price: '中等价位',
      note: '老桥 10/R，就在桥面上。清单里"价格比较实惠、有鸢尾花和蕾丝戒指"说的就是这一带。'
    },
    {
      id: 'shop_favilli', city: 'florence', day: 6,
      name: 'Favilli', coord: [43.7735282, 11.2564997],
      what: '鸢尾花 · 蕾丝戒指', price: '偏贵，纯手工',
      note: 'Piazza del Duomo 16/R。家庭工坊，小红书带火的那家。'
    },
    {
      id: 'shop_cat_man', city: 'florence', day: 6,
      name: '画猫的老爷爷（流动摊位）', coord: [43.7680307, 11.2531614],
      what: '手绘小猫', price: '€5–10，只收现金',
      note: '老桥尽头、humilis 边上，晚上 7 点还在。找 Gabriele（+39 338 817 0293）。'
    },
    {
      id: 'shop_smn_perfume', city: 'florence', day: 7,
      name: 'SMN 香水（Santa Maria Novella）', coord: [43.7775719, 11.2474177],
      what: '女王之香', price: '—',
      note: '修道院药房起家的老牌香水，车站附近有店。'
    },
    {
      id: 'shop_annunziata', city: 'florence', day: 9,
      name: '圣母领报大殿旁饰品小店', coord: [43.7770216, 11.2613773],
      what: '小饰品', price: '€0.5–1',
      note: '就在大殿入口旁边，便宜得不像话。'
    },
    {
      id: 'shop_altrimondi', city: 'florence', day: 9,
      name: 'Altrimondi 设计师手工饰品', coord: [43.7769, 11.2588],
      what: '925 银饰 · 古币吊坠', price: '古币吊坠 €30',
      note: '学院美术馆附近，老板是个酷大叔。具体门牌没查到，点位是学院一带的近似位置。'
    },
    {
      id: 'shop_lo_studiolo', city: 'florence', day: 7,
      name: 'Lo Studiolo 34R', coord: [43.7729657, 11.2475469],
      what: '手工饰品', price: '€20–25',
      note: 'Via del Porcellana 34R。周四休息；奶奶开门时间不固定，下午 3–4 点后去比较稳，去前查一下 Google 地图。'
    },
    {
      id: 'shop_medici_shop', city: 'florence', day: 9,
      name: '美第奇礼拜堂商店', coord: [43.7750224, 11.2533742],
      what: '大卫屁股冰箱贴（备选）', price: '—',
      note: '学院美术馆的冰箱贴没货时，来这里碰运气。'
    },
    {
      id: 'shop_venice_stall', city: 'venice', day: 10,
      name: '主岛耳钉摊 / 小猫面具', coord: [45.4342571, 12.3386717],
      what: '耳钉 · 面具', price: '6 对耳钉 €10',
      note: '清单没写具体店名，主岛巷子里这类摊位很多，圣马可周边最集中。'
    },
    {
      id: 'shop_navigli_antiques', city: 'milan', day: 14,
      name: 'Navigli 古董市集（Mercatone dell\'Antiquariato）', coord: [45.4516, 9.1755],
      what: '古董 · 二手 · 老物件 · vintage', price: '免费入场',
      note: '⚠️ 只在每月最后一个周日开：2027/1/31 正好是。08:30–18:30，沿 Alzaia Naviglio Grande 从 viale Gorizia 到 via Valenza，近 2 公里、约 380–400 个摊位，via Corsico 和 via Paoli 是 vintage 集中段。M2 Porta Genova 下车。出发前看一眼 navigliogrande.mi.it 确认当月是否照常。'
    },
    {
      id: 'shop_humilis_firenze', city: 'florence', day: 6,
      name: 'humilis（佛罗伦萨老桥店）', coord: [43.7680, 11.2532],
      what: '鸢尾花手链 · 戒指 · 吊坠', price: '—',
      note: '官网确认地址：Ponte Vecchio, 51/R —— 就在老桥桥面上。09:30–19:00 每天营业。最稳的窗口 15:00–17:00，有实地分享说 17 点后店里几乎没人。佛罗伦萨另有一家 Borgo San Jacopo 22/R（老桥南岸），顺路遇到也可以进。'
    },
    {
      id: 'shop_bivio_mora', city: 'milan', day: 14,
      name: 'BIVIO（Porta Ticinese 女装店）', coord: [45.4590677, 9.1809317],
      what: '设计师二手 · 寄卖（买 / 卖 / 换）', price: '—',
      note: '米兰第一家二手设计师服饰店，一件件从私人手里收来的，库存天天变。Via Gian Giacomo Mora 4，离纳维利运河 5 分钟。**每天 11:00–19:30**。想「卖」要线上预约，只逛不用。'
    },
    {
      id: 'shop_bivio_lambro', city: 'milan', day: 15,
      name: 'BIVIO（Porta Venezia 男女装店）', coord: [45.4741144, 9.2097185],
      what: '设计师二手 · 男女装都有', price: '—',
      note: '同品牌四家店之一，这家男女装都有。Via Lambro 12，Corso Buenos Aires 南段往北 10 分钟。每天 11:00–19:30。'
    },
    {
      id: 'shop_subdued', city: 'milan', day: 15,
      name: 'Subdued', coord: [45.4658987, 9.1996073],
      what: '意大利少女线服饰', price: '—',
      note: 'Via Borgogna 7，San Babila 旁 2 分钟，从 Corso Venezia 走过来 8 分钟。另一家分店在 Corso Vercelli 16，在西边不顺路。'
    },
    {
      id: 'shop_vivienne_milan', city: 'milan', day: 15,
      name: '西太后（Vivienne Westwood）', coord: [45.4692899, 9.1995071],
      what: '服饰 · 首饰 · 经典土星饰品', price: '—',
      note: '在 Corso Venezia（近 M1 Palestro / Porta Venezia），从布宜诺斯艾利斯大道往南步行约 12 分钟，正好同一条轴线。门牌号以官网 store locator 为准；周三去之前先看一次营业时间。'
    }
  ];

  /* ---------------- 收藏笔记里提到的吃食铺（按城市，蓝点） ----------------
     来源：用户收藏的小红书/游记截图整理；评分为原笔记作者的主观打分（★） */
  const eats = [
    // —— 罗马 ——
    { id: 'eat_guerra', city: 'rome', day: 1, name: 'Pastificio Guerra', coord: [41.9063938, 12.4808891],
      what: '意大利面（有猪润 / 无猪润两种）', price: '€5', note: '笔记说这是全城最便宜的意面档。1918 年开业的老面厂，Via della Croce 8，西班牙广场步行 3 分钟。午市排队。' },
    { id: 'eat_venchi_roma', city: 'rome', day: 1, name: 'Venchi（Via del Corso 335）', coord: [41.900086, 12.4807013],
      what: '巧克力 · 冰淇淋', price: '小杯 €3.8', note: '连锁。这家在 Corso 上，离许愿池 2 分钟，和 D1 的动线正好重合。' },
    { id: 'eat_regoli', city: 'rome', day: 2, name: 'Regoli Pasticceria Gelateria Caffè', coord: [41.8948568, 12.5009038],
      what: '猪肉包 · 咖啡 · 甜点', price: '经典款 €4.5', star: 5,
      note: '笔记里评为「最好吃的猪肉包」。Via dello Statuto 60，Termini 步行 8 分钟，D2 早上换 B 线时顺路。' },
    { id: 'eat_erbuchetto', city: 'rome', day: 2, name: 'Er Buchetto', coord: [41.9010697, 12.4973792],
      what: '罗马传统烤猪肉包（porchetta）', price: '经典款 €3.8',
      note: 'Via di Villa Montalto，Termini 一带的老字号，站柜台吃。比 Regoli 便宜，两家可以二选一。' },
    { id: 'eat_alice_vatican', city: 'rome', day: 2, name: 'Alice Pizza（Via delle Grazie）', coord: [41.9046634, 12.4580223],
      what: '方形切块披萨', price: '€1.1/块；€8 套餐 = 6 块 + 饮料',
      note: '连锁，按重量称。这家在梵蒂冈旁，D3 出博物馆就能吃；套餐比单点划算。' },
    { id: 'eat_pastasciutta', city: 'rome', day: 2, name: 'Pastasciutta', coord: [41.9046605, 12.4580774],
      what: 'Cacio e Pepe · Carbonara', price: 'Cacio e Pepe €7.9 / Carbonara €6.9',
      note: '也在 Via delle Grazie，和 Alice 隔壁，量给得足。D3 午饭首选这一带。' },
    { id: 'eat_pizza_portese', city: 'rome', day: 5, name: 'Pizza Portese', coord: [41.8843022, 12.4737589],
      what: '方形切块披萨 · 必点玛格丽特、番茄蘑菇', price: '€1.4/片',
      note: '⚠️ 坐标按 Porta Portese 广场估的（OSM 没有这家店），到附近再搜一次。Trastevere 区，D5 顺路。' },

    // —— 威尼斯 ——
    { id: 'eat_arcicchetti', city: 'venice', day: 10, name: 'Arcicchetti Bakaro', coord: [45.4375457, 12.3213081],
      what: '威尼斯传统 cicchetti 小食', price: '€1/个', note: 'Campo dei Tolentini，Piazzale Roma 步行 5 分钟。D10 到站后或 D11 回程都能顺路。' },
    { id: 'eat_acquaemais', city: 'venice', day: 10, name: 'Acqua e Mais', coord: [45.4373257, 12.3313144],
      what: '炸海鲜', price: '小盒 €12 / 大盒 €15', note: 'San Polo 1412，里亚托桥附近，站着吃。' },
    { id: 'eat_suso', city: 'venice', day: 10, name: 'Suso Gelatoteca', coord: [45.4377187, 12.3374051],
      what: '手工冰淇淋', price: '单球 €2.5', note: 'San Marco 5453（Calle della Bissa），里亚托到圣马可的路上。排队但快。' },
    { id: 'eat_pastago', city: 'venice', day: 10, name: 'Pasta Go · Espresso', coord: [45.4366766, 12.3399275],
      what: '手工墨鱼汁意面', price: '€9', note: 'Salizada San Lio，圣马可广场东北 3 分钟，外带为主。' },

    // —— 米兰 ——
    { id: 'eat_venchi_milano', city: 'milan', day: 12, name: 'Venchi（Via Dante 5）', coord: [45.4661893, 9.1847243],
      what: '巧克力 · 冰淇淋', price: '小杯约 €3.8', star: 3.5,
      note: '连锁，评分被价格扣分。Via Dante，大教堂到斯福尔扎的必经路上。' },
    { id: 'eat_ciacco', city: 'milan', day: 12, name: 'Ciacco', coord: [45.4636808, 9.1868221],
      what: 'gelato · 实验口味', star: 3, note: '以实验口味出名，排队王。Via Spadari，大教堂旁 3 分钟。' },
    { id: 'eat_terra', city: 'milan', day: 14, name: 'Terra Gelato', coord: [45.4519052, 9.1802395],
      what: 'gelato', star: 4.5, note: '味道浓郁，饼干加分。Corso San Gottardo 1，就在纳维利运河区，D14 逛市集时顺路。' },
    { id: 'eat_pave', city: 'milan', day: 15, name: 'Pavé', coord: [45.462748, 9.2009176],
      what: 'gelato · 开心果 / 树莓', star: 5, note: '行程里评分最高的一家，开心果和树莓最好吃。Via Cesare Battisti 21，Porta Venezia 一带，D15 购物日顺路。' },

    // —— 佛罗伦萨 ——
    { id: 'eat_biancolatte', city: 'milan', day: 12, name: 'Biancolatte', coord: [45.4762939, 9.1952049],
      what: '早午餐 · 甜品 · 冰淇淋 · 晚餐', price: '—', star: 5,
      note: 'Via Filippo Turati 30（Repubblica 一带），从大教堂步行约 15 分钟。早午餐、下午茶、晚餐都做，自家的甜品和 gelato 也出名。可以线上订位（官网 Prenota un tavolo）。' },
    { id: 'eat_fassi', city: 'rome', day: 3, name: 'Gelateria Fassi', coord: [41.8936287, 12.5080247],
      what: 'gelato · 大米味、柠檬味', price: '两球 €2.7', star: 4.5,
      note: '1880 年开业的老店，大米味能吃到米粒，柠檬味清爽，可以要免费奶油。Google 4.5 分、1.2 万条评价。Via Principe Eugenio 65，地铁 A 线 Vittorio Emanuele 站旁。' },
    { id: 'eat_da_fortunata', city: 'rome', day: 5, name: 'Osteria Da Fortunata', coord: [41.8962575, 12.4721098],
      what: '手擀牛尾意面 · 烤牛肉配土豆', price: '人均 €20–25',
      note: '百年手工意面店，面在店里现搓。招牌是番茄味牛尾意面。可 walk in 不用预约。Piazza della Cancelleria 87，离鲜花广场 3 分钟。' },
    { id: 'eat_za_za', city: 'florence', day: 8, name: 'Trattoria Zà Zà', coord: [43.7765273, 11.2545143],
      what: '焦糖布丁 · 西葫芦大虾意面 · 樱桃番茄牛排', price: '人均 €25–30',
      note: '中央市场正对面，饭点排得比大教堂还夸张。**错峰就不排队**：11:00 或 18:00 去。分量大，两人点一份主食 + 一个前菜就够。必点焦糖布丁（有人说是世界最好吃）。' },
    { id: 'eat_vivoli', city: 'florence', day: 7, name: 'Vivoli', coord: [43.7700297, 11.2602037],
      what: 'gelato', star: 3.5, note: '水果口味在线、不甜腻。Via Isola delle Stinche，圣十字教堂旁 1 分钟，D7 终点。' },
    { id: 'eat_passera', city: 'florence', day: 9, name: 'Gelateria della Passera', coord: [43.7671815, 11.2506436],
      what: 'gelato · mojito 味', star: 5, note: '笔记作者心里的 No.1，口感清爽；招牌 mojito 味偏酸，不嗜酸的话先试一勺。Via Toscanella 15r，Santo Spirito 一带，D9 过河后顺路。' },
    { id: 'eat_sorbettiera', city: 'florence', day: 9, name: 'La Sorbettiera', coord: [43.765962, 11.2471109],
      what: 'gelato', star: 4, note: '就在 Passera 旁边，相隔约 300 米、走 4 分钟，两家可以连着吃对比。Via Mazzetta 9a，Santo Spirito / 皮蒂宫一带。' }
  ];

  /* 营业时间（2026-12-10 核对；带「约」的是按当地商铺常规判断，出发前以 Google 地图为准） */
  const SHOP_META = {
    shop_porta_portese: { hours: '只在周日上午 06:30–14:00', off: true, why: '你在罗马这几天没有周日（1/18 周一落地、1/23 周六离开）' },
    shop_bocca_souvenir: { hours: '露天摊位，约 09:00–19:00' },
    shop_sanpietro: { hours: '随圣彼得大教堂，07:00–18:30（冬季至 18:00）' },
    shop_post_vatican: { hours: '约 08:30–18:45，周日休息' },
    shop_humilis_rome: { hours: '10:00–19:00，一周七天' },
    shop_humilis_vatican: { hours: '约 10:00–19:00，一周七天' },
    shop_humilis_firenze: { hours: '09:30–19:00，每天营业' },
    shop_borghese_book: { hours: '随美术馆，周二至周日 09:00–19:00' },
    shop_fallaci: { hours: '约 10:00–19:00，周日多休' },
    shop_favilli: { hours: '约 10:00–19:00，13:00–15:00 可能午休' },
    shop_cat_man: { hours: '傍晚才出摊，笔记说 19:00 还在' },
    shop_smn_perfume: { hours: '约 10:00–19:30' },
    shop_lo_studiolo: { hours: '状态不定（Trip.com 标 Temporarily closed）', off: true, why: '这是老奶奶 Stefania Rinaldi 的个人工作室，会长期外出、时开时关；平台标「临时关闭、营业时间待定」。不排进固定行程，真想去先打电话 +39 328 4090764 确认。只收现金或 PayPal，不刷卡。' },
    shop_annunziata: { hours: '白天营业，约 09:00–19:00' },
    shop_altrimondi: { hours: '约 10:00–13:00 / 15:30–19:30，10:00 前不开' },
    shop_medici_shop: { hours: '随博物馆，周二至周日 08:15–18:30' },
    shop_venice_stall: { hours: '摊位，白天到傍晚' },
    shop_navigli_antiques: { hours: '只在每月最后一个周日 08:30–18:30' },
    shop_vivienne_milan: { hours: '约 10:00–19:00，周日 11:00–19:00' },
    shop_bivio_mora: { hours: '每天 11:00–19:30' },
    shop_bivio_lambro: { hours: '每天 11:00–19:30' },
    shop_subdued: { hours: '约 10:00–19:30，周日 11:00 开' }
  };
  shops.forEach(s => Object.assign(s, SHOP_META[s.id] || {}));

  return { cities, hubs, places, food, areas, legs, transit, days, routes, hops, shops, eats };
})();
