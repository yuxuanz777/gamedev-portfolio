/**
 * P10 §7: safety checks and the Chinese edit log for the local text editor (editor mode only, never in a build).
 *
 * - `checkStructure`: after an edit, the file must still parse, and everything except the contents of string literals
 *   (and, in .vue templates, of text nodes and static attribute values) must be token-for-token what it was. So an edit
 *   can change a string's value but never a key, a property, an import or the shape of the data.
 * - `describeEdit`: the data key a string sits under (e.g. `abbey.nodes[2].teach.zh`) and, for a Chinese value, the
 *   English text of the same entry, for the log.
 * - `logZhEdit`: appends one line to `Claude outputs/text-edits/zh-edits.jsonl` and remembers the new text as
 *   "English still to sync" in `pending-en.json`, until the English is updated by hand and the entry cleared.
 */
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import ts from 'typescript'
import { parse as parseSfc } from '@vue/compiler-sfc'

const STRING_KINDS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.StringLiteral,
  ts.SyntaxKind.NoSubstitutionTemplateLiteral,
  ts.SyntaxKind.TemplateHead,
  ts.SyntaxKind.TemplateMiddle,
  ts.SyntaxKind.TemplateTail
])

function tsSource(text: string, name: string) {
  return ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
}

function parseErrors(file: ts.SourceFile) {
  const diagnostics = (file as ts.SourceFile & { parseDiagnostics?: ts.Diagnostic[] }).parseDiagnostics ?? []
  return diagnostics.map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'))
}

/** Every token of the file in order, string contents blanked out. */
function tsShape(file: ts.SourceFile) {
  const out: string[] = []
  const visit = (node: ts.Node) => {
    if (STRING_KINDS.has(node.kind)) {
      out.push(`S${node.kind}`)
      return
    }
    const children = node.getChildren(file)
    if (children.length === 0) out.push(`${node.kind}:${node.getText(file)}`)
    else children.forEach(visit)
  }
  visit(file)
  return out
}

type TemplateNode = { type: number; tag?: string; props?: { type: number; name: string; exp?: { content?: string }; arg?: { content?: string } }[]; children?: TemplateNode[]; content?: unknown }

/** A .vue template's element tree: tags, attribute names, directive expressions; text and static values blanked. */
function templateShape(node: TemplateNode | undefined, out: string[] = []) {
  if (!node) return out
  // 2 = text: its content may change. 5 = interpolation: its expression may not.
  if (node.type === 2) out.push('T')
  else if (node.type === 5) out.push(`I:${JSON.stringify(node.content)}`)
  else {
    out.push(`${node.type}:${node.tag ?? ''}`)
    for (const p of node.props ?? []) out.push(p.type === 6 ? `A:${p.name}` : `D:${p.name}:${p.arg?.content ?? ''}:${p.exp?.content ?? ''}`)
  }
  node.children?.forEach((c) => templateShape(c, out))
  out.push('/')
  return out
}

function same(a: string[], b: string[]) {
  return a.length === b.length && a.every((x, i) => x === b[i])
}

/** Throws (in Chinese, for the editor's toast) when `after` is not `before` with only string contents changed. */
export function checkStructure(file: string, before: string, after: string) {
  if (file.endsWith('.ts')) {
    const next = tsSource(after, file)
    const errors = parseErrors(next)
    if (errors.length) throw new Error(`${file} 改后无法解析，已取消保存：${errors[0]}`)
    if (!same(tsShape(tsSource(before, file)), tsShape(next))) throw new Error(`${file} 的结构会被改动（只允许改字符串的值），已取消保存。`)
    return
  }
  if (file.endsWith('.vue')) {
    const a = parseSfc(before, { filename: file })
    const b = parseSfc(after, { filename: file })
    if (b.errors.length) throw new Error(`${file} 改后无法解析，已取消保存：${String(b.errors[0])}`)
    if (!same(templateShape(a.descriptor.template?.ast as TemplateNode | undefined), templateShape(b.descriptor.template?.ast as TemplateNode | undefined))) {
      throw new Error(`${file} 的模板结构会被改动（只允许改文字），已取消保存。`)
    }
    for (const part of ['script', 'scriptSetup'] as const) {
      const x = a.descriptor[part]?.content ?? ''
      const y = b.descriptor[part]?.content ?? ''
      if (x === y) continue
      const next = tsSource(y, `${file}.ts`)
      const errors = parseErrors(next)
      if (errors.length) throw new Error(`${file} 的脚本改后无法解析，已取消保存：${errors[0]}`)
      if (!same(tsShape(tsSource(x, `${file}.ts`)), tsShape(next))) throw new Error(`${file} 的脚本结构会被改动，已取消保存。`)
    }
    return
  }
  throw new Error(`不支持的文件类型：${file}`)
}

/* ---------- Which data key a string belongs to, and its English twin ---------- */

