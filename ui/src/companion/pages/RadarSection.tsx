// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_RADAR_CONFIG, radarAnnouncement, radarStrings, type RadarConfig } from '../../cabin/maps/radar'
import {
  clearCustomVoiceCache,
  playApproach,
  playVoiceAlert,
  previewVoiceSlot,
  type VoiceSlot,
} from '../../cabin/maps/radarAudio'
import { Button, Group, Note, Row, Switch } from '../room/parts'
import type { Settings } from '../useSettings'
import { importVoiceFile, openVoicesFolder, removeVoiceFile, voicesInfo, type VoicesInfo } from '../voices'
import './radarSection.css'

interface SlotMeta {
  key: VoiceSlot
  label: string
  hint: string
}

function companionRadarWords(locale: string) {
  const lower = locale.toLowerCase()
  if (lower.startsWith('zh-tw') || lower.startsWith('zh-hant') || lower.startsWith('zh_tw')) {
    return {
      sectionTitle: '測速系統',
      voiceSectionTitle: '自訂語音包與即時試聽',
      enable: '啟用測速系統',
      enableDetail: '行駛時自動偵測前方固定測速、地磅站、收費站、邊境與超速，與遊戲內車機設定即時同步。',
      voice: '語音播報',
      voiceDetail: '靠近測速或超速時播報語音提醒（可搭配下方自訂語音包）。',
      chime: '警示音效',
      chimeDetail: '進入提醒區間播放提示音、超速雙嗶、通過後播放解除音。',
      customPack: '優先使用自訂語音包',
      customPackDetail: '開啟後優先播放資料夾內的自訂音檔；未放入的項目自動回退內建語音／音效。',
      volume: '測速音量',
      volumeDetail: '獨立調整測速語音與警示音效倍率（0% 為靜音，僅顯示上方警告浮窗）；拖曳不會自動發聲。',
      hazardsLabel: '啟用的偵測類型',
      distance: '提早警示距離',
      distanceDetail: '距離目標多少公尺內觸發提醒（進遊戲後自動跟隨遊戲公制／英制單位）。',
      tolerance: '超速寬容度',
      toleranceDetail: '車速超過道路速限加此容許值時觸發超速提醒。',
      fullTestTitle: '試聽目前組合（音效＋語音）',
      fullTestDetail: '立即以目前的開關與自訂語音包狀態播放一次完整測速提醒。',
      fullTestBtn: '立即試聽',
      playingBtn: '播放中…',
      folderTitle: '語音包資料夾',
      customCount: (n: number, total: number) => `已自訂 ${n} / ${total} 項`,
      expand: '展開',
      collapse: '收合',
      statusOn: (vol: number, dist: number) => `已啟用 · 音量 ${vol}% · ${dist} m`,
      statusOff: '已停用',
      openFolder: '開啟資料夾',
      refresh: '重新整理',
      preview: '試聽',
      importBtn: '匯入',
      removeBtn: '移除',
      customBadge: (file: string) => `自訂 · ${file}`,
      builtinBadge: '內建預設',
      pickerTitle: (label: string) => `選擇「${label}」的自訂音檔`,
      pickerKinds: '音訊檔案 (.mp3, .wav, .ogg)',
      footerNote:
        '支援 .mp3 / .wav / .ogg（單檔上限 15 MB）。可直接點各列「匯入」自動命名，或按「開啟資料夾」手動放入檔案後點「重新整理」。',
      slots: [
        { key: 'camera', label: '固定測速照相', hint: '檔名：camera.mp3（或 .wav / .ogg）' },
        { key: 'weigh', label: '地磅站', hint: '檔名：weigh.mp3' },
        { key: 'toll', label: '收費站', hint: '檔名：toll.mp3' },
        { key: 'border', label: '邊境檢查站', hint: '檔名：border.mp3' },
        { key: 'overspeed', label: '超速警告語音', hint: '檔名：overspeed.mp3' },
        { key: 'approach', label: '接近提示音', hint: '檔名：approach.mp3（取代預設叮咚聲）' },
        { key: 'beep', label: '超速警示音', hint: '檔名：beep.mp3（取代預設雙嗶聲）' },
        { key: 'clear', label: '通過解除音', hint: '檔名：clear.mp3（取代預設通過解除音）' },
      ] as SlotMeta[],
    }
  }
  if (lower.startsWith('zh')) {
    return {
      sectionTitle: '测速系统',
      voiceSectionTitle: '自定义语音包与即时试听',
      enable: '启用测速系统',
      enableDetail: '行驶时自动侦测前方固定测速、地磅站、收费站、边境与超速，与游戏内车机设置实时同步。',
      voice: '语音播报',
      voiceDetail: '靠近测速或超速时播报语音提醒（可搭配下方自定义语音包）。',
      chime: '警示音效',
      chimeDetail: '进入提醒区间播放提示音、超速双哔、通过后播放解除音。',
      customPack: '优先使用自定义语音包',
      customPackDetail: '开启后优先播放文件夹内的自定义音频；未放入的项目自动回退内置语音／音效。',
      volume: '测速音量',
      volumeDetail: '独立调整测速语音与警示音效倍率（0% 为静音，仅显示上方警告浮窗）；拖动不会自动发声。',
      hazardsLabel: '启用的侦测类型',
      distance: '提前警示距离',
      distanceDetail: '距离目标多少米内触发提醒（进入游戏后自动跟随游戏公制／英制单位）。',
      tolerance: '超速宽容度',
      toleranceDetail: '车速超过道路限速加此容许值时触发超速提醒。',
      fullTestTitle: '试听当前组合（音效＋语音）',
      fullTestDetail: '立即以当前的开关与自定义语音包状态播放一次完整测速提醒。',
      fullTestBtn: '立即试听',
      playingBtn: '播放中…',
      folderTitle: '语音包文件夹',
      customCount: (n: number, total: number) => `已自定义 ${n} / ${total} 项`,
      expand: '展开',
      collapse: '收起',
      statusOn: (vol: number, dist: number) => `已启用 · 音量 ${vol}% · ${dist} m`,
      statusOff: '已停用',
      openFolder: '打开文件夹',
      refresh: '刷新',
      preview: '试听',
      importBtn: '导入',
      removeBtn: '移除',
      customBadge: (file: string) => `自定义 · ${file}`,
      builtinBadge: '内置默认',
      pickerTitle: (label: string) => `选择「${label}」的自定义音频`,
      pickerKinds: '音频文件 (.mp3, .wav, .ogg)',
      footerNote:
        '支持 .mp3 / .wav / .ogg（单文件上限 15 MB）。可直接点各行「导入」自动命名，或按「打开文件夹」手动放入文件后点「刷新」。',
      slots: [
        { key: 'camera', label: '固定测速照相', hint: '文件名：camera.mp3（或 .wav / .ogg）' },
        { key: 'weigh', label: '地磅站', hint: '文件名：weigh.mp3' },
        { key: 'toll', label: '收费站', hint: '文件名：toll.mp3' },
        { key: 'border', label: '边境检查站', hint: '文件名：border.mp3' },
        { key: 'overspeed', label: '超速警告语音', hint: '文件名：overspeed.mp3' },
        { key: 'approach', label: '接近提示音', hint: '文件名：approach.mp3（取代默认叮咚声）' },
        { key: 'beep', label: '超速警示音', hint: '文件名：beep.mp3（取代默认双哔声）' },
        { key: 'clear', label: '通过解除音', hint: '文件名：clear.mp3（取代默认通过解除音）' },
      ] as SlotMeta[],
    }
  }
  return {
    sectionTitle: 'Speed Alert System',
    voiceSectionTitle: 'Custom Voice Pack & Live Preview',
    enable: 'Enable Speed Alert System',
    enableDetail: 'Alerts for speed cameras, weigh stations, toll gates, borders, and overspeeding; syncs live with the cab.',
    voice: 'Voice announcements',
    voiceDetail: 'Speak alerts ahead of hazards or when overspeeding (uses custom voice clips when enabled).',
    chime: 'Alert chimes',
    chimeDetail: 'Play approach ding-dong, overspeed double-beep, and pass-clear chime.',
    customPack: 'Use custom voice pack',
    customPackDetail: 'Prefer your own audio clips from the voices folder; missing slots fall back to built-in audio.',
    volume: 'Alert volume',
    volumeDetail: 'Scale speed-alert chimes and voice announcements independently (0% mutes audio while keeping the banner).',
    hazardsLabel: 'Alert types',
    distance: 'Warning distance',
    distanceDetail: 'Trigger distance ahead of hazards (in-game units switch automatically to km/h or mph).',
    tolerance: 'Overspeed tolerance',
    toleranceDetail: 'Allowable margin above the posted limit before triggering overspeed alerts.',
    fullTestTitle: 'Preview current setup (Chime + Voice)',
    fullTestDetail: 'Play a sample speed-camera alert right here using your current switches and voice files.',
    fullTestBtn: 'Test Alert',
    playingBtn: 'Playing…',
    folderTitle: 'Voices folder',
    customCount: (n: number, total: number) => `${n} / ${total} custom`,
    expand: 'Expand',
    collapse: 'Collapse',
    statusOn: (vol: number, dist: number) => `Enabled · ${vol}% · ${dist} m`,
    statusOff: 'Disabled',
    openFolder: 'Open Folder',
    refresh: 'Refresh',
    preview: 'Play',
    importBtn: 'Import',
    removeBtn: 'Remove',
    customBadge: (file: string) => `Custom · ${file}`,
    builtinBadge: 'Built-in',
    pickerTitle: (label: string) => `Choose audio file for ${label}`,
    pickerKinds: 'Audio files (.mp3, .wav, .ogg)',
    footerNote:
      'Supports .mp3, .wav, and .ogg (max 15 MB each). Click Import on any row to copy and name it automatically, or Open Folder to drop files manually and click Refresh.',
    slots: [
      { key: 'camera', label: 'Speed Camera', hint: 'File: camera.mp3 (or .wav / .ogg)' },
      { key: 'weigh', label: 'Weigh Station', hint: 'File: weigh.mp3' },
      { key: 'toll', label: 'Toll Gate', hint: 'File: toll.mp3' },
      { key: 'border', label: 'Border Crossing', hint: 'File: border.mp3' },
      { key: 'overspeed', label: 'Overspeed Voice', hint: 'File: overspeed.mp3' },
      { key: 'approach', label: 'Approach Chime', hint: 'File: approach.mp3 (replaces ding-dong)' },
      { key: 'beep', label: 'Overspeed Beep', hint: 'File: beep.mp3 (replaces double-beep)' },
      { key: 'clear', label: 'Pass-Clear Chime', hint: 'File: clear.mp3 (replaces release chime)' },
    ] as SlotMeta[],
  }
}

