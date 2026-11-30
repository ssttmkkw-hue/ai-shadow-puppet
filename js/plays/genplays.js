/* 模型写的剧本（tests/模型剧本/，由 tools/gen.js 生成、tools/gen_bundle.js 打包）注册成剧目，菜单里单独一组。 */
if (typeof GENPLAYS !== 'undefined') for (const j of GENPLAYS) PLAYS['m' + j._id] = { title: j.title, sub: j.sub || '', group: '模型写的戏', build: () => compilePlay(j) };
