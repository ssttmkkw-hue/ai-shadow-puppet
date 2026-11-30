/* 《将相和·负荆请罪》—— 第一出用"全能演员 + 程式库"拼出来的戏。
   整个剧本只有数据：谁、做哪个程式、几个参数。没有一个关节角度。以后让模型写的就是这个。
   廉颇的脸谱颜色是我按"老红脸"的印象定的，未经懂行的人核对。 */
const FUJING = {
  title: '将相和', sub: '负荆请罪', scene: 'hall',
  cast: {
    lin: { role: '老生', name: '蔺相如' },
    lian: { role: '净', name: '廉颇', back: 'thorns', beard: { kind: 'man', color: '#e8e2d4' },
      face: { skin: '#9a3324', paint: { eye: '#f6ead0', brow: '#f6ead0', forehead: '#f6ead0', cheek: '#2a1a14' } },
      robe: { top: '#6b5a3a', bottom: '#6b5a3a', pattern: null } },
  },
  script: [
    [{ do: '旁白', text: '战国，赵国。蔺相如完璧归赵、渑池护驾，官拜上卿，位在廉颇之上。' }, { who: 'lin', do: '上场', to: '右中', from: '右', delay: 1 }],
    { who: 'lin', do: '说', text: '廉将军屡次相辱，我处处退让。' },
    { who: 'lin', do: '说', text: '非是怕他——强秦不敢加兵于赵，只因有我二人在。' },
    { who: 'lin', do: '摇头' },
    [{ do: '旁白', text: '廉颇闻听此言，羞愧难当，袒衣负荆，登门请罪。' }, { who: 'lian', do: '上场', to: 'lin', from: '左', delay: 1.2 }],
    { who: 'lian', do: '跪', to: 'lin' },
    { who: 'lian', do: '说', text: '鄙贱之人，不知将军宽之至此也！', to: 'lin', mood: '悲' },
    { who: 'lin', do: '惊' },
    { who: 'lin', do: '说', text: '老将军何故如此？快快请起！', to: 'lian', mood: '急' },
    { who: 'lin', do: '扶', to: 'lian' },
    { who: 'lian', do: '说', text: '老夫心胸狭窄，险些误了国家大事。', mood: '悲' },
    { who: 'lin', do: '说', text: '将军言重了。你我同心，赵国无忧！', mood: '喜' },
    [{ who: 'lian', do: '作揖', to: 'lin' }, { who: 'lin', do: '作揖', to: 'lian', delay: .15 }],
    [{ who: 'lian', do: '笑' }, { who: 'lin', do: '笑', delay: .2 }],
    [{ who: 'lian', do: '亮相', name: '将相和' }, { who: 'lin', do: '亮相', delay: .25 }],
    { do: '旁白', text: '二人遂为刎颈之交。' },
    [{ who: 'lin', do: '下场', to: '右' }, { who: 'lian', do: '下场', to: '右', delay: 1.1 }],
  ],
};
PLAYS.fujing = { title: '将相和', sub: '负荆请罪', build: () => compilePlay(FUJING) };
