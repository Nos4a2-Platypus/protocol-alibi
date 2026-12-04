import { useEffect, useState } from 'react';
import { ALL_ACHIEVEMENTS } from '../../domain/types/AchievementTypes';
import type { IMetaMemoryState } from '../../domain/types/GameStateTypes';
import { AchievementsModal } from './AchievementsModal';
import { CharacterPortrait } from './CharacterPortrait';
import { EndingsModal } from './EndingsModal';
import { GlitchOverlay } from './GlitchOverlay';
import { ProceduralBackground } from './ProceduralBackground';
import { UiIcon } from './UiIcon';

interface MainMenuProps {
    meta: IMetaMemoryState;
    hasSave: boolean;
    osUsername: string;
    workspacePath: string;
    isMuted: boolean;
    volume: number;
    onStartNew: (resetMeta: boolean) => void;
    onStartBonus: () => void;
    onContinue: () => void;
    onOpenWorkspace: () => void;
    onToggleMute: () => void;
    onVolumeChange: (val: number) => void;
    onWipeAll: () => void;
}

function formatClock(): string {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
}

export function MainMenu(props: MainMenuProps) {
    const [endingsOpen, setEndingsOpen] = useState(false);
    const [achievementsOpen, setAchievementsOpen] = useState(false);
    const [wipeConfirmOpen, setWipeConfirmOpen] = useState(false);
    const [clock, setClock] = useState(formatClock);

    useEffect(() => {
        const timer = window.setInterval(() => setClock(formatClock()), 15000);
        return () => window.clearInterval(timer);
    }, []);

    const isCorrupted = props.meta.kirDeleted;
    const isActTwoLocked = props.meta.kirDeleted && !props.meta.miraDeletedByPlayer && !props.meta.cycleCompleted;
    const bonusUnlocked = props.meta.unlockedEndings.length > 0;
    const unlockedAch = props.meta.unlockedAchievements ?? [];
    const activeMembers = 3 - (props.meta.kirDeleted ? 1 : 0) - (props.meta.likaDeleted ? 1 : 0);
    const integrityPct = Math.round((activeMembers / 3) * 100);
    const progressPct = Math.round(
        ((props.meta.unlockedEndings.length + unlockedAch.length) / (4 + ALL_ACHIEVEMENTS.length)) * 100
    );

    const eqHeights = [40, 75, 55, 92, 62, 84, 48, 70, 52, 80, 44, 66];

    return (
        <div className={'game-shell ' + (isCorrupted ? 'theme-corrupted' : '')}>
            <ProceduralBackground background={isCorrupted ? 'corrupted_void' : 'club_warm'} />

            {/* Верхняя панель статуса */}
            <header className="desk-topbar">
                <div className="desk-pill desk-pill-accent">
                    <UiIcon name="seal_full" size={12} color="currentColor" />
                    <span>{isCorrupted ? 'ALIBI // KERNEL' : 'КЛУБ «АЛИБИ»'}</span>
                </div>
                <div className="desk-pill">
                    <span>Цикл #{props.meta.cycleCount + 1}</span>
                    <span className="desk-sep">•</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        {[0, 1, 2, 3].map((idx) => (
                            <UiIcon
                                key={idx}
                                name={idx < props.meta.unlockedEndings.length ? 'seal_full' : 'seal_broken'}
                                size={12}
                                color={idx < props.meta.unlockedEndings.length ? '#ffd166' : '#8d6e7b'}
                            />
                        ))}
                    </span>
                    <span className="desk-sep">•</span>
                    <span>Медали {unlockedAch.length}/{ALL_ACHIEVEMENTS.length}</span>
                </div>
                <div className="desk-pill">
                    <span>{props.osUsername}</span>
                    <span className="desk-sep">•</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{clock}</span>
                </div>
            </header>

            {/* Персонажи строго по центру между виджетами */}
            <div className="stage-layer menu-stage">
                {!props.meta.miraDeletedByPlayer && (
                    <CharacterPortrait
                        character={{
                            id: 'mira',
                            emotion: isCorrupted ? 'possessive' : 'happy',
                            slot: 'left',
                            highlighted: true,
                            corruptionLevel: isCorrupted ? 0.55 : 0
                        }}
                    />
                )}
                {!isCorrupted && (
                    <CharacterPortrait
                        character={{
                            id: 'kir',
                            emotion: 'smile',
                            slot: 'center',
                            highlighted: true,
                            corruptionLevel: 0
                        }}
                    />
                )}
                {!props.meta.likaDeleted && (
                    <CharacterPortrait
                        character={{
                            id: 'lika',
                            emotion: props.meta.likaCorrupted
                                ? 'glitched'
                                : props.meta.miraDeletedByPlayer
                                ? 'sad'
                                : isCorrupted
                                ? 'glitched'
                                : 'smile',
                            slot: 'right',
                            highlighted: !isCorrupted || props.meta.miraDeletedByPlayer,
                            corruptionLevel: props.meta.likaCorrupted
                                ? 0.9
                                : props.meta.miraDeletedByPlayer
                                ? 0.45
                                : isCorrupted
                                ? 0.7
                                : 0
                        }}
                    />
                )}
            </div>

            <GlitchOverlay intensity={isCorrupted ? 0.45 : 0} />

            {/* Левый оконный виджет-досье */}
            <aside className="desk-widget menu-left-widget">
                <div className="widget-titlebar">
                    <span>{isCorrupted ? 'PROTOCOL_ALIBI.EXE' : 'ДОСЬЕ АРБИТРА'}</span>
                    <span className="widget-dots">
                        <i />
                        <i />
                        <i />
                    </span>
                </div>

                <div className="widget-body">
                    <div className="widget-subcard" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 11, letterSpacing: 1.5, color: 'var(--accent)', fontWeight: 700 }}>
                            {isCorrupted ? 'OVERWRITTEN // MIRA_DAEMON' : 'ДЕТЕКТИВНАЯ НОВЕЛЛА'}
                        </div>
                        <h1 className="title-serif" style={{ margin: '4px 0 0', fontSize: 24, lineHeight: 1.15 }}>
                            {isActTwoLocked
                                ? 'ПРОТОКОЛ: [ТОЛЬКО_МЫ]'
                                : isCorrupted
                                ? 'ПРОТОКОЛ: [ПУСТОЙ_КЛУБ]'
                                : 'Клуб «Алиби»'}
                        </h1>
                    </div>

                    <div className="widget-subcard">
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                            СИСТЕМНАЯ ИНФОРМАЦИЯ
                        </div>
                        <div className="meter-row">
                            <span>Целостность *.chr</span>
                            <div className="meter-track">
                                <div className="meter-fill" style={{ width: integrityPct + '%' }} />
                            </div>
                        </div>
                        <div className="meter-row">
                            <span>Изученность дела</span>
                            <div className="meter-track">
                                <div className="meter-fill" style={{ width: Math.max(8, progressPct) + '%' }} />
                            </div>
                        </div>
                        <div className="meter-row">
                            <span>Громкость синтеза</span>
                            <div className="meter-track">
                                <div className="meter-fill" style={{ width: (props.isMuted ? 0 : Math.round(props.volume * 100)) + '%' }} />
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                        {props.hasSave && (
                            <button className="btn" onClick={props.onContinue}>
                                <UiIcon name="play" size={14} /> Продолжить расследование
                            </button>
                        )}
                        <button className="btn btn-danger" onClick={() => props.onStartNew(false)}>
                            <UiIcon name="play" size={14} />{' '}
                            {isActTwoLocked ? 'Войти в Акт 2' : 'Начать новую игру'}
                        </button>
                        <button
                            className="btn"
                            disabled={!bonusUnlocked}
                            style={{ opacity: bonusUnlocked ? 1 : 0.55, cursor: bonusUnlocked ? 'pointer' : 'not-allowed' }}
                            onClick={() => {
                                if (bonusUnlocked) {
                                    props.onStartBonus();
                                }
                            }}
                        >
                            <UiIcon name={bonusUnlocked ? 'history' : 'lock'} size={14} color={bonusUnlocked ? '#ffd166' : 'currentColor'} />
                            {bonusUnlocked ? 'Дело №0 (Бонус)' : 'Дело №0 (Закрыто)'}
                        </button>
                    </div>

                    {(props.hasSave ||
                        props.meta.cycleCount > 0 ||
                        props.meta.unlockedEndings.length > 0 ||
                        unlockedAch.length > 0) && (
                        <button
                            className="btn btn-danger"
                            style={{ marginTop: 6, opacity: 0.88, fontSize: 12, padding: '6px 12px' }}
                            onClick={() => setWipeConfirmOpen(true)}
                        >
                            <UiIcon name="reset" size={13} /> Полное стирание (чистый лист)
                        </button>
                    )}

                    <div style={{ marginTop: 'auto', fontSize: 10, color: 'var(--text-muted)', wordBreak: 'break-all' }}>
                        {props.workspacePath}
                    </div>
                </div>
            </aside>

            {/* Правый оконный виджет: Аудио-плеер + Статус сущностей */}
            <aside className="desk-widget menu-right-widget">
                <div className="widget-titlebar">
                    <span>{isCorrupted ? 'AUDIO_STREAM.SYS' : 'АУДИО // КЛУБ'}</span>
                    <span className="widget-dots">
                        <i />
                        <i />
                    </span>
                </div>

                <div className="widget-body">
                    <div className="widget-subcard" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>
                            {isCorrupted ? 'Distorted Signal' : 'Cozy Club Waltz'}
                        </div>
                        <div className={'eq-bars ' + (props.isMuted ? 'eq-paused' : '')}>
                            {eqHeights.map((h, i) => (
                                <span
                                    key={i}
                                    style={{
                                        height: props.isMuted ? '18%' : h + '%',
                                        animationDelay: (i * 0.09) + 's'
                                    }}
                                />
                            ))}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button className="btn" style={{ padding: '5px 10px' }} onClick={props.onToggleMute}>
                                <UiIcon name={props.isMuted ? 'sound_off' : 'sound_on'} size={14} />
                            </button>
                            <input
                                type="range"
                                min={0}
                                max={100}
                                value={props.isMuted ? 0 : Math.round(props.volume * 100)}
                                onChange={(e) => props.onVolumeChange(Number(e.target.value) / 100)}
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>

                    <div className="widget-subcard">
                        <div style={{ fontSize: 11, fontWeight: 700, color: isCorrupted ? '#ff2a6d' : '#ffd166', marginBottom: 4 }}>
                            {isCorrupted ? 'ОБЪЕКТЫ ./WORKSPACE/' : 'ПОВЕСТКА ДНЯ'}
                        </div>
                        {isCorrupted ? (
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, display: 'flex', flexDirection: 'column', gap: 3 }}>
                                <div>mira.chr: {props.meta.miraDeletedByPlayer ? 'UNLOCKED' : 'LOCK=SELF'}</div>
                                <div>lika.chr: {props.meta.likaDeleted ? 'NULL' : props.meta.likaCorrupted ? 'CORRUPTED' : 'ACTIVE'}</div>
                                <div style={{ color: '#ff2a6d' }}>kir.chr: MISSING</div>
                            </div>
                        ) : (
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.45 }}>
                                • Осмотр комнаты<br />
                                • Разминка: дело о ключе<br />
                                • Дело №1 «Без выхода»
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* Нижний плавающий док */}
            <nav className="desk-dock">
                <button className="dock-item" title="Архив концовок" onClick={() => setEndingsOpen(true)}>
                    <UiIcon name="trophy" size={16} color="#ffd166" />
                    <span>Концовки</span>
                </button>
                <button className="dock-item" title="Достижения" onClick={() => setAchievementsOpen(true)}>
                    <UiIcon name="check" size={16} color="#81b29a" />
                    <span>Медали</span>
                </button>
                <button className="dock-item" title="Открыть ./workspace/" onClick={props.onOpenWorkspace}>
                    <UiIcon name="folder" size={16} />
                    <span>Папка</span>
                </button>
                {(props.meta.kirDeleted || props.meta.likaDeleted || props.meta.cycleCount > 0) && (
                    <button className="dock-item" title="Сбросить цикл и восстановить .chr" onClick={() => props.onStartNew(true)}>
                        <UiIcon name="reset" size={16} color="#ff758f" />
                        <span>Сброс</span>
                    </button>
                )}
            </nav>

            <EndingsModal
                isOpen={endingsOpen}
                unlockedEndings={props.meta.unlockedEndings}
                onClose={() => setEndingsOpen(false)}
            />
            <AchievementsModal
                isOpen={achievementsOpen}
                unlockedIds={unlockedAch}
                onClose={() => setAchievementsOpen(false)}
            />

            {wipeConfirmOpen && (
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(6, 4, 10, 0.84)',
                        zIndex: 70,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                >
                    <div
                        style={{
                            width: 460,
                            background: 'var(--panel-bg)',
                            border: '2px solid var(--accent-strong)',
                            borderRadius: 14,
                            padding: 24,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 14
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#ff4d6d' }}>
                            <UiIcon name="warn" size={20} color="#ff4d6d" />
                            <h2 className="title-serif" style={{ margin: 0, fontSize: 20 }}>
                                Полное стирание данных
                            </h2>
                        </div>
                        <div style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--text-muted)' }}>
                            Будут удалены все сохранения, счётчик циклов, открытые концовки, медали и бонус-глава «Дело №0», а папка ./workspace/ вернётся в исходное состояние.
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                            <button className="btn" onClick={() => setWipeConfirmOpen(false)}>
                                Отмена
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={() => {
                                    setWipeConfirmOpen(false);
                                    props.onWipeAll();
                                }}
                            >
                                <UiIcon name="reset" size={14} /> Да, стереть всё
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
