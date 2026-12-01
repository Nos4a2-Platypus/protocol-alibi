import type { IMetaMemoryState } from '../../domain/types/GameStateTypes';
import { CharacterPortrait } from './CharacterPortrait';
import { GlitchOverlay } from './GlitchOverlay';
import { ProceduralBackground } from './ProceduralBackground';

interface MainMenuProps {
    meta: IMetaMemoryState;
    hasSave: boolean;
    osUsername: string;
    workspacePath: string;
    onStartNew: (resetMeta: boolean) => void;
    onContinue: () => void;
    onOpenWorkspace: () => void;
}

export function MainMenu(props: MainMenuProps) {
    const isCorrupted = props.meta.kirDeleted;
    const isActTwoLocked = props.meta.kirDeleted && !props.meta.miraDeletedByPlayer;

    return (
        <div className={`game-shell ${isCorrupted ? 'theme-corrupted' : ''}`}>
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
                <CharacterPortrait
                    character={{
                        id: 'lika',
                        emotion: props.meta.miraDeletedByPlayer
                            ? 'sad'
                            : isCorrupted
                            ? 'glitched'
                            : 'smile',
                        slot: 'right',
                        highlighted: !isCorrupted || props.meta.miraDeletedByPlayer,
                        corruptionLevel: props.meta.miraDeletedByPlayer
                            ? 0.45
                            : isCorrupted
                            ? 0.7
                            : 0
                    }}
                />
            </div>

            <GlitchOverlay intensity={isCorrupted ? 0.45 : 0} />

            <div
                style={{
                    position: 'absolute',
                    left: 56,
                    top: 56,
                    maxWidth: 500,
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 16,
                    padding: 28,
                    zIndex: 35,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12
                }}
            >
                <h1 style={{ margin: 0, fontSize: 28 }}>
                    {isActTwoLocked
                        ? 'ПРОТОКОЛ: [ТОЛЬКО_МЫ]'
                        : isCorrupted
                        ? 'ПРОТОКОЛ: [ПУСТОЙ_КЛУБ]'
                        : 'Клуб детективных историй «Алиби»'}
                </h1>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 14 }}>
                    Арбитр: <strong>{props.osUsername}</strong> | Цикл #{props.meta.cycleCount + 1} | Открыто концовок: {props.meta.unlockedEndings.length}/2
                </p>
                {props.hasSave && (
                    <button className="btn" onClick={props.onContinue}>▶ Продолжить расследование</button>
                )}
                <button className="btn btn-danger" onClick={() => props.onStartNew(false)}>
                    {isActTwoLocked ? '▶ Войти в Акт 2 (продолжить цикл)' : '▶ Начать новую игру'}
                </button>
                <button className="btn" onClick={props.onOpenWorkspace}>
                    📁 Открыть папку ./workspace/
                </button>
                {(props.meta.kirDeleted || props.meta.cycleCount > 0) && (
                    <button className="btn" onClick={() => props.onStartNew(true)}>
                        ↺ Сбросить всё и начать Пролог (восстановить .chr)
                    </button>
                )}
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Песочница мета-файлов: {props.workspacePath}
                </span>
            </div>
        </div>
    );
}