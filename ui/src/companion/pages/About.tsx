import { useEffect, useRef, useState } from 'react'
import { appVersion } from '../bridge'
import { Button, Checking, Group, Panel, Row, Switch } from '../room/parts'
import { banner, useWords } from '../room/room'
import { GLOW, useScreenAt } from '../room/screen'
import { OFFICIAL_CONTACT_EMAIL, OFFICIAL_X_HANDLE, officialContactCopy, officialNoticeCopy } from '../notices'
import { betaUpdatesCopy, lookForUpdate } from '../update'
import { GAME_NAMES, type GameInfo } from '../setup'
import { appLogPlace, openSocial, type HostStatus } from '../useHostStatus'
import { type PageProps, screenState } from './page'

/** How long the screen says the report was copied. */
const COPIED_MS = 3200

/**
 * WestPlay itself: its version and whether there's an update (looked for as the page opens; one found opens
 * its sheet), and the live details of WestPlay and the game for when something isn't
 * right, with a report of them to copy for whoever helps, and where the logs are (app.log in WestPlay's own
 * folder where Documents refused it). On the room's screen, the Dashboard; a banner says when the report's
 * copied.
 */
export function About({ status, setup, cw, settings, update, showUpdate }: PageProps) {
  const words = useWords()
  const w = cw.about
  const currentSettings = settings.settings
  const betaCopy = betaUpdatesCopy(words.locale)
  const officialNotice = officialNoticeCopy(words.locale)
  const contact = officialContactCopy(words.locale)
  const [version, setVersion] = useState('')
  const [copiedBanner, setCopiedBanner] = useState<{ title: string; text: string } | null>(null)
  // Whether there's an update: the one found, or none after looking again.
  const [looked, setLooked] = useState(false)
  const [checkingUpdate, setCheckingUpdate] = useState(false)
  const mounted = useRef(true)
  // Where this run's app.log is; null if it couldn't be made anywhere.
  const [appLog, setAppLog] = useState<string | null>(null)
  useEffect(() => {
    mounted.current = true
    appVersion().then(setVersion, () => setVersion(''))
    appLogPlace().then(setAppLog, () => setAppLog(null))
    lookForUpdate().then(
      () => mounted.current && setLooked(true),
      () => mounted.current && setLooked(true),
    )
    return () => {
      mounted.current = false
    }
  }, [])

  const recheckUpdate = async () => {
    setCheckingUpdate(true)
    try {
      const found = await lookForUpdate()
      if (!mounted.current) return
      setLooked(true)
      if (found) showUpdate()
    } catch {
      if (mounted.current) setLooked(true)
    } finally {
      if (mounted.current) setCheckingUpdate(false)
    }
  }
  useEffect(() => {
    if (!copiedBanner) return
    const timer = window.setTimeout(() => setCopiedBanner(null), COPIED_MS)
    return () => window.clearTimeout(timer)
  }, [copiedBanner])
  useScreenAt('dashboard', GLOW.dashboard, copiedBanner ? banner(copiedBanner) : null)

  const copy = () => {
    const text = report(version, status, setup.games, appLog)
    navigator.clipboard.writeText(text).then(
      () => setCopiedBanner(w.copied),
      (error: unknown) => console.error('The report could not be copied', error),
    )
  }

  const copyEmail = () => {
    navigator.clipboard.writeText(OFFICIAL_CONTACT_EMAIL).then(
      () => setCopiedBanner({ title: contact.emailCopied, text: OFFICIAL_CONTACT_EMAIL }),
      (error: unknown) => console.error('Contact email could not be copied', error),
    )
  }

  return (
    <Panel
      place="page"
      title={w.title}
      sub={w.sub}
      action={
        <Button glass onClick={copy}>
          {w.copy}
        </Button>
      }
    >
      <Group place={4}>
        <Row title={w.version} value={version ? `${version} (Based on WestPlay v2.4.1)` : 'Based on WestPlay v2.4.1'} />
        <Row
          title={officialNotice.title}
          detail={`${officialNotice.detail} ${officialNotice.trademark}`}
          value={officialNotice.action}
          link
          onClick={() => {
            openSocial('github').catch((error: unknown) => console.error('GitHub could not be opened', error))
          }}
        />
        <Row
          title={contact.xTitle}
          detail={contact.xDetail}
          value={OFFICIAL_X_HANDLE}
          link
          onClick={() => {
            openSocial('x').catch((error: unknown) => console.error('X could not be opened', error))
          }}
        />
        <Row
          title={contact.emailTitle}
          detail={contact.emailDetail}
          value={OFFICIAL_CONTACT_EMAIL}
          link
          onClick={copyEmail}
        />
        {update ? (
          <Row
            title={cw.update.row}
            value={cw.update.available.replace('{version}', update.version)}
            link
            onClick={showUpdate}
          />
        ) : (
          <Row
            title={cw.update.row}
            value={checkingUpdate ? undefined : looked ? cw.update.upToDate : undefined}
            accessory={checkingUpdate ? <Checking /> : undefined}
            link={!checkingUpdate}
            onClick={checkingUpdate ? undefined : () => void recheckUpdate()}
          />
        )}
        {currentSettings && (
          <Row
            title={betaCopy.title}
            detail={betaCopy.detail}
            accessory={
              <Switch
                on={currentSettings.receiveBetaUpdates}
                label={betaCopy.title}
                change={(receiveBetaUpdates) => {
                  setLooked(false)
                  void settings.update({ ...currentSettings, receiveBetaUpdates })
                }}
              />
            }
          />
        )}
      </Group>
      <Group title={w.diagnostics} place={5}>
        <Row
          title={w.frames}
          value={status?.screenDrawing ? w.perSecond.replace('{n}', String(status.framesPerSecond)) : '—'}
        />
        <Row title={w.dropped} value={status ? String(status.droppedTotal) : '—'} />
        <Row title={w.cabGpu} detail={status?.cabAdapter ?? '—'} />
        <Row title={w.gameGpu} detail={status?.gameAdapter ?? w.waitingForGame} />
        <Row title={w.webview} value={status?.webviewVersion || '—'} />
        <Row title={w.log} detail="Documents\WestPlay\logs\plugin.log" />
        <Row title={w.appLog} detail={appLog ?? '—'} />
      </Group>
    </Panel>
  )
}

