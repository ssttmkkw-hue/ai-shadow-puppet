/* ====================================================================
   程式草稿：让模型在"开发阶段"按参数约定写关键帧，这里把草稿解释成程式，渲染出来人工验收。
   合格的才抄进程式库；运行时模型仍然只写剧本，不写角度。
   草稿格式：
   { name, doc, need: 'stand'|'on', steps: [ { d: 秒, pose: {参数: 值}, ease?: 'io'|'out'|'in'|'lin', dx?: 前移px(负=后退), turn?: true, cue?: 'gong'|'drum'|'clap'|'whoosh'|'thud' } ] }
==================================================================== */
const DRAFT_PARAMS = {   // 参数、范围、含义（同时也是给模型看的说明）
  lean: [-30, 45, '躯干：+前倾 / -后仰（度）'], head: [-25, 30, '头：+低头 / -抬头（度）'],
  shN: [-60, 180, '近侧上臂：0 下垂，90 向前平举，180 举过头顶，负值向后摆'], elN: [0, 160, '近侧肘：0 伸直，90 前臂向前上折成直角，150 手到脸/肩'],
  shF: [-60, 180, '远侧上臂（同上）'], elF: [0, 160, '远侧肘（同上）'],
  hN: [0, 2, '近侧手型：0 自然，1 剑指，2 握拳'], hF: [0, 2, '远侧手型'],
  thN: [-40, 100, '近侧大腿：+向前抬 / -向后'], knN: [0, 130, '近侧膝：0 伸直，+小腿向后折'],
  thF: [-40, 100, '远侧大腿'], knF: [0, 130, '远侧膝'],
  dip: [0, 80, '身体下沉（像矮身、蹲），单位 px'], foot: [-40, 60, '脚尖角度'],
  slN: [-80, 80, '近侧水袖甩动（有水袖的角色）'], slF: [-80, 80, '远侧水袖甩动'],
  pr: [-180, 180, '手里道具相对前臂的角度（0 顺着前臂）'], prg: [0, 1, '道具：1 自然下垂，0 按 pr 端着'],
  shake: [0, 1, '颤抖（害怕、气急、大笑）'], talk: [0, 1, '说话时点头'],
};
function draftProgram(dr) {
  return { need: dr.need === 'on' ? 'on' : 'stand', args: '', doc: (dr.doc || '') + '（模型草稿）',
    run(A, t, a, C) {
      for (const st of dr.steps || []) {
        const d = clamp(+st.d || .4, .08, 2.5), p = {};
        for (const [k, v] of Object.entries(st.pose || {})) if (DRAFT_PARAMS[k] && isFinite(+v)) p[k] = clamp(+v, DRAFT_PARAMS[k][0], DRAFT_PARAMS[k][1]);
        if (st.turn) t = turnTo(A, t, -A.face);
        let te = t + d;
        if (st.dx) te = Math.max(te, stepTo(A, t, A.x + A.face * clamp(+st.dx, -150, 150)));
        if (Object.keys(p).length) A.go(t, t + d, p, ['io', 'out', 'in', 'lin', 'snap', 'back'].includes(st.ease) ? st.ease : 'io');
        if (st.cue && ['gong', 'drum', 'drumS', 'clap', 'whoosh', 'thud', 'roll'].includes(st.cue)) C.cue(t + d * .9, st.cue);
        t = te;
      }
      return A.rest(t, .5);
    } };
}
