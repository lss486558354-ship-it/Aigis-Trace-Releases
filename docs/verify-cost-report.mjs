#!/usr/bin/env node
/**
 * Recompute the public cost table from its daily CSV.
 *
 * Usage: node docs/verify-cost-report.mjs
 * No dependencies. Exits 1 on any mismatch.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const CSV_PATH = join(HERE, 'engineering-cost-daily-2026-11.csv')
const COLUMNS = [
  'date',
  'requests',
  'input_cache_hit_tokens',
  'input_cache_miss_tokens',
  'output_tokens',
  'total_tokens',
  'token_cost_cny',
  'tool_cost_cny',
  'total_cost_cny'
]

const EXPECTED = {
  activeDays: 23,
  calendarDays: 25,
  requests: 30_998,
  hitTokens: 2_512_287_483,
  missTokens: 45_772_092,
  outputTokens: 22_468_886,
  totalTokens: 2_580_528_461,
  tokenCost: 210.066585,
  toolCost: 0.265,
  totalCost: 210.331585,
  hitRatePct: 98.21
}

function fail(message) {
  console.error(`FAIL: ${message}`)
  process.exit(1)
}

function close(actual, expected, tolerance = 1e-6) {
  return Math.abs(actual - expected) <= tolerance
}

function assertClose(label, actual, expected, tolerance = 1e-6) {
  if (!close(actual, expected, tolerance)) {
    fail(`${label}: got ${actual}, expected ${expected}`)
  }
}

function assertEqual(label, actual, expected) {
  if (actual !== expected) fail(`${label}: got ${actual}, expected ${expected}`)
}

const csvBytes = readFileSync(CSV_PATH)
const raw = csvBytes.toString('utf8').replace(/^﻿/, '').trim()
const lines = raw.split(/\r?\n/)
const header = lines.shift()
if (header !== COLUMNS.join(',')) {
  fail(`unexpected CSV header: ${header}`)
}
if (lines.length === 0) fail('CSV has no data rows')

const rows = lines.map((line, index) => {
  const cells = line.split(',')
  if (cells.length !== COLUMNS.length) {
    fail(`row ${index + 2}: expected ${COLUMNS.length} columns, got ${cells.length}`)
  }
  const row = { line: index + 2 }
  for (let i = 0; i < COLUMNS.length; i += 1) {
    if (i === 0) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cells[i])) {
        fail(`row ${row.line}: bad date ${cells[i]}`)
      }
      row.date = cells[i]
      continue
    }
    const value = Number(cells[i])
    if (!Number.isFinite(value) || value < 0) {
      fail(`row ${row.line}: bad number in ${COLUMNS[i]}: ${cells[i]}`)
    }
    row[COLUMNS[i]] = value
  }
  assertEqual(`row ${row.line} total_tokens`, row.total_tokens, row.input_cache_hit_tokens + row.input_cache_miss_tokens + row.output_tokens)
  assertClose(`row ${row.line} total_cost`, row.total_cost_cny, row.token_cost_cny + row.tool_cost_cny, 1e-9)
  return row
})

const dates = rows.map((row) => row.date)
assertEqual('unique dates', new Set(dates).size, dates.length)
for (let i = 1; i < dates.length; i += 1) {
  if (dates[i] <= dates[i - 1]) fail(`dates not strictly increasing at ${dates[i]}`)
}
assertEqual('first date', dates[0], '2026-11-05')
assertEqual('last date', dates.at(-1), '2026-11-29')

const sum = (key) => rows.reduce((total, row) => total + row[key], 0)
const totals = {
  activeDays: rows.length,
  calendarDays: Math.round((Date.parse(dates.at(-1)) - Date.parse(dates[0])) / 86_400_000) + 1,
  requests: sum('requests'),
  hitTokens: sum('input_cache_hit_tokens'),
  missTokens: sum('input_cache_miss_tokens'),
  outputTokens: sum('output_tokens'),
  totalTokens: sum('total_tokens'),
  tokenCost: sum('token_cost_cny'),
  toolCost: sum('tool_cost_cny'),
  totalCost: sum('total_cost_cny')
}
const inputTokens = totals.hitTokens + totals.missTokens
const metrics = {
  hitRatePct: Number(((totals.hitTokens / inputTokens) * 100).toFixed(2)),
  avgInput: Number((inputTokens / totals.requests).toFixed(3)),
  avgCached: Number((totals.hitTokens / totals.requests).toFixed(3)),
  avgOutput: Number((totals.outputTokens / totals.requests).toFixed(3)),
  costPerRequest: Number((totals.totalCost / totals.requests).toFixed(6)),
  costPerMillion: Number((totals.totalCost / (totals.totalTokens / 1_000_000)).toFixed(6))
}

assertEqual('activeDays', totals.activeDays, EXPECTED.activeDays)
assertEqual('calendarDays', totals.calendarDays, EXPECTED.calendarDays)
assertEqual('requests', totals.requests, EXPECTED.requests)
assertEqual('hitTokens', totals.hitTokens, EXPECTED.hitTokens)
assertEqual('missTokens', totals.missTokens, EXPECTED.missTokens)
assertEqual('outputTokens', totals.outputTokens, EXPECTED.outputTokens)
assertEqual('totalTokens', totals.totalTokens, EXPECTED.totalTokens)
assertClose('tokenCost', totals.tokenCost, EXPECTED.tokenCost)
assertClose('toolCost', totals.toolCost, EXPECTED.toolCost)
assertClose('totalCost', totals.totalCost, EXPECTED.totalCost)
assertEqual('hitRatePct', metrics.hitRatePct, EXPECTED.hitRatePct)
assertEqual('avgInput rounded', Math.round(metrics.avgInput), 82_523)
assertEqual('avgCached rounded', Math.round(metrics.avgCached), 81_047)
assertEqual('avgOutput rounded', Math.round(metrics.avgOutput), 725)
assertEqual('costPerRequest rounded', Number(metrics.costPerRequest.toFixed(4)), 0.0068)
assertEqual('costPerMillion rounded', Number(metrics.costPerMillion.toFixed(4)), 0.0815)

const sha256 = createHash('sha256').update(csvBytes).digest('hex')

console.log('Public cost table verification')
console.log('------------------------------')
console.log(`active days       ${totals.activeDays}`)
console.log(`calendar days     ${totals.calendarDays}`)
console.log(`requests          ${totals.requests.toLocaleString('en-US')}`)
console.log(`hit tokens        ${totals.hitTokens.toLocaleString('en-US')}`)
console.log(`miss tokens       ${totals.missTokens.toLocaleString('en-US')}`)
console.log(`output tokens     ${totals.outputTokens.toLocaleString('en-US')}`)
console.log(`total tokens      ${totals.totalTokens.toLocaleString('en-US')}`)
console.log(`token cost        ¥${totals.tokenCost.toFixed(6)}`)
console.log(`tool cost         ¥${totals.toolCost.toFixed(6)}`)
console.log(`total cost        ¥${totals.totalCost.toFixed(6)}`)
console.log(`hit rate          ${metrics.hitRatePct.toFixed(2)}%`)
console.log(`avg input         ${metrics.avgInput.toFixed(3)} tokens/request`)
console.log(`avg cached        ${metrics.avgCached.toFixed(3)} tokens/request`)
console.log(`avg output        ${metrics.avgOutput.toFixed(3)} tokens/request`)
console.log(`cost/request      ¥${metrics.costPerRequest.toFixed(6)}`)
console.log(`cost/M tokens     ¥${metrics.costPerMillion.toFixed(6)}`)
console.log(`csv sha256        ${sha256}`)
console.log('PASS: public cost table reconciles with the report')
