import type { ICalendarConfig } from '@arktikum/calendar-core'

import { bindHistory, createCalendar } from '@arktikum/calendar-core'
import { Calendar } from '@arktikum/calendar-react'
import { IconButton, Select, ThemeIcon, TodayIcon } from '@arktikum/components-react'
import { Body, Favicon, Header, Layout } from '@arktikum/components-site'
import { useCallback, useEffect, useMemo, useState } from 'react'

import styles from './App.module.css'
import { HistoryIcon } from './components/HistoryIcon.tsx'
import { generateMockEvents, MOCK_CATEGORIES } from './data/mockData.ts'
import { useHistoryShortcuts } from './hooks/useHistoryShortcuts.ts'

import '@arktikum/calendar-react/styles.css'
import '@arktikum/components-react/styles.css'
import '@arktikum/components-site/styles.css'

const LOCALES = ['en-US', 'en-GB', 'de-DE', 'fr-FR', 'ja-JP'] as const

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [config, setConfig] = useState<Partial<ICalendarConfig>>({
    weekStartsOn: 1,
    showWeekends: true,
    locale: 'en-US',
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const { calendar, history } = useMemo(() => {
    const calendar = createCalendar({ view: 'week', categories: MOCK_CATEGORIES, events: generateMockEvents() })
    return { calendar, history: bindHistory(calendar) }
  }, [])

  useEffect(() => calendar.setConfig(config), [calendar, config])
  useHistoryShortcuts(history)

  const updateConfig = (updates: Partial<ICalendarConfig>) => setConfig((prev) => ({ ...prev, ...updates }))

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  return (
    <Layout>
      <Favicon />
      <Header
        className={styles.header}
        title="Arktikum Calendar"
        githubLink="https://github.com/arktikum/calendar"
        toolbar={
          <>
            <Select
              width="fitContent"
              title="Language"
              value={config.locale}
              onChange={(e) => updateConfig({ locale: e.target.value })}
            >
              {LOCALES.map((locale) => (
                <option
                  key={locale}
                  value={locale}
                >
                  {locale}
                </option>
              ))}
            </Select>
            <Select
              width="fitContent"
              title="First day of the week"
              value={config.weekStartsOn}
              onChange={(e) => updateConfig({ weekStartsOn: Number(e.target.value) })}
            >
              <option value={1}>Monday</option>
              <option value={0}>Sunday</option>
            </Select>
            <IconButton
              checked={config.showWeekends}
              onClick={() => updateConfig({ showWeekends: !config.showWeekends })}
              title="Show weekends"
            >
              <TodayIcon />
            </IconButton>
            <IconButton
              onClick={() => history.back()}
              title="Undo (Ctrl/Cmd+Z)"
            >
              <HistoryIcon variant="undo" />
            </IconButton>
            <IconButton
              onClick={() => history.forward()}
              title="Redo (Ctrl/Cmd+Shift+Z)"
            >
              <HistoryIcon variant="redo" />
            </IconButton>
            <IconButton
              className={styles.themeButton}
              onClick={toggleTheme}
              title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            >
              <ThemeIcon variant={theme === 'light' ? 'moon' : 'sun'} />
            </IconButton>
          </>
        }
      />
      <Body>
        <Calendar controller={calendar}>
          <Calendar.Toolbar />
          <Calendar.Container>
            <Calendar.Sidebar variant={"island"} />
            <Calendar.View />
          </Calendar.Container>
        </Calendar>
      </Body>
    </Layout>
  )
}
