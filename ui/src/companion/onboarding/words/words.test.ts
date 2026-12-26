import { describe, expect, it } from 'vitest'
import { count, languageOf, languages, type Plural, type Words, wordsFor } from '.'

const GAME_LANGUAGES = [
  'bg_bg', 'ca_es', 'cs_cz', 'da_dk', 'de_de', 'el_gr', 'en_gb', 'en_us', 'es_es', 'es_la', 'et_ee', 'eu_es',
  'fi_fi', 'fr_ca', 'fr_fr', 'gl_es', 'hr_hr', 'hu_hu', 'it_it', 'ja_jp', 'ka_ge', 'ko_kr', 'lt_lt', 'lv_lv',
  'mk_mk', 'nl_nl', 'no_no', 'pl_pl', 'pl_si', 'pt_br', 'pt_pt', 'ro_ro', 'ru_ru', 'sk_sk', 'sl_sl', 'sr_sp',
  'sr_sr', 'sv_se', 'tr_tr', 'uk_uk', 'vi_vn', 'zh_cn', 'zh_tw',
]

/** Every count's words in `words`. */
function plurals(words: Words): [string, Plural][] {
  return [
    ['summary.dlcs', words.summary.dlcs],
    ['check.profileCount', words.check.profileCount],
    ['check.unreadable', words.check.unreadable],
  ]
}

/** Every text in `words`, by its path. */
function texts(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]]
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, inner]) => texts(inner, path ? `${path}.${key}` : key))
  }
  return []
}

describe('the onboarding’s words', () => {
  it('are there in each of the game’s languages', () => {
    expect(languages()).toEqual(GAME_LANGUAGES)
  })

  it.each(languages())('%s has a form for every count it shows, by its plural rules', (code) => {
    const words = wordsFor(code)
    const rules = new Intl.PluralRules(words.locale)
    for (const [name, plural] of plurals(words)) {
      for (let n = 0; n <= 150; n++) {
        const category = rules.select(n)
        expect(plural[category], `${name} for ${n} (${category})`).toBeDefined()
        expect(count(words, plural, n)).toContain(new Intl.NumberFormat(words.locale).format(n))
      }
    }
  })

  it.each(languages())('%s fills in what it names, and leaves nothing empty', (code) => {
    const words = wordsFor(code)
    for (const [path, text] of texts(words)) expect(text.trim(), path).not.toBe('')
    expect(words.summary.version).toContain('{version}')
    expect(words.check.withMods).toContain('{map}')
    expect(words.check.withMods).toContain('{mods}')
    // One step to each of the finish screen's three columns.
    expect(words.launch.steps).toHaveLength(3)
  })

  it('takes Windows’ language, as the game has it', () => {
    expect(languageOf(['tr-TR'])).toBe('tr_tr')
    expect(languageOf(['en-US'])).toBe('en_us')
    expect(languageOf(['en-GB'])).toBe('en_gb')
    expect(languageOf(['en'])).toBe('en_us')
    expect(languageOf(['de-AT'])).toBe('de_de')
    expect(languageOf(['es-MX'])).toBe('es_la')
    expect(languageOf(['es-ES'])).toBe('es_es')
    expect(languageOf(['fr-CA'])).toBe('fr_ca')
    expect(languageOf(['fr-BE'])).toBe('fr_fr')
    expect(languageOf(['pt-BR'])).toBe('pt_br')
    expect(languageOf(['pt-PT'])).toBe('pt_pt')
    expect(languageOf(['zh-Hant-TW'])).toBe('zh_tw')
    expect(languageOf(['zh-CN'])).toBe('zh_cn')
    expect(languageOf(['sr-Latn-RS'])).toBe('sr_sp')
    expect(languageOf(['sr-Cyrl-RS'])).toBe('sr_sr')
    expect(languageOf(['nb-NO'])).toBe('no_no')
    // A language the game doesn't have: the next one Windows lists, else English.
    expect(languageOf(['xh-ZA', 'de-DE'])).toBe('de_de')
    expect(languageOf(['xh-ZA'])).toBe('en_us')
  })
})
