import { useContext } from 'react'
import { GAME_KINDS, GAME_NAMES } from '../setup'
import { setWestplayOpen } from '../useHostStatus'
import { Group, Note, Panel, Row, Status, Switch, Tick } from '../room/parts'
import { banner, WordsContext } from '../room/room'
import { GLOW, useScreenAt } from '../room/screen'
import { type PageProps, screenState } from './page'
import type { CoachSpeakers } from '../useSettings'

function rendererWarning(locale: string, renderer: 'opengl' | 'dx12'): { badge: string; title: string; text: string } {
  const name = renderer === 'opengl' ? 'OpenGL' : 'DirectX 12'
  const lower = locale.toLowerCase()
  if (lower.startsWith('zh-tw') || lower.startsWith('zh-hk') || lower.startsWith('zh-hant')) {
    return {
      badge: `${name}（不支援）`,
      title: `偵測到遊戲以 ${name} 啟動`,
      text: 'MarkPlay 目前僅支援 DirectX 11。請於 Steam 啟動選項改選「使用 DirectX 11 進行遊戲」，移除啟動參數中的 -rdevice gl／-rdevice dx12，或將 config.cfg 中的 uset r_device 改為 "dx11" 後重新啟動遊戲。',
    }
  }
  if (lower.startsWith('zh')) {
    return {
      badge: `${name}（不支持）`,
      title: `检测到游戏以 ${name} 启动`,
      text: 'MarkPlay 目前仅支持 DirectX 11。请在 Steam 启动选项中改选「使用 DirectX 11 运行」，移除启动参数中的 -rdevice gl／-rdevice dx12，或将 config.cfg 中的 uset r_device 改为 "dx11" 后重启游戏。',
    }
  }
  return {
    badge: `${name} (unsupported)`,
    title: `Game launched with ${name}`,
    text: 'MarkPlay currently supports DirectX 11 only. In Steam launch options choose "Play with DirectX 11", remove -rdevice gl / -rdevice dx12 from launch arguments, or set uset r_device "dx11" in config.cfg and restart the game.',
  }
}

/**
 * The truck's screen: where WestPlay is now (its headline), WestPlay on it or the truck's own, and the
 * connection from WestPlay to the game to the screen. On the room's screen, Home, and WestPlay saying the
 * same in a banner.
 */
export function ScreenPage({ status, settings, setup, cw }: PageProps) {
  const w = cw.screen
  const { words } = useContext(WordsContext)
  const state = screenState(status)
  const unsupportedRenderer =
    status?.gameRenderer === 'opengl' || status?.gameRenderer === 'dx12'
      ? rendererWarning(words.locale, status.gameRenderer)
      : null
  // Known once the cabin page has said (it owns the state): the switch waits for it.
  const open = status?.westplayOpen ?? null
  useScreenAt(
    state === 'original' ? 'dashboard' : 'home',
    GLOW.home,
    state === 'live'
      ? banner(w.banners.live)
      : state === 'original'
        ? banner(w.banners.original)
        : state === 'unsupported'
          ? banner(w.banners.unsupported)
          : state === 'notInCab'
            ? banner(w.banners.notInCab)
            : state === 'noGame'
              ? banner(w.banners.noGame, true)
              : null,
  )
  const fps = status?.framesPerSecond ?? 0
  // The game connected; else the games set up (else both).
  const kinds = status?.game ? [status.game] : setup.games.length ? setup.games.map((game) => game.kind) : GAME_KINDS
  return (
    <Panel place="page" title={w.titles[state]} sub={w.subs[state]}>
      <Group place={4}>
        <Row
          title={w.show}
          detail={w.showDetail}
          accessory={
            <Switch
              on={open ?? false}
              disabled={open === null || !status?.screenDrawing}
              label={w.show}
              change={(on) => {
                setWestplayOpen(on).catch((error: unknown) => console.error('WestPlay could not be switched', error))
              }}
            />
          }
        />
      </Group>
      <Group title={w.connection} place={5}>
        <Row
          title={w.engine}
          value={status?.error ? cw.values.failed : status ? w.engineRunning : w.engineStarting}
          accessory={<Status tone={status?.error ? 'bad' : status ? 'good' : 'busy'} />}
        />
        {kinds.map((kind) => {
          const connected = Boolean(status?.gameConnected && (!status?.game || status.game === kind))
          const showRenderer = Boolean(unsupportedRenderer && (!status?.game || status.game === kind))
          return (
            <Row
              key={kind}
              title={GAME_NAMES[kind]}
              value={showRenderer ? unsupportedRenderer!.badge : connected ? w.gameConnected : w.gameNotRunning}
              accessory={<Status tone={showRenderer ? 'bad' : connected ? 'good' : 'idle'} />}
            />
          )
        })}
        <Row
          title={w.truckScreen}
          value={
            state === 'unsupported'
              ? w.screenUnsupported
              : status?.screenDrawing
                ? w.screenLive.replace('{fps}', String(fps))
                : w.screenNotInView
          }
          accessory={
            <Status
              tone={
                state === 'unsupported'
                  ? 'idle'
                  : status?.screenDrawing
                    ? 'good'
                    : status?.gameConnected
                      ? 'busy'
                      : 'idle'
              }
            />
          }
        />
      </Group>
      {unsupportedRenderer && (
        <Note tone="bad">
          <b>{unsupportedRenderer.title}</b> {unsupportedRenderer.text}
        </Note>
      )}
      {status?.gameElevated && (
        <Note tone="bad">
          <b>{w.elevated.title}</b> {w.elevated.text}
        </Note>
      )}
      <GpuChooser status={status} settings={settings} cw={cw} />
      <CoachChooser status={status} settings={settings} cw={cw} />
      {status?.error && <Note tone="bad">{status.error}</Note>}
    </Panel>
  )
}

