/**
 * 岁时集 · 按关系分组的真实社交祝福语（去 AI 套话版，≤ 15 KB）
 */
const RELATIONS = [
  { key: 'parent', label: '爸妈', defaultTo: '爸妈', reverse: 'child', presetKey: 'cny_zero' },
  { key: 'elder', label: '长辈', defaultTo: '长辈', reverse: 'friend', presetKey: 'cny_zero' },
  { key: 'partner', label: '对象', defaultTo: '你', reverse: 'partner', presetKey: 'confess' },
  { key: 'friend', label: '朋友', defaultTo: '老友', reverse: 'friend', presetKey: 'casual' },
  { key: 'colleague', label: '同事客户', defaultTo: '您', reverse: 'colleague', presetKey: 'newyear_count' },
  { key: 'child', label: '孩子', defaultTo: '宝贝', reverse: 'parent', presetKey: 'birthday' }
];

const BLESSINGS_BY_RELATION = {
  parent: [
    '今年我少让你们操点心。新年快乐，爸妈，天冷记得多穿点。',
    '平时话不多，但一直惦记家里。愿爸妈身体硬朗，吃饭香，睡得稳。',
    '新的一年别太省着了，想买什么就买，健健康康比什么都重要。',
    '离家再远，过节第一句还是想给你们说：爸妈，平安顺遂。',
    '谢谢你们一直托着我往前走，今年多陪你们吃几顿热乎饭。',
    '祝爸妈今年少操心、多溜达，开心顺心每一天。',
    '没什么华丽的话，就盼着你们腰不酸、腿不疼、天天乐呵呵。',
    '新年好，爸妈！等我放假回家给你们露一手。'
  ],
  elder: [
    '给您拜年啦，祝您身体硬朗、胃口常好，今年顺顺利利。',
    '天冷路滑出门多留神，祝您新岁平安康健，天天好心情。',
    '祝您和家人阖家安暖，少些操劳，多享清福。',
    '这一年承蒙关照，新年祝您福寿安康，事事顺心。',
    '愿您三餐热乎、睡眠踏实，家里常有欢声笑语。',
    '新岁问好，愿您健康常伴，精神头一年比一年足。',
    '过节给您放一场烟花，祝您新年舒心自在，平平安安。'
  ],
  partner: [
    '有你在身边，这一年好像过得特别快。往后的节日，继续一起过。',
    '挑了场你可能会喜欢的烟花，提前预祝我们今年依然吵不散、吃得胖。',
    '谢谢你一直包容我的小脾气，新的一年换我多迁就你一点。',
    '外面冷，记得早点回家。见不到面的时候，也在认真想你。',
    '今年最大的愿望很俗气：你开心，我们都平安，常有小惊喜。',
    '不用什么山盟海誓，就想和你把往后的早饭晚饭一顿顿吃下去。',
    '把你的名字放进最后一发烟花里了，记得看完。',
    '这一岁辛苦你啦，接下来换我陪你慢慢玩。'
  ],
  friend: [
    '新的一年，少熬夜、多搞钱、别内耗，有空约顿火锅！',
    '一年到头联系不多，但你一直是我最放心的老朋友。新年快乐！',
    '不发群发模板，给你单独放一场烟花。今年顺顺利利，常聚！',
    '愿你今年工作不加班、老板不画饼、想去的城市都能去成。',
    '谢谢你这一年听我倒了那么多苦水，明年继续互相撑腰。',
    '祝你钱包鼓一点，烦恼少一点，睡眠好一点。',
    '认识这么久，还是那句话：你过得好，我比谁都高兴。',
    '生日也好、过节也好，希望你永远自在，永远有底气说不。',
    '忙归忙，别忘了照顾自己。找个周末出来喝一杯吧。',
    '这一年大家都挺不容易的，敬我们都扛过来了，明年一定会更好！'
  ],
  colleague: [
    '这一年多谢您的关照与配合，祝您新年工作顺遂，生活松弛，阖家安康。',
    '祝您新岁万事顺心，项目顺产、合作长红，有空常联系。',
    '感谢过去一年的信任和支持，祝您和家人新年平安喜乐，步步顺利。',
    '新年好！祝您事业再上一层，也祝您假期睡个好觉，彻底放松。',
    '过去一年合作非常愉快，期待新的一年继续并肩前行，顺颂时祺。',
    '过节给您送上一场线上烟花，祝您新年好事连连，诸事顺意。'
  ],
  child: [
    '祝你新的一岁吃得香、长高高，每天都能大笑出声。',
    '不用非得考第一，健康快乐、眼里有光就是最棒的。',
    '新的一年继续保持好奇心，大胆去玩，我们一直在你身后。',
    '送你一场专属烟花，愿你无忧无虑，做一个善良勇敢的小大人。',
    '祝你平安长大，遇见好老师、好朋友，每天都有小确幸。',
    '愿你作业少一点，玩耍多一点，开开心心过好每一天。'
  ]
};

const WISH_SIGNS = [
  { id: 'wish_1', title: '万事胜意', text: '今年想要的，都会慢慢来，别着急。' },
  { id: 'wish_2', title: '平安喜乐', text: '三餐四季平安顺遂，家人健康自在。' },
  { id: 'wish_3', title: '常有好事', text: '正在认真做的事，很快就会收到好消息。' },
  { id: 'wish_4', title: '好梦安眠', text: '少些内耗，多些松弛，今晚睡个踏实觉。' },
  { id: 'wish_5', title: '顺风顺水', text: '难走的弯路都留在去年，今年一路平顺。' },
  { id: 'wish_6', title: '所念皆安', text: '远方惦记的人都好，想见的人很快会见。' },
  { id: 'wish_7', title: '丰收在望', text: '每一次踏实付出，都在悄悄攒着底气。' },
  { id: 'wish_8', title: '自在如风', text: '按自己的节奏生活，不慌不忙就很好。' },
  { id: 'wish_9', title: '温暖常伴', text: '回家有热饭，出门有好天气，身边有贴心人。' },
  { id: 'wish_10', title: '心宽事顺', text: '把小事看淡，把开心放大，日子自然轻快。' },
  { id: 'wish_11', title: '前路有光', text: '大胆往前走，转角处藏着意外的好风景。' },
  { id: 'wish_12', title: '岁岁相见', text: '今年一起看烟花的人，明年也还在身边。' }
];

function getBlessing(relation = 'friend', idx = 0) {
  const list = BLESSINGS_BY_RELATION[relation] || BLESSINGS_BY_RELATION.friend;
  return list[Math.abs(idx) % list.length];
}

function getReverseRelation(relation) {
  const found = RELATIONS.find((r) => r.key === relation);
  return found ? found.reverse : 'friend';
}

module.exports = {
  RELATIONS,
  BLESSINGS_BY_RELATION,
  WISH_SIGNS,
  getBlessing,
  getReverseRelation
};