function unwrap(node: ts.Expression): ts.Expression {
  let n = node
  while (ts.isAsExpression(n) || ts.isSatisfiesExpression(n) || ts.isParenthesizedExpression(n) || ts.isTypeAssertionExpression(n)) n = n.expression
  return n
}
const propName = (p: ts.PropertyAssignment, file: ts.SourceFile) => (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name) ? p.name.text : p.name.getText(file))

function stringAt(file: ts.SourceFile, offset: number) {
  let found: ts.Node | null = null
  const visit = (node: ts.Node) => {
    if (offset < node.getStart(file) || offset >= node.getEnd()) return
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) found = node
    ts.forEachChild(node, visit)
  }
  visit(file)
  return found as ts.StringLiteral | ts.NoSubstitutionTemplateLiteral | null
}

/** `name.prop[2].zh` for the string under `offset` (as far as plain object / array literals go). */
function pathOf(node: ts.Node, file: ts.SourceFile) {
  const parts: string[] = []
  let cur: ts.Node = node
  while (cur.parent) {
    const parent: ts.Node = cur.parent
    if (ts.isPropertyAssignment(parent) && parent.initializer === cur) parts.unshift(propName(parent, file))
    else if (ts.isArrayLiteralExpression(parent)) parts.unshift(`[${parent.elements.indexOf(cur as ts.Expression)}]`)
    else if (ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) {
      parts.unshift(parent.name.text)
      break
    }
    cur = parent
  }
  return parts.join('.').replace(/\.\[/g, '[')
}

function resolvePath(file: ts.SourceFile, path: string) {
  const segs = path.replace(/\[(\d+)\]/g, '.[$1]').split('.')
  const top = segs.shift()
  let node: ts.Expression | undefined
  file.forEachChild(function find(n) {
    if (node) return
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === top && n.initializer) node = n.initializer
    else n.forEachChild(find)
  })
  for (const seg of segs) {
    if (!node) return null
    const n: ts.Expression = unwrap(node)
    if (seg.startsWith('[') && ts.isArrayLiteralExpression(n)) node = n.elements[Number(seg.slice(1, -1))]
    else if (ts.isObjectLiteralExpression(n)) {
      const prop = n.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && propName(p, file) === seg)
      node = prop?.initializer
    } else return null
  }
  if (!node) return null
  const end = unwrap(node)
  return ts.isStringLiteral(end) || ts.isNoSubstitutionTemplateLiteral(end) ? end.text : null
}

/** The data key and, when the key is a `zh` one, the English text of the same entry. */
export function describeEdit(file: string, source: string, offset: number) {
  if (!file.endsWith('.ts')) return { key: '', en: '' }
  const sf = tsSource(source, file)
  const str = stringAt(sf, offset)
  if (!str) return { key: '', en: '' }
  const key = pathOf(str, sf)
  let en = ''
  if (/(^|\.)zh$/.test(key)) en = resolvePath(sf, key.replace(/zh$/, 'en')) ?? ''
  else if (/\.zh\./.test(key)) en = resolvePath(sf, key.replace('.zh.', '.en.')) ?? ''
  return { key, en }
}

/* ---------- The log ---------- */

export const hasChinese = (text: string) => /[㐀-鿿]/.test(text)

export interface ZhEdit { time: string; file: string; line: number; key: string; before: string; after: string; en: string }

function logDir(root: string) {
  return resolve(root, '..', 'Claude outputs', 'text-edits')
}

export async function logZhEdit(root: string, entry: ZhEdit) {
  const jsonl = resolve(logDir(root), 'zh-edits.jsonl')
  await mkdir(dirname(jsonl), { recursive: true })
  await appendFile(jsonl, `${JSON.stringify(entry)}\n`, 'utf8')
  const pending = await readPending(root)
  pending.push({ file: entry.file, key: entry.key, after: entry.after, en: entry.en, time: entry.time })
  await writeFile(resolve(logDir(root), 'pending-en.json'), `${JSON.stringify(pending, null, 2)}\n`, 'utf8')
}

/** Chinese texts whose English hasn't been synced yet (the editor marks them on the page). */
export async function readPending(root: string): Promise<{ file: string; key: string; after: string; en: string; time: string }[]> {
  try {
    return JSON.parse(await readFile(resolve(logDir(root), 'pending-en.json'), 'utf8'))
  } catch {
    return []
  }
}

/**
 * The quote of the string literal that wholly contains [offset, offset + length), or null when the text is not inside
 * one string (a comment, code, or spanning several strings). Replaces the old character-counting guess, which a single
 * apostrophe in a comment could throw off.
 */
export function quoteAt(file: string, source: string, offset: number, length: number): "'" | '"' | '`' | null {
  const sf = tsSource(source, file)
  const str = stringAt(sf, offset)
  if (!str) return null
  const start = str.getStart(sf)
  if (offset <= start || offset + length > str.getEnd() - 1) return null
  const q = source[start]
  return q === "'" || q === '"' || q === '`' ? q : null
}