/**
 * The graphics card WestPlay's screen is drawn on: WestPlay's pick (the game's), or one the player chooses
 * when that one stutters, as iOS lists choices (a tick on the chosen, as the onboarding's game folders). The
 * one drawing it now says so; a choice starts WestPlay's screen again on that card. Only with more than one
 * card to choose from.
 */
function GpuChooser({ status, settings: state, cw }: Pick<PageProps, 'status' | 'settings' | 'cw'>) {
  const w = cw.screen
  const { settings, update } = state
  const adapters = status?.adapters ?? []
  if (!settings || adapters.length < 2) return null
  const chosen = adapters.some((adapter) => adapter.id === settings.graphics.gpu) ? settings.graphics.gpu : null
  const choose = (gpu: string | null) => {
    if (gpu !== settings.graphics.gpu) void update({ ...settings, graphics: { gpu } })
  }
  return (
    <>
      <Group title={cw.about.gpu} place={6}>
        <Row
          title={w.gpuAuto}
          detail={w.gpuAutoDetail}
          accessory={chosen === null ? <Tick key="auto" /> : undefined}
          onClick={() => choose(null)}
        />
        {adapters.map((adapter) => (
          <Row
            key={adapter.id}
            title={adapter.name}
            detail={adapter.name === status?.cabAdapter ? w.gpuInUse : undefined}
            accessory={chosen === adapter.id ? <Tick key={adapter.id} /> : undefined}
            onClick={() => choose(adapter.id)}
          />
        ))}
      </Group>
      <Note tone="calm">{w.gpuNote}</Note>
    </>
  )
}

/**
 * Which of a coach's speakers play (owner 2026-11-13): the driver's pair round the seat, or every unit over the
 * passengers' seats, as real coaches have a cockpit system and a passengers' one. A choice here, not in the cab; the
 * passengers' are many speakers at once, which a weak processor feels, so the note under it says how many in the coach
 * driven (its own count, from the host). Greyed out outside a coach (owner 2026-11-13).
 */
function CoachChooser({ status, settings: state, cw }: Pick<PageProps, 'status' | 'settings' | 'cw'>) {
  const w = cw.screen
  const { settings, update } = state
  if (!settings) return null
  const chosen = settings.sound.coach
  const count = status?.coachSpeakers ?? null
  const off = count === null
  const choose = (coach: CoachSpeakers) => {
    if (coach !== chosen) void update({ ...settings, sound: { ...settings.sound, coach } })
  }
  return (
    <>
      <Group title={w.coachSpeakers} place={7} disabled={off}>
        <Row
          title={w.coachDriver}
          detail={w.coachDriverDetail}
          accessory={chosen === 'driver' ? <Tick key="driver" /> : undefined}
          onClick={() => choose('driver')}
        />
        <Row
          title={w.coachPassengers}
          detail={w.coachPassengersDetail}
          accessory={chosen === 'passengers' ? <Tick key="passengers" /> : undefined}
          onClick={() => choose('passengers')}
        />
      </Group>
      <Note tone="calm" disabled={off}>
        {off ? w.coachNoteAny : w.coachNote.replace('{n}', String(count))}
      </Note>
    </>
  )
}
