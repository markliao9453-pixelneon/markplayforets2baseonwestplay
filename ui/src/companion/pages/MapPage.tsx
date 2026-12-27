import { useContext, useState } from 'react'
import { Button, Checking, Group, MapProgress, mapOf, Note, Panel, ProfileRow, Row, Switch, Tick } from '../room/parts'
import { GAME_NAMES, type ProfileCheck, prepareMapsAgain } from '../setup'
import { banner, WordsContext } from '../room/room'
import { GLOW, ON_SCREEN, useScreenAt, useTour } from '../room/screen'
import { list, percent } from '../onboarding/words'
import type { ProfileMap } from '../useHostStatus'
import { memoryNote, type PageProps, useGameCheck } from './page'
import { type MapChoice, PrepareMapsSheet } from './PrepareMapsSheet'
import { RadarSection } from './RadarSection'
import './radarSection.css'

/**
 * The map in the cab's Maps app: made from the player's own game, for the profile they play. Its state (built
 * when, or being built now, as in the onboarding), and each profile's map with its map mods. On the room's
 * screen, Maps with the player's map, zooming out and back in.
 */
/** A profile as it plays now: its map and map mods as the host worked them out at its last look (`live`), over
 * setup's check of the game, which may be older (owner 2026-11-07: a map mod turned off and saved in the game, the
 * page still named it). */
function livePlaying(profile: ProfileCheck, live: ProfileMap): ProfileCheck {
  if (live.map === undefined) return profile
  return { ...profile, map: live.map, mapMods: live.mapMods ?? [], unreadable: live.unreadable ?? 0 }
}

/** Friendly display title for built-in seasonal/event maps (e.g. Winterland `event2023`). */
function eventMapTitle(map: string | undefined): string {
  const key = (map ?? '').toLowerCase()
  if (key === 'event2023' || key === 'winterland') return 'Winterland'
  if (key === 'brackenreach') return 'Brackenreach'
  return map || 'Event Map'
}

/** MarkPlay's driving map option labels in Traditional Chinese, Simplified Chinese, and English. */
function mapDriveWords(locale: string) {
  if (locale.startsWith('zh-TW') || locale.startsWith('zh-Hant')) {
    return {
      optionsSection: '地圖顯示與效能設定',
      expand: '展開',
      collapse: '收合',
      fastOn: '加快準備地圖：開',
      fastOff: '加快準備地圖：關',
      mapCount: (n: number) => `${n} 個地圖`,
      buildingCount: (n: number) => `建置中 (${n})`,
      autoExpand: '行駛時自動展開地圖',
      autoExpandDetail: '開車超過 30 km/h 且未操作 30 秒後，自動隱藏右側卡片並放大儀表板地圖。',
      speedZoom: '依車速自動縮放地圖',
      speedZoomDetail: '高速行駛時自動拉遠視角；關閉後維持手動設定的固定縮放倍率。',
      playerNames: '顯示聯運成員名稱',
      playerNamesDetail: '在 TruckersMP 或 Convoy 聯運時於地圖上的其他卡車旁顯示玩家名稱。',
      smartZoom: '智慧車道與交流道放大',
      smartZoomDetail: '同向成員快速逼近或靠近大型複雜交流道時，自動切換至車道特寫視野。',
      targetFps: '幀率上限（效能模式）',
      targetFpsDetail: '即時切換 60 FPS（流暢）或 30 FPS（省電降負載），點擊即可切換。',
    }
  }
  if (locale.startsWith('zh')) {
    return {
      optionsSection: '地图显示与性能设置',
      expand: '展开',
      collapse: '收起',
      fastOn: '加快准备地图：开',
      fastOff: '加快准备地图：关',
      mapCount: (n: number) => `${n} 个地图`,
      buildingCount: (n: number) => `构建中 (${n})`,
      autoExpand: '行驶时自动展开地图',
      autoExpandDetail: '开车超过 30 km/h 且未操作 30 秒后，自动隐藏右侧卡片并放大仪表板地图。',
      speedZoom: '依车速自动缩放地图',
      speedZoomDetail: '高速行驶时自动拉远视角；关闭后保持手动设置的固定缩放倍率。',
      playerNames: '显示联运成员名称',
      playerNamesDetail: '在 TruckersMP 或 Convoy 联机时于地图上的其他卡车旁显示玩家名称。',
      smartZoom: '智慧车道与立交放大',
      smartZoomDetail: '同向成员快速逼近或接近复杂高速立交时，自动切换至车道特写视野。',
      targetFps: '帧率上限（性能模式）',
      targetFpsDetail: '实时切换 60 FPS（流畅）或 30 FPS（省电降负载），点击即可切换。',
    }
  }
  return {
    optionsSection: 'Map Display & Performance',
    expand: 'Expand',
    collapse: 'Collapse',
    fastOn: 'Fast build: On',
    fastOff: 'Fast build: Off',
    mapCount: (n: number) => `${n} ${n === 1 ? 'map' : 'maps'}`,
    buildingCount: (n: number) => `Building (${n})`,
    autoExpand: 'Auto-expand map while driving',
    autoExpandDetail: 'Hide the widget column and expand the Dashboard map after 30 s above 30 km/h.',
    speedZoom: 'Speed-based auto-zoom',
    speedZoomDetail: 'Automatically zoom out at highway speeds; turn off to keep a fixed manual zoom.',
    playerNames: 'Show multiplayer player names',
    playerNamesDetail: 'Display nearby TruckersMP and Convoy driver names next to trucks on the map.',
    smartZoom: 'Smart peer & interchange zoom',
    smartZoomDetail: 'Zoom into lane detail when same-direction peers approach or nearing complex interchanges.',
    targetFps: 'Frame Rate Cap',
    targetFpsDetail: 'Click to toggle capture and map pace live between 60 FPS and 30 FPS.',
  }
}

