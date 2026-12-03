import { useState } from 'react';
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
    onStartNew: (resetMeta: boolean) => void;
    onStartBonus: () => void;
    onContinue: () => void;
    onOpenWorkspace: () => void;
}

export function MainMenu(props: MainMenuProps) {
    const [endingsOpen, setEndingsOpen] = useState(false);
    const [achievementsOpen, setAchievementsOpen] = useState(false);

    const isCorrupted = props.meta.kirDeleted;
    const isActTwoLocked = props.meta.kirDeleted && !props.meta.miraDeletedByPlayer;
    const bonusUnlocked = props.meta.unlockedEndings.length > 0;
    const unlockedAch = props.meta.unlockedAchievements ?? [];
    const hour = new Date().getHours();
    const isLateNight = hour >= 23 || hour < 5;

    return (
        <div className={'game-shell ' + (isCorrupted ? 'theme-corrupted' : '')}>
            <ProceduralBackground background={isCorrupted ? 'corrupted_void' : 'club_warm'} />
            <div className="stage-layer" style={{ paddingLeft: '24%' }}>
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

            <div
                style={{
                    position: 'absolute',
                    left: 56,
                    top: 48,
                    maxWidth: 520,
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 16,
                    padding: 26,
                    zIndex: 35,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10
                }}
            >
                <h1 className="title-serif" style={{ margin: 0, fontSize: 28 }}>
                    {isActTwoLocked
                        ? 'ПРОТОКОЛ: [ТОЛЬКО_МЫ]'
                        : isCorrupted
                        ? 'ПРОТОКОЛ: [ПУСТОЙ_КЛУБ]'
                        : 'Клуб детективных историй «Алиби»'}
                </h1>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>
                    Арбитр: <strong>{props.osUsername}</strong> | Цикл #{props.meta.cycleCount + 1} | Концовки: {props.meta.unlockedEndings.length}/4
                    {isCorrupted && isLateNight ? ' • Ночной сеанс' : ''}
                </p>
                {props.hasSave && (
                    <button className="btn" onClick={props.onContinue}>
                        <UiIcon name="play" size={14} /> Продолжить расследование
                    </button>
                )}
                <button className="btn btn-danger" onClick={() => props.onStartNew(false)}>
                    <UiIcon name="play" size={14} />{' '}
                    {isActTwoLocked ? 'Войти в Акт 2 (продолжить цикл)' : 'Начать новую игру'}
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
                    {bonusUnlocked
                        ? 'Дело №0: Арбитр прошлого цикла (Бонус)'
                        : 'Дело №0 (Откройте любую концовку)'}
                </button>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <button className="btn" onClick={() => setEndingsOpen(true)}>
                        <UiIcon name="trophy" size={14} color="#ffd166" /> Концовки ({props.meta.unlockedEndings.length}/4)
                    </button>
                    <button className="btn" onClick={() => setAchievementsOpen(true)}>
                        <UiIcon name="check" size={14} color="#81b29a" /> Медали ({unlockedAch.length}/{ALL_ACHIEVEMENTS.length})
                    </button>
                </div>
                <button className="btn" onClick={props.onOpenWorkspace}>
                    <UiIcon name="folder" size={14} /> Открыть папку ./workspace/
                </button>
                {(props.meta.kirDeleted || props.meta.likaDeleted || props.meta.cycleCount > 0) && (
                    <button className="btn" onClick={() => props.onStartNew(true)}>
                        <UiIcon name="reset" size={14} /> Сбросить всё и начать Пролог (восстановить .chr)
                    </button>
                )}
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Песочница мета-файлов: {props.workspacePath}
                </span>
            </div>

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
        </div>
    );
}
