'use strict'

// 用法见 --help。只读本地快照，不调用 fetch，不写报告或索引。
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const roots = process.argv.slice(2)
const scope = [
  'AGENTS.md', 'CLAUDE.md', 'docs/kaihuang/', 'docs/superpowers/specs/*kaihuang*',
  'docs/superpowers/plans/*kaihuang*', 'kaihuang/', 'kaihuang-demo/party05/',
  '.github/workflows/kaihuang-docs.yml', '.github/scripts/kaihuang*'
]
const sources = new Map()
const seen = new Set()
const env = { ...process.env, GIT_OPTIONAL_LOCKS: '0', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' }
for (const key of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_OBJECT_DIRECTORY']) {
  delete env[key]
}
const user = process.env.USERNAME || process.env.USER
const redact = value => {
  let s = value.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/gu, '?')
  if (user) s = s.replaceAll(new RegExp(user.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '***')
  return s
}
function warn(id, message) {
  console.error(id, message)
  process.exitCode = 1
}
function git(dir, ...args) {
  const r = spawnSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', ...args], {
    cwd: dir, env, windowsHide: true, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024
  })
  // Git 的原始错误可能含有个人路径。
  if (r.status !== 0 || r.error) throw new Error('git')
  return r.stdout
}
function localFiles(dir, id) {
  const entries = git(dir, 'status', '--porcelain=v1', '-z', '--no-renames',
    '--untracked-files=all', '--ignore-submodules=all', '--', ...scope).split('\0').filter(Boolean)
  let added = 0
  for (const row of entries) {
    if (row.startsWith('?? ')) added++
    const file = row.slice(3)
    if (!file.startsWith('kaihuang-demo/party05/') || !/\.(?:[cm]?[jt]sx?|css|json|html)$/i.test(file)) continue
    const rel = file.slice('kaihuang-demo/party05/'.length)
    if (/^(?:index\.html|sw\.js)$|(?:^|\/)dist\//i.test(rel)) continue
    if (!sources.has(rel)) sources.set(rel, [])
    sources.get(rel).push(id)
  }
  return entries.length + '（含未跟踪 ' + added + '）'
}
function audit(dir, repo) {
  let common, base
  try {
    if (!fs.existsSync(path.join(dir, '.git')) || git(dir, 'rev-parse', '--show-prefix').trim()) throw new Error()
    common = fs.realpathSync(path.resolve(dir, git(dir, 'rev-parse', '--git-common-dir').trim()))
  } catch {
    return warn(repo, '不是可读取的 Git 工作区根目录，请检查参数与 Git 是否可用。')
  }
  if (seen.has(common)) return console.log(repo, '与前面的仓库共用 Git 目录，跳过重复统计。')
  seen.add(common)
  try {
    base = git(dir, 'rev-parse', '--verify', 'refs/remotes/origin/main^{commit}').trim()
  } catch {
    return warn(repo, '缺少本地 origin/main，无法比较。请先在独立副本更新主线。')
  }
  if (!git(dir, 'ls-tree', '--name-only', base, '--', 'kaihuang-demo/party05', 'docs/kaihuang').trim()) {
    return warn(repo, '本地主线未找到《开荒》目录，已跳过。')
  }
  console.log('\n' + repo, '本地 origin/main', base.slice(0, 8))
  const deltas = new Map()
  const attached = new Set()
  const worktrees = git(dir, 'worktree', 'list', '--porcelain', '-z').split('\0\0').filter(Boolean)
  function describe(id, ref, head, tree) {
    try {
      if (!deltas.has(head)) {
        const counts = git(dir, 'rev-list', '--left-right', '--count', base + '...' + head, '--', ...scope)
        deltas.set(head, counts.trim().split(/\s+/).map(Number))
      }
      const [behind, ahead] = deltas.get(head)
      const label = ref.replace(/^refs\/heads\//, '')
      const known = /^(?:main$|(?:codex\/)?(?:kh[-_]|kaihuang)|codex\/(?:dual|palace|tiangui|xiong)-|qa-local-maps-)/.test(label)
      const dirty = tree ? localFiles(tree, id) : '—'
      if (ref && !known && !ahead && (!tree || dirty.startsWith('0（'))) return false
      console.log(id, ref ? (known ? redact(label) : '其他分支') : '分离工作树',
        head.slice(0, 8), '领先', ahead, '落后', behind, '未提交', dirty)
      return true
    } catch {
      warn(id, '工作树或提交不可读取，统计不完整。')
      return true
    }
  }
  for (const [i, block] of worktrees.entries()) {
    const fields = block.split('\0')
    const field = name => fields.find(f => f.startsWith(name + ' '))?.slice(name.length + 1)
    const ref = field('branch') || ''
    if (ref) attached.add(ref)
    describe(repo + '/W' + (i + 1), ref, field('HEAD'), field('worktree'))
  }
  console.log('无工作树的本地分支')
  const refs = git(dir, 'for-each-ref', '--format=%(refname)%00%(objectname)', 'refs/heads')
  let count = 0
  for (const row of refs.split(/\r?\n/).filter(Boolean)) {
    const [ref, head] = row.split('\0')
    if (!attached.has(ref) && describe(repo + '/B' + (count + 1), ref, head)) count++
  }
  if (!count) console.log('无')
}
if (!roots.length || roots.includes('--help')) {
  console.log('用法  node audit.cjs <仓库根目录> [其他独立仓库根目录 ...]')
  if (!roots.length) process.exitCode = 2
} else {
  console.log('本地只读盘点', new Date().toISOString(), 'R 为参数顺序，W 为工作树，B 为无工作树分支。')
  console.log('按《开荒》与交接文件统计。领先、落后按路径计算，未提交含暂存、未暂存及未跟踪文件。')
  roots.forEach((dir, i) => {
    const id = 'R' + (i + 1)
    try { audit(dir, id) } catch { warn(id, '读取仓库失败，请检查本地版本及访问权限。') }
  })
  console.log('\n05 同路径并行改动（不含生成入口、发行目录及美术资源，仅提示风险）')
  let n = 0
  for (const [file, ids] of [...sources].sort()) {
    if (ids.length < 2) continue
    console.log(redact(file), ids.join('、'))
    n++
  }
  console.log('发现', n, '处重叠。' + (process.exitCode ? '盘点未覆盖全部输入。' : ''))
}