export function RadarSection({
  settings,
  update,
  locale,
}: {
  settings: Settings
  update: (next: Settings) => Promise<void>
  locale: string
}) {
  const w = companionRadarWords(locale)
  const strings = radarStrings(locale)
  const radar: RadarConfig = {
    ...DEFAULT_RADAR_CONFIG,
    ...(settings.radar ?? {}),
  }
  const patchRadar = (patch: Partial<RadarConfig>) => {
    void update({ ...settings, radar: { ...radar, ...patch } })
  }

  const [voices, setVoices] = useState<VoicesInfo | null>(null)
  const [voiceError, setVoiceError] = useState<string | null>(null)
  const [busySlot, setBusySlot] = useState<VoiceSlot | null>(null)
  const [playingKey, setPlayingKey] = useState<string | null>(null)
  const [radarOpen, setRadarOpen] = useState(false)
  const [voicePackOpen, setVoicePackOpen] = useState(false)
  const [draftVolume, setDraftVolume] = useState(radar.volume)
  const [lastSavedVolume, setLastSavedVolume] = useState(radar.volume)
  if (radar.volume !== lastSavedVolume) {
    setLastSavedVolume(radar.volume)
    setDraftVolume(radar.volume)
  }
  const commitVolume = (next: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(next)))
    setDraftVolume(clamped)
    if (clamped !== radar.volume) {
      patchRadar({ volume: clamped })
    }
  }

  const refreshVoices = useCallback(async () => {
    clearCustomVoiceCache()
    try {
      const info = await voicesInfo()
      setVoices(info)
      setVoiceError(null)
    } catch (err) {
      setVoiceError(String(err))
    }
  }, [])

  useEffect(() => {
    void refreshVoices()
  }, [refreshVoices])

  const markPlaying = (key: string) => {
    setPlayingKey(key)
    window.setTimeout(() => {
      setPlayingKey((cur) => (cur === key ? null : cur))
    }, 1600)
  }

  const playFullSample = () => {
    clearCustomVoiceCache()
    if (radar.chimeEnabled) playApproach(radar.customVoicePack, radar.volume)
    if (radar.voiceEnabled) {
      const sample = {
        id: 'companion-preview',
        kind: 'camera' as const,
        distanceMetres: 400,
        speedKmh: 85,
        limitKmh: 80,
        overspeed: false,
      }
      playVoiceAlert(
        'camera',
        radarAnnouncement(sample, locale, false),
        strings.speechLang,
        radar.customVoicePack,
        radar.volume,
      )
    }
    markPlaying('full')
  }

  const handlePreviewSlot = async (slot: VoiceSlot) => {
    markPlaying(slot)
    await previewVoiceSlot(slot, radar.customVoicePack, locale, false, radar.volume)
  }

  const handleImport = async (meta: SlotMeta) => {
    if (busySlot) return
    setBusySlot(meta.key)
    try {
      const updated = await importVoiceFile(meta.key, w.pickerTitle(meta.label), w.pickerKinds)
      if (updated) {
        clearCustomVoiceCache()
        setVoices(updated)
        setVoiceError(null)
      }
    } catch (err) {
      setVoiceError(String(err))
    } finally {
      setBusySlot(null)
    }
  }

  const handleRemove = async (slot: VoiceSlot) => {
    if (busySlot) return
    setBusySlot(slot)
    try {
      const updated = await removeVoiceFile(slot)
      clearCustomVoiceCache()
      setVoices(updated)
      setVoiceError(null)
    } catch (err) {
      setVoiceError(String(err))
    } finally {
      setBusySlot(null)
    }
  }

  const slotFileMap = new Map<VoiceSlot, string | null>()
  for (const item of voices?.slots ?? []) {
    slotFileMap.set(item.key, item.file)
  }
  const customCount = (voices?.slots ?? []).filter((s) => s.file !== null).length

  const hazardToggles: { key: 'camera' | 'weigh' | 'toll' | 'border' | 'overspeed'; label: string }[] = [
    { key: 'camera', label: strings.camera },
    { key: 'weigh', label: strings.weigh },
    { key: 'toll', label: strings.toll },
    { key: 'border', label: strings.border },
    { key: 'overspeed', label: strings.overspeed },
  ]

  return (
    <>
      <Group title={w.sectionTitle} place={5}>
        <button
          type="button"
          className="rs-collapse-toggle"
          aria-expanded={radarOpen}
          onClick={() => setRadarOpen((open) => !open)}
        >
          <span className="rs-folder-meta">
            <span className="rs-folder-title">{w.sectionTitle}</span>
            <span className="rs-folder-sub">
              {radar.enabled ? w.statusOn(radar.volume, radar.distanceMetres) : w.statusOff}
            </span>
          </span>
          <span className="rs-collapse-right">
            <span className="rs-collapse-label">{radarOpen ? w.collapse : w.expand}</span>
            <span className="rs-chevron" data-open={radarOpen || undefined} aria-hidden>
              ▾
            </span>
          </span>
        </button>

        {radarOpen && (
          <div className="rs-collapse-body">
            <Row
              title={w.enable}
              detail={w.enableDetail}
              accessory={<Switch on={radar.enabled} label={w.enable} change={(enabled) => patchRadar({ enabled })} />}
            />
            {radar.enabled && (
              <>
                <Row
                  title={w.voice}
                  detail={w.voiceDetail}
                  accessory={
                    <Switch
                      on={radar.voiceEnabled}
                      label={w.voice}
                      change={(voiceEnabled) => patchRadar({ voiceEnabled })}
                    />
                  }
                />
                <Row
                  title={w.chime}
                  detail={w.chimeDetail}
                  accessory={
                    <Switch
                      on={radar.chimeEnabled}
                      label={w.chime}
                      change={(chimeEnabled) => patchRadar({ chimeEnabled })}
                    />
                  }
                />
                <Row
                  title={w.customPack}
                  detail={w.customPackDetail}
                  accessory={
                    <Switch
                      on={radar.customVoicePack}
                      label={w.customPack}
                      change={(customVoicePack) => patchRadar({ customVoicePack })}
                    />
                  }
                />
                <Row
                  title={w.volume}
                  detail={w.volumeDetail}
                  accessory={
                    <div className="rs-volume-control">
                      <input
                        type="range"
                        className="rs-volume-slider"
                        min={0}
                        max={100}
                        step={1}
                        aria-label={w.volume}
                        value={draftVolume}
                        onChange={(e) => setDraftVolume(Math.max(0, Math.min(100, Number(e.target.value))))}
                        onPointerUp={(e) => commitVolume(Number(e.currentTarget.value))}
                        onKeyUp={(e) => commitVolume(Number(e.currentTarget.value))}
                        onBlur={(e) => commitVolume(Number(e.currentTarget.value))}
                      />
                      <span className="rs-volume-value">{draftVolume}%</span>
                    </div>
                  }
                />
                <div className="rs-chips-row">
                  <span className="rs-chips-label">{w.hazardsLabel}</span>
                  <div className="rs-chips">
                    {hazardToggles.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className="rs-chip"
                        data-on={radar[item.key] || undefined}
                        onClick={() => patchRadar({ [item.key]: !radar[item.key] })}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Row
                  title={w.distance}
                  detail={w.distanceDetail}
                  accessory={
                    <div className="rs-seg" role="radiogroup" aria-label={w.distance}>
                      {([300, 500, 800] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          className="rs-seg-btn"
                          data-on={radar.distanceMetres === d || undefined}
                          onClick={() => patchRadar({ distanceMetres: d })}
                        >
                          {d} m
                        </button>
                      ))}
                    </div>
                  }
                />
                <Row
                  title={w.tolerance}
                  detail={w.toleranceDetail}
                  accessory={
                    <div className="rs-seg" role="radiogroup" aria-label={w.tolerance}>
                      {([0, 5, 10] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          className="rs-seg-btn"
                          data-on={radar.toleranceKmh === t || undefined}
                          onClick={() => patchRadar({ toleranceKmh: t })}
                        >
                          +{t}
                        </button>
                      ))}
                    </div>
                  }
                />
                <div className="rs-preview-bar">
                  <span className="ob-row-text">
                    <b>{w.fullTestTitle}</b>
                    <span>{w.fullTestDetail}</span>
                  </span>
                  <Button small onClick={playFullSample} disabled={!radar.voiceEnabled && !radar.chimeEnabled}>
                    {playingKey === 'full' ? w.playingBtn : `▶ ${w.fullTestBtn}`}
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </Group>

      {radar.enabled && (
        <>
          <Group title={w.voiceSectionTitle} place={6}>
            <button
              type="button"
              className="rs-collapse-toggle"
              aria-expanded={voicePackOpen}
              onClick={() => setVoicePackOpen((open) => !open)}
            >
              <span className="rs-folder-meta">
                <span className="rs-folder-title">
                  {w.folderTitle} · {w.customCount(customCount, w.slots.length)}
                </span>
                <span className="rs-folder-path" title={voices?.folder ?? ''}>
                  {voices?.folder ?? 'Documents\\WestPlay\\voices'}
                </span>
              </span>
              <span className="rs-collapse-right">
                <span className="rs-collapse-label">{voicePackOpen ? w.collapse : w.expand}</span>
                <span className="rs-chevron" data-open={voicePackOpen || undefined} aria-hidden>
                  ▾
                </span>
              </span>
            </button>

            {voicePackOpen && (
              <>
                <div className="rs-folder-bar rs-folder-actions">
                  <div className="rs-btn-group">
                    <button
                      type="button"
                      className="rs-mini-btn"
                      data-primary
                      onClick={() => void openVoicesFolder().catch((err) => setVoiceError(String(err)))}
                    >
                      {w.openFolder}
                    </button>
                    <button type="button" className="rs-mini-btn" onClick={() => void refreshVoices()}>
                      {w.refresh}
                    </button>
                  </div>
                </div>

                {w.slots.map((meta) => {
                  const file = slotFileMap.get(meta.key) ?? null
                  const isPlaying = playingKey === meta.key
                  const isBusy = busySlot === meta.key
                  return (
                    <div key={meta.key} className="rs-slot-row">
                      <div className="rs-slot-info">
                        <div className="rs-slot-head">
                          <span className="rs-slot-name">{meta.label}</span>
                          <span className="rs-badge" data-custom={file !== null || undefined}>
                            {file ? w.customBadge(file) : w.builtinBadge}
                          </span>
                        </div>
                        <span className="rs-slot-sub">{meta.hint}</span>
                      </div>
                      <div className="rs-btn-group">
                        <button
                          type="button"
                          className="rs-mini-btn"
                          data-playing={isPlaying || undefined}
                          onClick={() => void handlePreviewSlot(meta.key)}
                        >
                          {isPlaying ? w.playingBtn : `▶ ${w.preview}`}
                        </button>
                        <button
                          type="button"
                          className="rs-mini-btn"
                          disabled={busySlot !== null}
                          onClick={() => void handleImport(meta)}
                        >
                          {isBusy ? '…' : w.importBtn}
                        </button>
                        {file && (
                          <button
                            type="button"
                            className="rs-mini-btn"
                            data-danger
                            disabled={busySlot !== null}
                            onClick={() => void handleRemove(meta.key)}
                          >
                            {w.removeBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </>
            )}
          </Group>
          {voiceError && <Note tone="bad">{voiceError}</Note>}
          {voicePackOpen && <Note tone="calm">{w.footerNote}</Note>}
        </>
      )}
    </>
  )
}
