/* 把 tests/理想剧本/ 里的五段戏注册成剧目。它们是"先按戏的需要写、再补框架"的覆盖率验证剧本，
   剧本本身一字没为程式库改过——能演，说明框架补到了。 */
const IDEAL_IDS = { 空城计: 'kongcheng', 三岔口: 'sanchakou', 霸王别姬: 'bieji', 拾玉镯: 'shiyuzhuo', 完璧归赵: 'wanbi', 贵妃醉酒: 'zuijiu', 华容道: 'huarong', 大闹天宫: 'tiangong' };
for (const j of IDEAL) PLAYS[IDEAL_IDS[j.title] || j.title] = { title: j.title, sub: j.sub, build: () => compilePlay(j) };