export function MapPage(props: PageProps) {
  const { status, cw, checks, setup, mapProgress } = props
  const { settings, update } = props.settings
  const { words } = useContext(WordsContext)
  const w = words.map
  const mw = mapDriveWords(words.locale)
  const map = status?.map ?? { state: 'unknown' as const }
  // The map being made now, and the bar: every map being made in this round, each an equal share (worked out
  // once, the sidebar showing the same: mapProgress.ts). Finished only once none is being made or waits.
  const { building, finished, shown } = mapProgress
  // Seen building on this visit: once it's ready, its stages stay up, all ticked.
  const [watched, setWatched] = useState(false)
  if (building && !watched) setWatched(true)
  const error = useGameCheck(props)

  useScreenAt(
    'maps',
    GLOW.maps,
    building
      ? {
          title: w.banners.building,
          detail: `${w.stages[building.stage].now} · ${percent(words, shown)}`,
          progress: shown,
        }
      : map.state === 'waitingForGame'
        ? banner(w.banners.waiting)
        : map.state === 'waitingForMemory'
          ? banner(cw.map.memory.banner)
          : map.state === 'failed'
            ? banner(w.banners.failed)
            : null,
  )
  useTour(
    map.state === 'ready'
      ? [
          { tap: ON_SCREEN.zoomOut, then: 700 },
          { tap: ON_SCREEN.zoomOut, then: 3200 },
          { tap: ON_SCREEN.zoomIn, then: 700 },
          { tap: ON_SCREEN.zoomIn, then: 4200 },
        ]
      : null,
    1800,
  )

  const title = building
    ? cw.map.titles.building
    : map.state === 'waitingForGame'
      ? cw.map.titles.waiting
      : map.state === 'waitingForMemory'
        ? cw.map.memory.title
        : map.state === 'failed'
          ? cw.map.titles.failed
          : map.state === 'noGame'
            ? cw.map.titles.noGame
            : cw.map.titles.ready
  const built = status?.mapBuilt
  // A map being made: the button waits for it. Once asked, it turns until a map is being made, or for a moment
  // (the game open, the maps wait for it to close).
  const [asked, setAsked] = useState(false)
  if (asked && building) setAsked(false)
  const ask = (folders?: string[]) => {
    setAsked(true)
    prepareMapsAgain(folders).then(
      () => setTimeout(() => setAsked(false), 2500),
      () => setAsked(false),
    )
  }
  // Each map once, with the profiles playing it (two games: its game's name first), for the player to pick from
  // when there's more than one (owner 2026-11-06); HVT's, never made, left out.
  const choices: (MapChoice & { names: string[] })[] = []
  for (const each of status?.profileMaps ?? []) {
    if (!each.folder) continue
    const game = setup.games.find((game) => game.kind === each.game)
    const profile = game ? checks[game.dir]?.profiles.find((profile) => profile.dir === each.dir) : undefined
    const isEvent = each.dir.startsWith('event:')
    const name = each.truckersmp
      ? each.promods
        ? 'TruckersMP ProMods'
        : 'TruckersMP'
      : isEvent
        ? eventMapTitle(each.map)
        : profile?.name
    if (!name) continue
    const known = choices.find((choice) => choice.folder === each.folder)
    if (known) {
      known.names.push(name)
      known.title = list(words, known.names)
      continue
    }
    const map =
      profile && !each.truckersmp
        ? mapOf(words, livePlaying(profile, each))
        : isEvent
          ? eventMapTitle(each.map)
          : words.check.baseMap
    choices.push({
      folder: each.folder,
      names: [name],
      title: name,
      detail: setup.games.length > 1 ? `${GAME_NAMES[each.game]} · ${map}` : map,
    })
  }
  const [picking, setPicking] = useState(false)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [openGames, setOpenGames] = useState<Record<string, boolean>>({})
  const toggleGame = (key: string) => setOpenGames((prev) => ({ ...prev, [key]: !prev[key] }))
  const again = () => (choices.length > 1 ? setPicking(true) : ask())
  return (
    <Panel
      place="page"
      title={title}
      sub={cw.map.sub}
      action={
        map.state !== 'noGame' &&
        map.state !== 'unknown' && (
          <Button glass onClick={again} busy={asked} disabled={building !== null}>
            {cw.map.prepareAgain}
          </Button>
        )
      }
    >
      {(building || (watched && finished)) && (
        <MapProgress shown={shown} stage={building?.stage ?? null} finished={!building && finished} />
      )}
      {map.state === 'ready' && !watched && !building && (
        <Group place={4}>
          <Row
            title={cw.map.inCab}
            detail={
              built
                ? cw.map.built.replace(
                    '{date}',
                    new Intl.DateTimeFormat(words.locale, { dateStyle: 'medium' }).format(new Date(built * 1000)),
                  )
                : cw.map.notBuilt
            }
            accessory={<Tick done />}
          />
        </Group>
      )}
      {map.state === 'waitingForGame' && (
        <Note>
          <b>{w.waiting.title}</b> {w.waiting.text}
        </Note>
      )}
      {map.state === 'waitingForMemory' && (
        <Note>
          <b>{cw.map.memory.note.title}</b> {memoryNote(cw, words.locale, map.needed, map.free)}
        </Note>
      )}
      {map.state === 'failed' && <Note tone="bad">{map.error}</Note>}
      {settings && (
        <Group title={mw.optionsSection} place={4}>
          <button
            type="button"
            className="rs-collapse-toggle"
            aria-expanded={optionsOpen}
            onClick={() => setOptionsOpen((open) => !open)}
          >
            <span className="rs-folder-meta">
              <span className="rs-folder-title">{mw.optionsSection}</span>
              <span className="rs-folder-sub">
                {settings.map.targetFps <= 30 ? '30 FPS' : '60 FPS'} · {settings.map.fast ? mw.fastOn : mw.fastOff}
              </span>
            </span>
            <span className="rs-collapse-right">
              <span className="rs-collapse-label">{optionsOpen ? mw.collapse : mw.expand}</span>
              <span className="rs-chevron" data-open={optionsOpen || undefined} aria-hidden>
                ▾
              </span>
            </span>
          </button>
          {optionsOpen && (
            <div className="rs-collapse-body">
              <Row
                title={cw.map.buildings}
                detail={cw.map.buildingsDetail}
                accessory={
                  <Switch
                    on={settings.map.buildings}
                    label={cw.map.buildings}
                    change={(buildings) => update({ ...settings, map: { ...settings.map, buildings } })}
                  />
                }
              />
              <Row
                title={cw.map.roads}
                detail={cw.map.roadsDetail}
                accessory={
                  <Switch
                    on={settings.map.roads}
                    label={cw.map.roads}
                    change={(roads) => update({ ...settings, map: { ...settings.map, roads } })}
                  />
                }
              />
              <Row
                title={cw.map.fast}
                detail={cw.map.fastDetail}
                accessory={
                  <Switch
                    on={settings.map.fast}
                    label={cw.map.fast}
                    change={(fast) => update({ ...settings, map: { ...settings.map, fast } })}
                  />
                }
              />
              <Row
                title={mw.autoExpand}
                detail={mw.autoExpandDetail}
                accessory={
                  <Switch
                    on={settings.map.autoExpand}
                    label={mw.autoExpand}
                    change={(autoExpand) => update({ ...settings, map: { ...settings.map, autoExpand } })}
                  />
                }
              />
              <Row
                title={mw.speedZoom}
                detail={mw.speedZoomDetail}
                accessory={
                  <Switch
                    on={settings.map.speedZoom}
                    label={mw.speedZoom}
                    change={(speedZoom) => update({ ...settings, map: { ...settings.map, speedZoom } })}
                  />
                }
              />
              <Row
                title={mw.playerNames}
                detail={mw.playerNamesDetail}
                accessory={
                  <Switch
                    on={settings.map.playerNames}
                    label={mw.playerNames}
                    change={(playerNames) => update({ ...settings, map: { ...settings.map, playerNames } })}
                  />
                }
              />
              <Row
                title={mw.smartZoom}
                detail={mw.smartZoomDetail}
                accessory={
                  <Switch
                    on={settings.map.smartZoom}
                    label={mw.smartZoom}
                    change={(smartZoom) => update({ ...settings, map: { ...settings.map, smartZoom } })}
                  />
                }
              />
              <Row
                title={mw.targetFps}
                detail={mw.targetFpsDetail}
                value={settings.map.targetFps <= 30 ? '30 FPS' : '60 FPS'}
                link
                onClick={() =>
                  update({
                    ...settings,
                    map: { ...settings.map, targetFps: settings.map.targetFps <= 30 ? 60 : 30 },
                  })
                }
              />
            </div>
          )}
        </Group>
      )}
      {settings && <RadarSection settings={settings} update={update} locale={words.locale} />}
      {(setup.games.length ? setup.games : [null]).map((game, at) => {
        const check = game ? checks[game.dir] : undefined
        // Each game's own profiles' maps (with two games, its name over them).
        const maps = (status?.profileMaps ?? []).filter((each) => !game || each.game === game.kind)
        const gameKey = game?.dir ?? 'none'
        const sectionTitle = game && setup.games.length > 1 ? GAME_NAMES[game.kind] : cw.map.profiles
        const isOpen = Boolean(openGames[gameKey])
        const totalItems =
          (check?.profiles.length ?? 0) +
          maps.filter((each) => each.truckersmp || each.dir.startsWith('event:')).length
        const buildingItems = maps.filter((each) => each.status.state === 'building').length
        const summary = buildingItems > 0 ? mw.buildingCount(buildingItems) : check ? mw.mapCount(totalItems) : (error ?? cw.map.checking)
        return (
          <Group key={gameKey} title={sectionTitle} place={7 + at}>
            <button
              type="button"
              className="rs-collapse-toggle"
              aria-expanded={isOpen}
              onClick={() => toggleGame(gameKey)}
            >
              <span className="rs-folder-meta">
                <span className="rs-folder-title">{sectionTitle}</span>
                <span className="rs-folder-sub">{summary}</span>
              </span>
              <span className="rs-collapse-right">
                <span className="rs-collapse-label">{isOpen ? mw.collapse : mw.expand}</span>
                <span className="rs-chevron" data-open={isOpen || undefined} aria-hidden>
                  ▾
                </span>
              </span>
            </button>
            {isOpen && (
              <div className="rs-collapse-body">
                {check ? (
                  check.profiles.length ? (
                    [
                      ...check.profiles.map((profile) => {
                        const map = maps.find((each) => each.dir === profile.dir)
                        return (
                          <ProfileRow
                            key={profile.dir}
                            profile={map ? livePlaying(profile, map) : profile}
                            map={map?.status}
                            leftOut={map?.leftOut}
                          />
                        )
                      }),
                      // TruckersMP's, with TruckersMP installed: the game's map with TruckersMP's own over it, which
                      // every profile plays there (no profile's mods load on TruckersMP); and its ProMods servers', once
                      // the player played on one.
                      ...maps
                        .filter((each) => each.truckersmp)
                        .map((each) => (
                          <ProfileRow
                            key={`${each.dir}#${each.promods ? 'promods' : ''}`}
                            profile={{
                              name: each.promods ? 'TruckersMP ProMods' : 'TruckersMP',
                              dir: each.dir,
                              map: each.game === 'ats' ? 'usa' : 'europe',
                              mapMods: [],
                              unreadable: 0,
                            }}
                            map={each.status}
                            leftOut={each.leftOut}
                          />
                        )),
                      ...maps
                        .filter((each) => each.dir.startsWith('event:'))
                        .map((each) => (
                          <ProfileRow
                            key={each.dir}
                            profile={{
                              name: eventMapTitle(each.map),
                              dir: each.dir,
                              map: each.map ?? 'event2023',
                              mapMods: [],
                              unreadable: 0,
                            }}
                            map={each.status}
                            leftOut={each.leftOut}
                          />
                        )),
                    ]
                  ) : (
                    <Row title={words.check.noProfiles} detail={words.check.noProfilesDetail} />
                  )
                ) : (
                  <Row title={error ?? cw.map.checking} accessory={error ? undefined : <Checking />} />
                )}
              </div>
            )}
          </Group>
        )
      })}
      {picking && (
        <PrepareMapsSheet
          cw={cw}
          maps={choices}
          close={() => setPicking(false)}
          prepare={(folders) => {
            setPicking(false)
            ask(folders.length === choices.length ? undefined : folders)
          }}
        />
      )}
    </Panel>
  )
}
