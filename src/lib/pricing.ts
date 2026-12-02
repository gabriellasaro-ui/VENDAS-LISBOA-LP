import { comboEntry, ee, plans } from '../data'
import type { State } from './store'
import { brl, round2 } from './format'

export interface QuoteLine {
  label: string
  sub: string
  value: number
  original: number
  suffix?: string
}

export interface Quote {
  kind: string
  lines: QuoteLine[]
  totalLabel: string
  total: number
  totalOriginal: number
  after: string
}

/** Todos os preços são finais; no combo, o desconto na EE equivale ao plano escolhido. */
export function quote(s: State): Quote {
  const p = plans[s.plan]

  if (s.mode === 'ee') {
    const v = ee.table
    return {
      kind: 'Estruturação Estratégica · avulsa',
      lines: [{ label: 'Estruturação Estratégica', sub: '30 dias · 23 entregas · 4 reuniões', value: v, original: ee.table }],
      totalLabel: 'Investimento',
      total: v,
      totalOriginal: ee.table,
      after: 'Projeto de 30 dias, com início e fim'
    }
  }

  if (s.mode === 'direct') {
    const v = p.table
    return {
      kind: `Assessoria · ${p.name}`,
      lines: [{ label: `Assessoria · ${p.name}`, sub: `${p.cadence} · mídia até R$ ${p.mediaCap / 1000} mil`, value: v, original: p.table, suffix: '/mês' }],
      totalLabel: 'Mensal',
      total: v,
      totalOriginal: p.table,
      after: 'Recorrente · entrada direta'
    }
  }

  const m1 = p.table
  const eeV = comboEntry - m1
  return {
    kind: `Combo · Estruturação + ${p.name}`,
    lines: [
      { label: 'Estruturação Estratégica', sub: `Condição combo · −${(m1 / ee.table * 100).toFixed(2).replace('.', ',')}%`, value: eeV, original: ee.table },
      { label: `Assessoria · ${p.name}`, sub: `1º mês · ${p.cadence.toLowerCase()}`, value: m1, original: p.table }
    ],
    totalLabel: 'Entrada',
    total: comboEntry,
    totalOriginal: round2(ee.table + m1),
    after: `Do 2º mês em diante: ${brl(m1)}/mês`
  }
}