/** The report to copy: plain facts, in English (for whoever helps), nothing of the player's accounts. */
function report(version: string, status: HostStatus | null, games: GameInfo[], appLog: string | null): string {
  return [
    `MarkPlay ${version} (based on WestPlay v2.4.1)`,
    ...(games.length
      ? games.map((game) => `Game: ${GAME_NAMES[game.kind]} ${game.version ?? 'unknown'} (${game.dir})`)
      : ['Game: none set up']),
    `State: ${screenState(status)}`,
    `Engine: ${status?.error ? `stopped: ${status.error}` : status ? 'running' : 'starting'}`,
    `Game connected: ${status?.gameConnected ? (status.game ? GAME_NAMES[status.game] : 'yes') : 'no'}`,
    `Screen drawing: ${status?.screenDrawing ? `yes, ${status.framesPerSecond} fps` : 'no'}`,
    `Dropped frames: ${status?.droppedTotal ?? '—'}`,
    `GPU: ${status?.cabAdapter ?? '—'} (game: ${status?.gameAdapter ?? '—'}; all: ${
      status?.adapters.map((adapter) => adapter.name).join(', ') || '—'
    })`,
    `WebView2: ${status?.webviewVersion || '—'}`,
    `Map: ${status?.map.state ?? 'unknown'}`,
    `App log: ${appLog ?? 'not written'}`,
    `Windows: ${navigator.userAgent}`,
  ].join('\n')
}
