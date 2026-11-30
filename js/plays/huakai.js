/* 《昙花》—— 现代角色试演：三位 galgame 女主的"皮影版"。
   人设、发型、服装、配色取自 galgame-image-gen 仓库 characters/{01-suino,02-mio,03-kotoha}/character.md；
   故事是按三人的人设背景（温室、旧地图、乐器室）新编的小段子。
   和《负荆请罪》用的是同一副骨架、同一个程式库——只换了头茬、行头和场景。 */
const HUAKAI = {
  title: '昙花', sub: '夏夜校园', scene: 'campus',
  cast: {
    suino: { role: '现代', name: '日向穗乃', head: 'ponytail', speed: 200, stride: 108,
      hair: { base: '#c98853', shadow: '#62372c', light: '#ffcc88', acc: '#7bb24a', acc2: '#f6ecd2' }, face: { iris: '#ad672e' },
      top: { kind: 'tank', color: '#e79659', trim: '#f9db9e' }, bottom: { kind: 'shorts', color: '#747d59' }, shoeColor: '#f3e3c0' },
    mio: { role: '现代', name: '汐见澪', head: 'bob', speed: 140,
      hair: { base: '#3a3f5c', shadow: '#23263a', light: '#b8c5ed', acc: '#dfe4ec' }, face: { iris: '#487b96' },
      top: { kind: 'shirt', color: '#8daec0', trim: '#eef4eb' }, bottom: { kind: 'skirt', color: '#515a80', hem: -60 }, shoeColor: '#7d8aa0',
      rest: { head: 6, shN: 8, elN: 50, shF: 10, elF: 48 } },
    kotoha: { role: '现代', name: '藤丘琴叶', head: 'braid', speed: 125, gait: .7,
      hair: { base: '#aa8fb7', shadow: '#574360', light: '#eac9ea', acc: '#f3e6df' }, face: { iris: '#8e5c84' },
      top: { kind: 'dress', color: '#a59bcd', trim: '#f3e6df' }, bottom: { kind: 'dress', color: '#a59bcd', band: '#725e80', hem: -58 }, shoeColor: '#f3e6df' },
  },
  script: [
    [{ do: '旁白', text: '夏日傍晚，校园长椅边。' }, { who: 'mio', do: '上场', to: '右中', from: '右', delay: .6 }],
    { who: 'mio', do: '坐', at: '右椅' },
    { who: 'mio', do: '说', text: '这张旧地图上的红圈……到底是谁画的呢。' },
    { who: 'kotoha', do: '上场', to: '左中', from: '左' },
    { who: 'kotoha', do: '挥手', to: 'mio' },
    { who: 'kotoha', do: '说', text: '澪，还在研究地图呀？', to: 'mio' },
    { who: 'mio', do: '点头' },
    [{ who: 'suino', do: '上场', to: '左', from: '左' }, { who: 'suino', do: '说', text: '找到你们啦——！', delay: .2 }],
    { who: 'suino', do: '说', text: '温室里那株昙花，今晚要开了！', mood: '喜' },
    [{ who: 'mio', do: '惊' }, { who: 'kotoha', do: '惊', delay: .15 }],
    { who: 'kotoha', do: '说', text: '昙花一现……真想听听它开花的声音。', mood: '喜' },
    { who: 'mio', do: '说', text: '我……我也想去看。' },
    { who: 'mio', do: '害羞' },
    { who: 'suino', do: '笑' },
    { who: 'suino', do: '说', text: '那就一起去！', mood: '喜' },
    [{ who: 'suino', do: '亮相' }, { who: 'kotoha', do: '作揖', to: 'suino', delay: .2 }, { who: 'mio', do: '作揖', to: 'suino', delay: .4 }],
    [{ who: 'suino', do: '下场', to: '左' }, { who: 'kotoha', do: '下场', to: '左', delay: .7 }, { who: 'mio', do: '下场', to: '左', delay: 1.3 }],
    { do: '旁白', text: '那一夜，温室的灯亮到很晚。' },
  ],
};
PLAYS.huakai = { title: '昙花', sub: '夏夜校园', build: () => compilePlay(HUAKAI) };
