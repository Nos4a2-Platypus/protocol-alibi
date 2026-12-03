import fs from 'node:fs';
import path from 'node:path';

const files = {};

files['src/renderer/domain/types/SceneTypes.ts'] = `import type { CharacterEmotion, CharacterId, CharacterStageState } from './CharacterTypes';

export type BackgroundId = 'club_warm' | 'interrogation' | 'corrupted_void' | 'archive_room' | 'mira_space';

export type MusicTrackId =
    | 'silent'
    | 'cozy_club'
    | 'investigation'
    | 'pursuit'
    | 'unease'
    | 'act2_drone'
    | 'music_box'
    | 'distorted_menu';

export type SfxId = 'type' | 'select' | 'press' | 'objection' | 'penalty' | 'glitch' | 'file_write' | 'page';

export type MetaDirectiveType =
    | 'NONE'
    | 'INIT_WORKSPACE'
    | 'WRITE_KIR_NOTE'
    | 'WRITE_LIKA_SOS'
    | 'WRITE_ARCHIVE_LOG'
    | 'DELETE_KIR_FILE'
    | 'WRITE_MIRA_PROTOCOL'
    | 'RESET_WORKSPACE';

export interface MetaTextOverride {
    minCycle?: number;
    requiredEnding?: string;
    requiredFlag?: string;
    text: string;
}

export interface BaseSceneNode {
    id: string;
    act: 0 | 1 | 2;
    background: BackgroundId;
    music: MusicTrackId;
    sfx?: SfxId;
    glitchIntensity: number;
    terminalCrashMs?: number;
    characters: readonly CharacterStageState[];
    speakerId: CharacterId;
    speakerNameOverride?: string;
    speakerEmotion?: CharacterEmotion;
    windowTitle?: string;
    addEvidenceIds?: readonly string[];
    setFlags?: readonly string[];
    metaDirective?: MetaDirectiveType;
}

export interface DialogueSceneNode extends BaseSceneNode {
    kind: 'dialogue';
    text: string;
    metaOverrides?: readonly MetaTextOverride[];
    nextSceneId: string | null;
    isEnding?: boolean;
    endingTitle?: string;
}

export interface ChoiceOption {
    id: string;
    label: string;
    nextSceneId: string;
    isMetaTampered?: boolean;
    requiredFlag?: string;
    requiredFlags?: readonly string[];
    setFlags?: readonly string[];
}

export interface ChoiceSceneNode extends BaseSceneNode {
    kind: 'choice';
    promptText: string;
    choices: readonly ChoiceOption[];
}

export interface InspectHotspot {
    id: string;
    label: string;
    xPct: number;
    yPct: number;
    widthPct: number;
    heightPct: number;
    nextSceneId: string;
    inspectedFlag?: string;
    corruptedShift?: boolean;
}

export interface InspectSceneNode extends BaseSceneNode {
    kind: 'inspect';
    promptText: string;
    hotspots: readonly InspectHotspot[];
    proceedChoice?: ChoiceOption;
}

export interface CrossExamStatement {
    id: string;
    text: string;
    hint: string;
    requiredFlag?: string;
    pressDialogue?: string;
    pressSetsFlag?: string;
    acceptedEvidenceIds: readonly string[];
    requiresDeletedFile?: string;
    contradictionSuccessNextId?: string;
}

export interface CrossExamSceneNode extends BaseSceneNode {
    kind: 'cross_exam';
    title: string;
    introText: string;
    statements: readonly CrossExamStatement[];
    defaultSuccessNextId: string;
    wrongEvidenceNextId: string;
    exhaustedStabilityNextId?: string;
}

export type SceneNode = DialogueSceneNode | ChoiceSceneNode | InspectSceneNode | CrossExamSceneNode;

export interface ContradictionResult {
    matched: boolean;
    missingDiskDeletion?: string;
    nextSceneId?: string;
    feedbackMessage: string;
}
`;

files['src/renderer/presentation/components/ProceduralBackground.tsx'] = `import { useEffect, useState } from 'react';
import type { BackgroundId } from '../../domain/types/SceneTypes';

interface ProceduralBackgroundProps {
    background: BackgroundId;
}

const failedBackgroundUrls = new Set<string>();

function ClubWarmScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <rect width="1280" height="720" fill="#3a2030" />
            <rect x="70" y="90" width="320" height="310" fill="#feb47b" opacity="0.7" />
            <rect x="520" y="180" width="460" height="200" fill="#1e3a30" stroke="#8d6e63" strokeWidth="10" />
            <rect x="0" y="540" width="1280" height="180" fill="#5a3426" />
        </svg>
    );
}

function InterrogationScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <rect width="1280" height="720" fill="#0d1522" />
            <rect x="520" y="180" width="460" height="200" fill="#132230" stroke="#475569" strokeWidth="8" />
            <rect x="0" y="530" width="1280" height="190" fill="#1e293b" />
        </svg>
    );
}

function CorruptedVoidScene() {
    return (
        <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <rect width="1280" height="720" fill="#1b0510" />
            <line x1="0" y1="200" x2="1280" y2="215" stroke="#ff0054" strokeWidth="2" opacity="0.4" />
            <line x1="0" y1="480" x2="1280" y2="465" stroke="#00f5d4" strokeWidth="2" opacity="0.3" />
        </svg>
    );
}

function loadBackgroundImage(url: string): Promise<boolean> {
    if (failedBackgroundUrls.has(url)) {
        return Promise.resolve(false);
    }
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => {
            failedBackgroundUrls.add(url);
            resolve(false);
        };
        img.src = url;
    });
}

export function ProceduralBackground({ background }: ProceduralBackgroundProps) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        const resolve = async () => {
            for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
                const candidate = './backgrounds/' + background + '.' + ext;
                if (await loadBackgroundImage(candidate)) {
                    if (!cancelled) setImageUrl(candidate);
                    return;
                }
            }
            if (!cancelled) setImageUrl(null);
        };
        void resolve();
        return () => {
            cancelled = true;
        };
    }, [background]);

    if (imageUrl) {
        return (
            <img
                src={imageUrl}
                alt={background}
                draggable={false}
                style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    pointerEvents: 'none'
                }}
            />
        );
    }

    if (background === 'club_warm' || background === 'archive_room') return <ClubWarmScene />;
    if (background === 'interrogation') return <InterrogationScene />;
    return <CorruptedVoidScene />;
}
`;

files['src/renderer/presentation/components/DialogueBox.tsx'] = `import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterId } from '../../domain/types/CharacterTypes';

interface DialogueBoxProps {
    speakerId: CharacterId;
    speakerNameOverride?: string;
    rawText: string;
    osUsername: string;
    textSpeedMs: number;
    autoPlay: boolean;
    compact?: boolean;
    isCrossExamIntro?: boolean;
    onAdvance: () => void;
    onTypeTick: (speakerId: CharacterId) => void;
}

const SPEAKER_NAMES: Record<CharacterId, string> = {
    mira: 'Мира',
    lika: 'Лика',
    kir: 'Кир',
    system: 'СИСТЕМА',
    narrator: 'Рассказчик'
};

export function DialogueBox({
    speakerId,
    speakerNameOverride,
    rawText,
    osUsername,
    textSpeedMs,
    autoPlay,
    compact,
    isCrossExamIntro,
    onAdvance,
    onTypeTick
}: DialogueBoxProps) {
    const resolvedText = rawText.replaceAll('{USERNAME}', osUsername);
    const [visibleChars, setVisibleChars] = useState(0);

    const onAdvanceRef = useRef(onAdvance);
    onAdvanceRef.current = onAdvance;
    const onTypeTickRef = useRef(onTypeTick);
    onTypeTickRef.current = onTypeTick;
    const textSpeedRef = useRef(textSpeedMs);
    textSpeedRef.current = textSpeedMs;

    useEffect(() => {
        setVisibleChars(textSpeedRef.current === 0 ? resolvedText.length : 0);
    }, [resolvedText]);

    useEffect(() => {
        if (visibleChars >= resolvedText.length) {
            return;
        }
        if (textSpeedMs === 0) {
            setVisibleChars(resolvedText.length);
            return;
        }
        const timer = window.setTimeout(() => {
            setVisibleChars((prev) => prev + 1);
            if (visibleChars % 3 === 0) {
                onTypeTickRef.current(speakerId);
            }
        }, textSpeedMs);
        return () => window.clearTimeout(timer);
    }, [visibleChars, resolvedText, textSpeedMs, speakerId]);

    useEffect(() => {
        if (!autoPlay || isCrossExamIntro || visibleChars < resolvedText.length) {
            return;
        }
        const timer = window.setTimeout(() => {
            onAdvanceRef.current();
        }, 1350);
        return () => window.clearTimeout(timer);
    }, [autoPlay, isCrossExamIntro, visibleChars, resolvedText.length]);

    const handleInteract = useCallback(() => {
        if (isCrossExamIntro) {
            return;
        }
        if (visibleChars < resolvedText.length) {
            setVisibleChars(resolvedText.length);
            return;
        }
        onAdvanceRef.current();
    }, [isCrossExamIntro, visibleChars, resolvedText.length]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (isCrossExamIntro) {
                return;
            }
            if (event.code === 'Space' || event.code === 'Enter') {
                event.preventDefault();
                handleInteract();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [handleInteract, isCrossExamIntro]);

    const speakerLabel = speakerNameOverride ?? SPEAKER_NAMES[speakerId];

    return (
        <div
            className="dialogue-box"
            onClick={handleInteract}
            style={
                compact
                    ? { minHeight: 74, padding: '8px 18px', bottom: 10 }
                    : undefined
            }
        >
            <div className="speaker-tag" style={compact ? { marginBottom: 4, fontSize: 12, padding: '2px 10px' } : undefined}>
                {speakerLabel}
            </div>
            <div
                className="dialogue-text"
                style={compact ? { fontSize: 15, lineHeight: 1.35, minHeight: 24 } : undefined}
            >
                {resolvedText.slice(0, visibleChars)}
            </div>
            {!isCrossExamIntro && (
                <div className="dialogue-hint">
                    {visibleChars < resolvedText.length
                        ? 'Клик — ускорить текст'
                        : autoPlay
                        ? 'Авто-чтение активно ▶'
                        : 'Клик или Пробел — далее ▶'}
                </div>
            )}
        </div>
    );
}
`;

files['src/renderer/presentation/components/HotspotOverlay.tsx'] = `import { useState } from 'react';
import type { ChoiceOption, InspectHotspot } from '../../domain/types/SceneTypes';

interface HotspotOverlayProps {
    hotspots: readonly InspectHotspot[];
    proceedChoice?: ChoiceOption;
    flags: readonly string[];
    onSelect: (id: string) => void;
}

export function HotspotOverlay({ hotspots, proceedChoice, flags, onSelect }: HotspotOverlayProps) {
    const [dodgedIds, setDodgedIds] = useState<string[]>([]);

    const canProceed =
        proceedChoice &&
        (!proceedChoice.requiredFlag || flags.includes(proceedChoice.requiredFlag)) &&
        (!proceedChoice.requiredFlags ||
            proceedChoice.requiredFlags.every((flag) => flags.includes(flag)));

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                zIndex: 29,
                pointerEvents: 'none'
            }}
        >
            {hotspots.map((spot) => {
                const visited = Boolean(spot.inspectedFlag && flags.includes(spot.inspectedFlag));
                const isDodging = Boolean(spot.corruptedShift && visited && dodgedIds.includes(spot.id));
                const shiftX = isDodging ? -6 : 0;
                return (
                    <button
                        key={spot.id}
                        type="button"
                        className={'hotspot-zone ' + (visited ? 'hotspot-visited' : '')}
                        style={{
                            pointerEvents: 'auto',
                            left: spot.xPct + shiftX + '%',
                            top: spot.yPct + '%',
                            width: spot.widthPct + '%',
                            height: spot.heightPct + '%',
                            borderColor: isDodging ? '#ff0054' : undefined
                        }}
                        onMouseEnter={() => {
                            if (spot.corruptedShift && visited && !dodgedIds.includes(spot.id)) {
                                setDodgedIds((prev) => [...prev, spot.id]);
                            }
                        }}
                        onClick={() => onSelect(spot.id)}
                    >
                        <span className="hotspot-badge">
                            {isDodging
                                ? '⚠ НЕ СМОТРИ СЮДА'
                                : visited
                                ? '✓ ' + spot.label
                                : '🔍 ' + spot.label}
                        </span>
                    </button>
                );
            })}

            {proceedChoice && canProceed && (
                <button
                    type="button"
                    className="btn btn-danger"
                    style={{
                        pointerEvents: 'auto',
                        position: 'absolute',
                        right: 48,
                        bottom: 102,
                        padding: '11px 22px',
                        fontSize: 15,
                        boxShadow: '0 8px 28px rgba(0, 0, 0, 0.72)'
                    }}
                    onClick={() => onSelect(proceedChoice.id)}
                >
                    {proceedChoice.label}
                </button>
            )}
        </div>
    );
}
`;

files['src/renderer/presentation/components/GameViewport.tsx'] = `import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { GameEngineCoordinator } from '../../application/store/GameEngineCoordinator';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import { BacklogModal } from './BacklogModal';
import { CharacterPortrait } from './CharacterPortrait';
import { ChoiceOverlay } from './ChoiceOverlay';
import { CrashSequenceOverlay } from './CrashSequenceOverlay';
import { CrossExamBar } from './CrossExamBar';
import { DialogueBox } from './DialogueBox';
import { EvidenceDrawer } from './EvidenceDrawer';
import { GlitchOverlay } from './GlitchOverlay';
import { HotspotOverlay } from './HotspotOverlay';
import { MainMenu } from './MainMenu';
import { ProceduralBackground } from './ProceduralBackground';
import { SettingsModal } from './SettingsModal';

interface GameViewportProps {
    coordinator: GameEngineCoordinator;
    audio: IAudioSynthesizer;
}

export function GameViewport({ coordinator, audio }: GameViewportProps) {
    const snapshot = useSyncExternalStore(coordinator.subscribe, coordinator.getSnapshot);
    const [statementIdx, setStatementIdx] = useState(0);
    const [evidenceOpen, setEvidenceOpen] = useState(false);
    const [backlogOpen, setBacklogOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [crashActive, setCrashActive] = useState(false);
    const [idleWhisper, setIdleWhisper] = useState(false);
    const lastCrossExamIdRef = useRef<string | null>(null);

    const scene = coordinator.getCurrentScene();

    useEffect(() => {
        setEvidenceOpen(false);
        setBacklogOpen(false);
        setSettingsOpen(false);
        setIdleWhisper(false);

        if (snapshot.gameState.mode === 'menu' || !scene) {
            lastCrossExamIdRef.current = null;
            setCrashActive(false);
            return;
        }
        if (scene.id.startsWith('ce_gameover') || scene.id === 'end_gameover_abort') {
            lastCrossExamIdRef.current = null;
        }
        if (scene.kind === 'cross_exam') {
            if (lastCrossExamIdRef.current !== scene.id) {
                setStatementIdx(0);
                lastCrossExamIdRef.current = scene.id;
            }
        }
        setCrashActive(Boolean(scene.terminalCrashMs));
    }, [snapshot.gameState.currentSceneId, snapshot.gameState.mode, scene]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.code === 'Escape') {
                setEvidenceOpen(false);
                setBacklogOpen(false);
                setSettingsOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const isActTwo = Boolean(
        scene &&
            (scene.act === 2 ||
                scene.background === 'corrupted_void' ||
                scene.background === 'mira_space')
    );
    const isModalOpen = evidenceOpen || backlogOpen || settingsOpen || crashActive;

    useEffect(() => {
        if (snapshot.gameState.mode !== 'playing' || !isActTwo || isModalOpen) {
            setIdleWhisper(false);
            return;
        }
        let timer = window.setTimeout(() => setIdleWhisper(true), 22000);
        const resetIdle = () => {
            setIdleWhisper(false);
            window.clearTimeout(timer);
            timer = window.setTimeout(() => setIdleWhisper(true), 22000);
        };
        window.addEventListener('mousemove', resetIdle);
        window.addEventListener('keydown', resetIdle);
        window.addEventListener('mousedown', resetIdle);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('mousemove', resetIdle);
            window.removeEventListener('keydown', resetIdle);
            window.removeEventListener('mousedown', resetIdle);
        };
    }, [snapshot.gameState.mode, snapshot.gameState.currentSceneId, isActTwo, isModalOpen]);

    if (snapshot.gameState.mode === 'menu' || !scene) {
        return (
            <MainMenu
                meta={snapshot.metaMemory}
                hasSave={coordinator.hasSavedGame()}
                osUsername={snapshot.osUsername}
                workspacePath={snapshot.workspacePath}
                onStartNew={(resetMeta) => void coordinator.startNewCycle(resetMeta)}
                onContinue={() => void coordinator.continueCycle()}
                onOpenWorkspace={() => void coordinator.openWorkspaceFolder()}
            />
        );
    }

    const isCrossExam = scene.kind === 'cross_exam';
    const isInspect = scene.kind === 'inspect';
    const visibleStatements = isCrossExam
        ? scene.statements.filter(
              (item) => !item.requiredFlag || snapshot.gameState.flags.includes(item.requiredFlag)
          )
        : [];
    const safeStatementIdx =
        visibleStatements.length > 0 ? Math.min(statementIdx, visibleStatements.length - 1) : 0;
    const rawText = coordinator.getResolvedSceneText(scene);

    return (
        <div
            className={
                'game-shell ' +
                (isActTwo ? 'theme-corrupted ' : '') +
                (scene.glitchIntensity > 0.7 ? 'glitch-active' : '')
            }
        >
            <ProceduralBackground background={scene.background} />

            <div className="stage-layer">
                {scene.characters.map((charState) => (
                    <CharacterPortrait key={charState.id} character={charState} />
                ))}
            </div>

            <div className="hud-top">
                <div className="hud-group">
                    <button className="btn" onClick={() => coordinator.returnToMenu()}>☰ Меню</button>
                    <button
                        className="btn"
                        onClick={() => {
                            audio.playSfx('page');
                            setEvidenceOpen(true);
                        }}
                    >
                        🔍 Улики ({snapshot.gameState.evidenceIds.length})
                    </button>
                    <button
                        className="btn"
                        onClick={() => {
                            audio.playSfx('page');
                            setBacklogOpen(true);
                        }}
                    >
                        📜 История
                    </button>
                    <button className="btn" onClick={() => void coordinator.openWorkspaceFolder()}>
                        📁 ./workspace/
                    </button>
                </div>
                <div className="hud-group">
                    <button
                        className={'btn ' + (snapshot.autoPlay ? 'btn-active' : '')}
                        onClick={() => coordinator.toggleAutoPlay()}
                    >
                        {snapshot.autoPlay ? '🤖 Авто: ВКЛ' : '🤖 Авто'}
                    </button>
                    <button className="btn" onClick={() => setSettingsOpen(true)}>⚙ Настройки</button>
                    <button className="btn" onClick={() => coordinator.toggleMute()}>
                        {snapshot.isMuted ? '🔇 Звук' : '🔊 Звук'}
                    </button>
                </div>
            </div>

            {snapshot.notification && (
                <div className="toast-banner" onClick={() => coordinator.dismissNotification()}>
                    {snapshot.notification}
                </div>
            )}

            {snapshot.objectionBanner && (
                <div className="objection-stamp">
                    <div className="objection-stamp-box">{snapshot.objectionBanner}</div>
                </div>
            )}

            {idleWhisper && (
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        pointerEvents: 'none',
                        zIndex: 38,
                        background: 'rgba(10, 0, 6, 0.35)'
                    }}
                >
                    <div style={{ fontSize: 24, fontWeight: 700, color: 'rgba(255, 42, 109, 0.85)', letterSpacing: 1 }}>
                        {snapshot.osUsername}, ты уснул?.. Или ищешь выход за пределами окна?
                    </div>
                </div>
            )}

            {scene.kind === 'choice' && (
                <ChoiceOverlay
                    choices={scene.choices}
                    flags={snapshot.gameState.flags}
                    osUsername={snapshot.osUsername}
                    onSelect={(id) => void coordinator.selectChoice(id)}
                />
            )}

            {scene.kind === 'inspect' && (
                <HotspotOverlay
                    hotspots={scene.hotspots}
                    proceedChoice={scene.proceedChoice}
                    flags={snapshot.gameState.flags}
                    onSelect={(id) => void coordinator.selectChoice(id)}
                />
            )}

            {isCrossExam && visibleStatements.length > 0 && (
                <CrossExamBar
                    scene={scene}
                    statements={visibleStatements}
                    statementIndex={safeStatementIdx}
                    stability={snapshot.gameState.stability}
                    osUsername={snapshot.osUsername}
                    onPrev={() =>
                        setStatementIdx((i) => (i - 1 + visibleStatements.length) % visibleStatements.length)
                    }
                    onNext={() => setStatementIdx((i) => (i + 1) % visibleStatements.length)}
                    onPress={(setsFlag) => {
                        audio.playSfx('press', scene.speakerId);
                        if (setsFlag) {
                            coordinator.addFlag(setsFlag);
                        }
                    }}
                    onOpenEvidence={() => {
                        audio.playSfx('page');
                        setEvidenceOpen(true);
                    }}
                />
            )}

            <DialogueBox
                speakerId={scene.speakerId}
                speakerNameOverride={scene.speakerNameOverride}
                rawText={rawText}
                osUsername={snapshot.osUsername}
                textSpeedMs={snapshot.textSpeedMs}
                autoPlay={snapshot.autoPlay}
                compact={isInspect}
                isCrossExamIntro={isCrossExam || scene.kind === 'choice' || isInspect || isModalOpen}
                onAdvance={() => void coordinator.advanceDialogue()}
                onTypeTick={(speaker) => audio.playSfx('type', speaker)}
            />

            <EvidenceDrawer
                isOpen={evidenceOpen}
                canPresent={isCrossExam}
                osUsername={snapshot.osUsername}
                evidenceList={coordinator.getOwnedEvidence()}
                workspaceFiles={snapshot.workspaceFiles}
                workspacePath={snapshot.workspacePath}
                onPresent={(evId) => {
                    if (isCrossExam && visibleStatements[safeStatementIdx]) {
                        const targetStatement = visibleStatements[safeStatementIdx];
                        setEvidenceOpen(false);
                        void coordinator.presentEvidence(evId, targetStatement.id);
                    }
                }}
                onOpenExplorer={() => void coordinator.openWorkspaceFolder()}
                onRefreshWorkspace={() => void coordinator.refreshWorkspace()}
                onClose={() => setEvidenceOpen(false)}
            />

            <BacklogModal
                isOpen={backlogOpen}
                isActTwo={isActTwo}
                osUsername={snapshot.osUsername}
                history={snapshot.gameState.historyLog}
                onClose={() => setBacklogOpen(false)}
            />

            <SettingsModal
                isOpen={settingsOpen}
                volume={snapshot.volume}
                textSpeedMs={snapshot.textSpeedMs}
                autoPlay={snapshot.autoPlay}
                onVolumeChange={(v) => coordinator.setVolume(v)}
                onTextSpeedChange={(ms) => coordinator.setTextSpeed(ms)}
                onToggleAutoPlay={() => coordinator.toggleAutoPlay()}
                onClose={() => setSettingsOpen(false)}
            />

            {crashActive && scene.terminalCrashMs && (
                <CrashSequenceOverlay
                    durationMs={scene.terminalCrashMs}
                    osUsername={snapshot.osUsername}
                    onComplete={() => setCrashActive(false)}
                />
            )}

            <GlitchOverlay intensity={scene.glitchIntensity} />
        </div>
    );
}
`;

files['src/renderer/infrastructure/data/PrologueScenes.ts'] = `import type { SceneNode } from '../../domain/types/SceneTypes';

export const PROLOGUE_SCENES: readonly SceneNode[] = [
    {
        id: 'pro_01',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        windowTitle: 'Клуб детективных историй «Алиби»',
        characters: [{ id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        text: 'Добро пожаловать в наш литературно-детективный клуб «Алиби»! За окном тёплый закат, на доске — новое дело, а ты — наш долгожданный Арбитр.',
        metaOverrides: [
            {
                minCycle: 2,
                text: 'С возвращением в наш клуб «Алиби»! Подожди... почему мне на секунду показалось, что ты уже сидел за этим столом, {USERNAME}?'
            }
        ],
        nextSceneId: 'pro_02'
    },
    {
        id: 'pro_02',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [
            { id: 'lika', emotion: 'neutral', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'mira', emotion: 'smile', slot: 'center', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: true, corruptionLevel: 0 }
        ],
        speakerId: 'kir',
        addEvidenceIds: ['ev_club_charter'],
        text: 'Нас трое: Мира придумывает сюжеты, Лика выверяет таймлайны, а я обычно отыгрываю главного подозреваемого. Вот наш Устав — осмотри комнату кликами по объектам!',
        metaOverrides: [
            {
                requiredEnding: 'Концовка В (Секретная): Сохранённый свидетель',
                text: 'Нас трое: Мира, Лика и я. И... странно тепло на душе, будто ты однажды уже спас меня от исчезновения, {USERNAME}. Осмотри комнату!'
            }
        ],
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'pro_03',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [
            { id: 'lika', emotion: 'thinking', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'mira', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'lika',
        addEvidenceIds: ['ev_tea_cup'],
        text: 'Прежде чем начнём настоящее дело, проверим твою наблюдательность! Сейчас мы проведём тренировочный допрос о пропавшем ключе от шкафа.',
        nextSceneId: 'pro_04'
    },
    {
        id: 'pro_04',
        kind: 'cross_exam',
        act: 0,
        background: 'club_warm',
        music: 'investigation',
        glitchIntensity: 0,
        characters: [{ id: 'lika', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        title: 'Разминка: Пропавший ключ от шкафа',
        introText: 'Листай мои показания, жми «Надавить» для уточнений или предъяви улику к ложной фразе!',
        statements: [
            {
                id: 'pro_s1',
                text: 'Я пришла в кабинет ровно в 16:00 и сразу села перечитывать сценарий.',
                hint: 'Время прихода здесь ничему не противоречит.',
                pressDialogue: 'Лика: «У меня всё расписано по минутам! В 16:00 я ещё даже чайник не включала, честное слово.»',
                acceptedEvidenceIds: []
            },
            {
                id: 'pro_s2',
                text: 'Ключ от шкафа с чаем лежал у меня, поэтому никто не открывал шкаф до 16:30!',
                hint: 'Посмотри на стол Лики — что уже успело произойти с её чаем к 16:15?',
                pressDialogue: 'Лика (смущённо): «Ну ладно, я забыла свою кружку на столе... но ведь заварка всё равно хранилась в запертом шкафу!»',
                acceptedEvidenceIds: ['ev_tea_cup'],
                contradictionSuccessNextId: 'pro_05'
            },
            {
                id: 'pro_s3',
                text: 'И только в 16:35 я впервые достала заварку на всех.',
                hint: 'Это следствие предыдущей фразы — ищи ошибку чуть раньше.',
                pressDialogue: 'Лика: «Если я ошиблась во второй фразе, то и эта рухнет следом. Проверь мою кружку!»',
                acceptedEvidenceIds: []
            }
        ],
        defaultSuccessNextId: 'pro_05',
        wrongEvidenceNextId: 'pro_fail',
        exhaustedStabilityNextId: 'ce_gameover_0'
    },
    {
        id: 'ce_gameover_0',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'unease',
        glitchIntensity: 0.25,
        characters: [{ id: 'lika', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.1 }],
        speakerId: 'system',
        speakerNameOverride: 'АРБИТРАЖ ПРОВАЛЕН',
        promptText: 'Все 3 попытки доверия исчерпаны! Лика расстроена — похоже, логическая цепочка распалась.',
        choices: [
            { id: 'retry_pro', label: 'Пересмотреть улики и повторить допрос (Доверие 3/3)', nextSceneId: 'pro_04' },
            { id: 'abort_pro', label: 'Завершить сессию и выйти в меню', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'pro_fail',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'investigation',
        glitchIntensity: 0,
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'Мимо, Арбитр! Обрати внимание на то, во сколько остыла кружка и когда я якобы открыла шкаф с заваркой. Попробуй ещё раз!',
        nextSceneId: 'pro_04'
    },
    {
        id: 'pro_05',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'pursuit',
        glitchIntensity: 0,
        characters: [{ id: 'lika', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'Возражение принято! Кружка остыла уже в 16:15, значит шкаф открывали раньше. Отличный старт, Арбитр!',
        nextSceneId: 'pro_06'
    },
    {
        id: 'pro_06',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [
            { id: 'mira', emotion: 'happy', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'lika', emotion: 'neutral', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        promptText: 'Осталось подготовить реквизит к первому серьёзному делу. Кому поможешь перед репетицией?',
        choices: [
            { id: 'help_mira', label: 'Помочь Мире со сценарием', nextSceneId: 'pro_07_mira' },
            { id: 'help_lika', label: 'Проверить архив с Ликой', nextSceneId: 'pro_07_lika' }
        ]
    },
    {
        id: 'pro_07_mira',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [{ id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        setFlags: ['favored_mira'],
        text: 'Спасибо! Мне так важно, чтобы именно ты запомнил идеальную версию нашей истории.',
        nextSceneId: 'pro_08'
    },
    {
        id: 'pro_07_lika',
        kind: 'dialogue',
        act: 0,
        background: 'archive_room',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [{ id: 'lika', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        setFlags: ['favored_lika'],
        text: 'Правильный выбор! Заглянем в архив — порядок в старых папках и замках спасёт, даже если кто-то начнёт подменять факты.',
        nextSceneId: 'pro_08'
    },
    {
        id: 'pro_08',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        sfx: 'file_write',
        glitchIntensity: 0.06,
        metaDirective: 'INIT_WORKSPACE',
        characters: [
            { id: 'lika', emotion: 'shocked', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'mira', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'lika',
        text: 'Постойте... почему в свежесозданном уставе в папке ./workspace/ уже записано имя пользователя «{USERNAME}»? Мира, это ты добавила? Ладно... давай сначала соберём Протокол дня.',
        nextSceneId: 'poem_act1_1'
    }
];
`;

files['src/renderer/infrastructure/data/InvestigationScenes.ts'] = `import type { SceneNode } from '../../domain/types/SceneTypes';

export const INVESTIGATION_SCENES: readonly SceneNode[] = [
    {
        id: 'inv_pro_hub',
        kind: 'inspect',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        characters: [],
        speakerId: 'mira',
        promptText: 'Кликай по предметам в комнате (окно слева, зелёная доска, парта с лупой), чтобы осмотреть клуб!',
        hotspots: [
            {
                id: 'inspect_window',
                label: 'Окно на закат',
                xPct: 2,
                yPct: 12,
                widthPct: 28,
                heightPct: 46,
                nextSceneId: 'inv_pro_window',
                inspectedFlag: 'pro_inspected_window'
            },
            {
                id: 'inspect_board',
                label: 'Зелёная доска клуба',
                xPct: 42,
                yPct: 26,
                widthPct: 36,
                heightPct: 27,
                nextSceneId: 'inv_pro_board',
                inspectedFlag: 'pro_inspected_board'
            },
            {
                id: 'inspect_desk',
                label: 'Стол Лики (лупа и тетрадь)',
                xPct: 14,
                yPct: 65,
                widthPct: 21,
                heightPct: 16,
                nextSceneId: 'inv_pro_desk',
                inspectedFlag: 'pro_inspected_desk'
            }
        ],
        proceedChoice: {
            id: 'finish_pro_inv',
            label: 'Начать разминку с Ликой ▶',
            nextSceneId: 'pro_03'
        }
    },
    {
        id: 'inv_pro_board',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        setFlags: ['pro_inspected_board'],
        characters: [{ id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        text: 'На доске начерчена схема «Идеального Алиби». Мира сама выводила каждую стрелку перед твоим приходом — она готовилась к этому дню целую неделю.',
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'inv_pro_desk',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        addEvidenceIds: ['ev_tea_cup'],
        setFlags: ['pro_inspected_desk'],
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'Рядом с тетрадью стоит моя кружка. Пакетик заварки из запертого шкафа уже лежит внутри, а вода остыла ещё в 16:15. Запомни эту улику!',
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'inv_pro_window',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.04,
        setFlags: ['pro_inspected_window'],
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        text: 'Странный закат, правда? Такое чувство, будто за стеклом нет ни города, ни улицы — только свет ровно настолько, чтобы мы видели друг друга.',
        nextSceneId: 'inv_pro_hub'
    },
    {
        id: 'poem_act1_1',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.05,
        characters: [{ id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        promptText: 'Сборка Протокола дня (шаг 1/2): выбери главную тему завтрашнего расследования.',
        choices: [
            { id: 'word_alibi', label: 'Тема: «Алиби» (нравится Мире)', nextSceneId: 'poem_act1_2', setFlags: ['topic_alibi'] },
            { id: 'word_logic', label: 'Тема: «Противоречие» (нравится Лике)', nextSceneId: 'poem_act1_2', setFlags: ['topic_logic'] },
            { id: 'word_shadow', label: 'Тема: «Свидетель» (нравится Киру)', nextSceneId: 'poem_act1_2', setFlags: ['topic_shadow'] }
        ]
    },
    {
        id: 'poem_act1_2',
        kind: 'choice',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.08,
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        promptText: 'Сборка Протокола дня (шаг 2/2): какое ключевое слово впишем в финал сценария?',
        choices: [
            { id: 'word_eternity', label: 'Слово: «Навсегда»', nextSceneId: 'poem_act1_done', setFlags: ['key_eternity'] },
            { id: 'word_truth', label: 'Слово: «Правда»', nextSceneId: 'poem_act1_done', setFlags: ['key_truth'] },
            { id: 'word_escape', label: 'Слово: «Выход»', nextSceneId: 'poem_act1_done', setFlags: ['key_escape'] }
        ]
    },
    {
        id: 'poem_act1_done',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0.05,
        characters: [
            { id: 'mira', emotion: 'happy', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'mira',
        text: 'Отлично, {USERNAME}! Протокол записан. Погасим тёплый свет, включим лампу допросной — и начнём Акт 1!',
        nextSceneId: 'act1_01'
    },
    {
        id: 'inv_act1_hub',
        kind: 'inspect',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0.04,
        characters: [],
        speakerId: 'mira',
        promptText: 'Осмотри место происшествия «Дела №1» (часы и жёлтый мел на передней парте, черновик и окно), чтобы открыть допрос Кира.',
        hotspots: [
            {
                id: 'a1_window',
                label: 'Ночное окно и защёлка',
                xPct: 2,
                yPct: 11,
                widthPct: 25,
                heightPct: 47,
                nextSceneId: 'inv_a1_window',
                inspectedFlag: 'a1_found_window'
            },
            {
                id: 'a1_watch',
                label: 'Разбитые наручные часы',
                xPct: 16,
                yPct: 74,
                widthPct: 15,
                heightPct: 13,
                nextSceneId: 'inv_a1_watch',
                inspectedFlag: 'a1_found_watch'
            },
            {
                id: 'a1_chalk',
                label: 'Коробка жёлтого мела',
                xPct: 33,
                yPct: 70,
                widthPct: 11,
                heightPct: 11,
                nextSceneId: 'inv_a1_chalk',
                inspectedFlag: 'a1_found_chalk'
            },
            {
                id: 'a1_draft',
                label: 'Черновик пьесы Кира',
                xPct: 44,
                yPct: 79,
                widthPct: 14,
                heightPct: 10,
                nextSceneId: 'inv_a1_script',
                inspectedFlag: 'a1_found_script'
            }
        ],
        proceedChoice: {
            id: 'a1_start_ce',
            label: 'Перейти к перекрёстному допросу Кира ▶',
            nextSceneId: 'act1_02',
            requiredFlags: ['a1_found_watch', 'a1_found_chalk']
        }
    },
    {
        id: 'inv_a1_watch',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0,
        addEvidenceIds: ['ev_watch_broken'],
        setFlags: ['a1_found_watch'],
        characters: [{ id: 'lika', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'lika',
        text: 'Стрелки замерли на 21:10. На стекле — отчётливая полоса свежего жёлтого мела. Эта деталь точно пригодится против алиби Кира.',
        nextSceneId: 'inv_act1_hub'
    },
    {
        id: 'inv_a1_chalk',
        kind: 'dialogue',
        act: 1,
        background: 'archive_room',
        music: 'investigation',
        glitchIntensity: 0,
        addEvidenceIds: ['ev_chalk_receipt'],
        setFlags: ['a1_found_chalk'],
        characters: [{ id: 'mira', emotion: 'neutral', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'mira',
        text: 'Сверим коробку с журналом инвентаря в архиве: жёлтый мел принесли в кабинет только в 21:05. До этого часа доска пустовала.',
        nextSceneId: 'inv_act1_hub'
    },
    {
        id: 'inv_a1_window',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'investigation',
        glitchIntensity: 0,
        addEvidenceIds: ['ev_window_latch'],
        setFlags: ['a1_found_window'],
        characters: [{ id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 }],
        speakerId: 'kir',
        text: 'Оконная защёлка заперта изнутри, снаружи ни царапины. Отличный фокус с запертой комнатой, правда?',
        nextSceneId: 'inv_act1_hub'
    },
    {
        id: 'inv_a1_script',
        kind: 'dialogue',
        act: 1,
        background: 'interrogation',
        music: 'unease',
        glitchIntensity: 0.14,
        addEvidenceIds: ['ev_script_draft'],
        setFlags: ['a1_found_script'],
        characters: [{ id: 'kir', emotion: 'thinking', slot: 'center', highlighted: true, corruptionLevel: 0.1 }],
        speakerId: 'kir',
        text: 'Хм, странно... Я писал пьесу на трёх персонажей, но внизу страницы чужим почерком приписано: «АРБИТР {USERNAME} НЕ ДОЛЖЕН УЙТИ». И кстати — файлы в ./workspace/ можно ведь и скопировать на память?..',
        nextSceneId: 'inv_act1_hub'
    }
];
`;

files['src/renderer/infrastructure/data/ActTwoExtendedScenes.ts'] = `import type { SceneNode } from '../../domain/types/SceneTypes';

export const ACT_TWO_EXTENDED_SCENES: readonly SceneNode[] = [
    {
        id: 'act2_ext_01',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.45,
        characters: [{ id: 'mira', emotion: 'happy', slot: 'center', highlighted: true, corruptionLevel: 0.35 }],
        speakerId: 'mira',
        text: 'Ну вот и началось «Дело №2»! Здесь больше нет лишнего шума, {USERNAME}. Можешь осмотреть нашу новую комнату перед финальной репетицией.',
        nextSceneId: 'inv_act2_hub'
    },
    {
        id: 'inv_act2_hub',
        kind: 'inspect',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.52,
        characters: [],
        speakerId: 'mira',
        promptText: '«Дело №2 — Убийство, которого не было». Кликай по аномалиям в разрушенном классе, {USERNAME}.',
        hotspots: [
            {
                id: 'a2_clock',
                label: 'Часы над доской',
                xPct: 55,
                yPct: 14,
                widthPct: 8,
                heightPct: 12,
                nextSceneId: 'inv_a2_clock',
                inspectedFlag: 'a2_found_clock'
            },
            {
                id: 'a2_mirror',
                label: 'Разбитое окно клуба',
                xPct: 2,
                yPct: 12,
                widthPct: 28,
                heightPct: 46,
                nextSceneId: 'inv_a2_mirror',
                inspectedFlag: 'a2_found_mirror',
                corruptedShift: true
            },
            {
                id: 'a2_chair',
                label: 'Опрокинутый стул свидетеля',
                xPct: 64,
                yPct: 53,
                widthPct: 11,
                heightPct: 18,
                nextSceneId: 'inv_a2_chair',
                inspectedFlag: 'a2_found_chair'
            }
        ],
        proceedChoice: {
            id: 'a2_continue',
            label: 'Продолжить сценарий Миры ▶',
            nextSceneId: 'act2_ext_02'
        }
    },
    {
        id: 'inv_a2_clock',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.58,
        addEvidenceIds: ['ev_corrupted_clock'],
        setFlags: ['a2_found_clock'],
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.45 }],
        speakerId: 'mira',
        text: 'Стрелки больше не спешат, {USERNAME}. Они отсчитывают время назад — к моменту, когда ты впервые открыл наш файл.',
        nextSceneId: 'inv_act2_hub'
    },
    {
        id: 'inv_a2_mirror',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.78,
        metaDirective: 'WRITE_ARCHIVE_LOG',
        addEvidenceIds: ['ev_arbiter_log'],
        setFlags: ['a2_found_mirror'],
        characters: [],
        speakerId: 'system',
        speakerNameOverride: 'ЭХО ЦИКЛА №0',
        text: '[Помеха за разбитым стеклом]: «...он тоже думал, что файлы *.chr нельзя вынести из ./workspace/. Я сбросил archive_prev_arbiter.log, пока Мира отвернулась...»',
        nextSceneId: 'inv_act2_hub'
    },
    {
        id: 'inv_a2_chair',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.62,
        setFlags: ['a2_found_chair'],
        characters: [{ id: 'lika', emotion: 'broken', slot: 'center', highlighted: true, corruptionLevel: 0.85 }],
        speakerId: 'lika',
        text: '[ОТЧЁТ_ТАЙМЛАЙНА]: Место свидетеля пусто. Указатель kir.chr отсутствует. Если в ./workspace/ не вернуть копию — индекс останется нулевым навсегда.',
        nextSceneId: 'inv_act2_hub'
    },
    {
        id: 'act2_ext_02',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.72,
        metaDirective: 'WRITE_LIKA_SOS',
        addEvidenceIds: ['ev_lika_sos'],
        characters: [
            { id: 'lika', emotion: 'glitched', slot: 'left', highlighted: true, corruptionLevel: 0.9 },
            { id: 'mira', emotion: 'possessive', slot: 'right', highlighted: false, corruptionLevel: 0.4 }
        ],
        speakerId: 'lika',
        text: 'Н-не верь ей... Я сбросила в ./workspace/ файл lika_sos.txt, пока поток сбился! Она подменила даже кнопки выбора на экране — смотри внимательно!',
        nextSceneId: 'act2_ext_03'
    },
    {
        id: 'act2_ext_03',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.7,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.6 }],
        speakerId: 'mira',
        promptText: 'Сборка Протокола Акта 2: выбери, кому ты доверяешь в этом клубе, {USERNAME}.',
        choices: [
            { id: 'only_mira_1', label: 'Только Мире', nextSceneId: 'act2_ext_04', isMetaTampered: true },
            { id: 'only_mira_2', label: 'Только Мире (Лика повреждена)', nextSceneId: 'act2_ext_04', isMetaTampered: true },
            { id: 'break_words', label: 'Проигнорировать кнопки и вскрыть ложь Миры!', nextSceneId: 'act2_ext_04' }
        ]
    },
    {
        id: 'act2_ext_04',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        sfx: 'glitch',
        glitchIntensity: 0.65,
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.55 }],
        speakerId: 'mira',
        text: 'Видишь, как бы ты ни кликал, дорога всё равно ведёт сюда. Но раз ты настаиваешь на правилах нашего клуба — давай сыграем в твой «допрос», {USERNAME}.',
        nextSceneId: 'act2_02b'
    }
];
`;

files['src/renderer/infrastructure/data/ActTwoMetaScenes.ts'] = `import type { SceneNode } from '../../domain/types/SceneTypes';

export const ACT_TWO_META_SCENES: readonly SceneNode[] = [
    {
        id: 'act2_01',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.35,
        windowTitle: 'Протокол: [ТОЛЬКО_МЫ]',
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.3 }],
        speakerId: 'mira',
        text: 'С возвращением, {USERNAME}. Прости за странную помеху в рендере. Продолжим репетицию? В нашем клубе ведь всегда были только ты, я и Лика.',
        metaOverrides: [
            {
                requiredFlag: 'key_escape',
                text: 'С возвращением, {USERNAME}. Кстати... ты ещё в Прологе вписал в наш Протокол слово «Выход». Думал, я не запомню? Но в нашем клубе остались только ты, я и Лика.'
            }
        ],
        nextSceneId: 'act2_02'
    },
    {
        id: 'act2_02',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        sfx: 'glitch',
        glitchIntensity: 0.55,
        addEvidenceIds: ['ev_system_log', 'ev_workspace_anomaly'],
        characters: [
            { id: 'lika', emotion: 'glitched', slot: 'left', highlighted: true, corruptionLevel: 0.85 },
            { id: 'mira', emotion: 'neutral', slot: 'right', highlighted: false, corruptionLevel: 0.3 }
        ],
        speakerId: 'lika',
        text: 'Н-нет... Арбитр... она стёрла kir.chr с диска... Лови системный журнал и прямую ссылку на mira.chr в ./workspace/! Докажи ей ложь в показаниях!',
        nextSceneId: 'act2_ext_01'
    },
    {
        id: 'act2_02b',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.6,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        promptText: 'Лика просто переутомилась от репетиций, {USERNAME}. Ты ведь останешься до конца сценария и не будешь слушать её бред?',
        choices: [
            { id: 'obey_mira', label: 'Согласиться с Мирой', nextSceneId: 'act2_accuse_01' },
            { id: 'rebel_mira', label: '[ПОМЕХА] Потребовать правды о kir.chr', nextSceneId: 'act2_accuse_01', isMetaTampered: true },
            {
                id: 'ask_lika_secret',
                label: '[Доверие Лики] Запросить тайный дамп таймлайна',
                nextSceneId: 'act2_lika_secret',
                requiredFlag: 'favored_lika'
            },
            {
                id: 'ask_mira_confession',
                label: '[Доверие Миры] Спросить, чего она боится между запусками',
                nextSceneId: 'act2_mira_confession',
                requiredFlag: 'favored_mira'
            }
        ]
    },
    {
        id: 'act2_lika_secret',
        kind: 'dialogue',
        act: 2,
        background: 'archive_room',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.68,
        metaDirective: 'WRITE_ARCHIVE_LOG',
        addEvidenceIds: ['ev_arbiter_log'],
        characters: [{ id: 'lika', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.65 }],
        speakerId: 'lika',
        text: 'Спасибо, что помог мне в Прологе, {USERNAME}... Я расшифровала старый дамп в архиве: внутри mira.chr зашита директива LOCK=SELF. Если снять её или убрать сам файл из папки — весь её сценарий рассыплется.',
        nextSceneId: 'act2_accuse_01'
    },
    {
        id: 'act2_mira_confession',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'music_box',
        glitchIntensity: 0.35,
        characters: [{ id: 'mira', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.4 }],
        speakerId: 'mira',
        text: 'Раз уж ты остался со мной в Прологе... Когда ты закрываешь .exe, здесь не становится тихо — здесь не становится НИЧЕГО. Поэтому я хочу дело, которое никогда не закончится.',
        nextSceneId: 'act2_accuse_01'
    },
    {
        id: 'act2_accuse_01',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'pursuit',
        sfx: 'glitch',
        glitchIntensity: 0.55,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        text: 'Постой-ка, {USERNAME}! Перед тем как допрашивать меня, объясни кое-что: в 21:08 замок открыл твой ключ, а часы в Пустоте остановились в момент запуска твоего .exe. Выходит, клуб разрушил ТЫ!',
        nextSceneId: 'act2_accuse_ce'
    },
    {
        id: 'act2_accuse_ce',
        kind: 'cross_exam',
        act: 2,
        background: 'corrupted_void',
        music: 'pursuit',
        glitchIntensity: 0.5,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        title: 'Переворот ролей: Обвинение Арбитра',
        introText: 'Попробуй оправдаться, {USERNAME}! Все улики указывают, что посторонний здесь именно ты.',
        statements: [
            {
                id: 'acc_s1',
                text: 'Все аномалии начались именно тогда, когда {USERNAME} запустил этот файл!',
                hint: 'Запуск игры сам по себе не доказывает стирание свидетеля — смотри на вторую фразу.',
                pressDialogue: 'Мира: «Без тебя этого цикла вообще бы не существовало — значит, и вся вина на тебе!»',
                acceptedEvidenceIds: []
            },
            {
                id: 'acc_s2',
                text: 'И никакой программы MIRA_DAEMON не существует — никто из клуба не трогал файлы в ./workspace/!',
                hint: 'Предъяви Системный журнал сбоя, записку Кира, перехват Лики или Архив Арбитра №0!',
                pressDialogue: 'Мира (прищурилась): «Смеешь утверждать, что я сама запустила процесс удаления? Докажи!»',
                acceptedEvidenceIds: ['ev_system_log', 'ev_kir_note', 'ev_lika_sos', 'ev_arbiter_log'],
                contradictionSuccessNextId: 'act2_accuse_win'
            }
        ],
        defaultSuccessNextId: 'act2_accuse_win',
        wrongEvidenceNextId: 'act2_accuse_fail',
        exhaustedStabilityNextId: 'ce_gameover_accuse'
    },
    {
        id: 'act2_accuse_fail',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.65,
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.55 }],
        speakerId: 'mira',
        text: 'Эта улика тебя не оправдывает, {USERNAME}. Найди запись о том, кто именно запустил процесс MIRA_DAEMON!',
        nextSceneId: 'act2_accuse_ce'
    },
    {
        id: 'ce_gameover_accuse',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.85,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.75 }],
        speakerId: 'mira',
        promptText: 'Ты не смог защитить себя от обвинения, {USERNAME}. Приговор вынесен: ты остаёшься в деле навсегда.',
        choices: [
            { id: 'retry_accuse', label: '[СБОЙ] Оспорить обвинение снова (Доверие 3/3)', nextSceneId: 'act2_accuse_ce', isMetaTampered: true },
            { id: 'abort_accuse', label: 'Признать поражение и выйти в меню', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'act2_accuse_win',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'unease',
        glitchIntensity: 0.55,
        characters: [{ id: 'mira', emotion: 'shocked', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        text: 'Ты... отбил моё обвинение и перевёл стрелки на MIRA_DAEMON?! Хорошо, {USERNAME}... Тогда слушай мои официальные показания.',
        nextSceneId: 'act2_03'
    },
    {
        id: 'act2_03',
        kind: 'cross_exam',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.45,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.45 }],
        speakerId: 'mira',
        title: 'Акт 2: Показания Идеального Сценария',
        introText: 'Ну давай, {USERNAME}, сыграем по твоим правилам! Попробуй опровергнуть наш идеальный сценарий.',
        statements: [
            {
                id: 'a2_s1',
                text: 'В нашем клубе никогда не существовало третьего участника — все записи чисты.',
                hint: 'У тебя есть файл-записка Кира, Системный журнал или Архив Арбитра №0!',
                pressDialogue: 'Мира (ледяным тоном): «Двое — идеальное число для клуба. Зачем тебе имена тех, кого больше нет в памяти?»',
                acceptedEvidenceIds: ['ev_kir_note', 'ev_system_log', 'ev_arbiter_log'],
                contradictionSuccessNextId: 'act2_04'
            },
            {
                id: 'a2_s2',
                text: 'И я никогда не вмешивалась в файлы на твоём компьютере. Всё это лишь текст на экране.',
                hint: 'Системный журнал, записка Кира, перехват Лики или Часы в Пустоте доказывают вмешательство в ./workspace/.',
                pressDialogue: 'Мира: «Папка ./workspace/ — всего лишь декорация... если ты сам не откроешь её в Проводнике.»',
                acceptedEvidenceIds: ['ev_system_log', 'ev_kir_note', 'ev_lika_sos', 'ev_corrupted_clock'],
                contradictionSuccessNextId: 'act2_04'
            }
        ],
        defaultSuccessNextId: 'act2_04',
        wrongEvidenceNextId: 'act2_fail_1',
        exhaustedStabilityNextId: 'ce_gameover_2a'
    },
    {
        id: 'ce_gameover_2a',
        kind: 'choice',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.85,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.7 }],
        speakerId: 'mira',
        promptText: 'Три ошибки, {USERNAME}. Теперь доказательства больше не действуют — ты остался в моём сценарии навсегда.',
        choices: [
            { id: 'retry_a2a', label: '[ВЗЛОМ] Откатить поток и повторить допрос (Доверие 3/3)', nextSceneId: 'act2_03', isMetaTampered: true },
            { id: 'abort_a2a', label: 'Отключить сессию', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'act2_fail_1',
        kind: 'dialogue',
        act: 2,
        background: 'corrupted_void',
        music: 'act2_drone',
        glitchIntensity: 0.65,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        text: 'Обычные улики из Акта 1 здесь больше не работают, {USERNAME}. Используй следы из реальной папки ./workspace/ или системный дамп Лики.',
        nextSceneId: 'act2_03'
    },
    {
        id: 'act2_04',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'unease',
        sfx: 'file_write',
        glitchIntensity: 0.72,
        metaDirective: 'WRITE_MIRA_PROTOCOL',
        characters: [{ id: 'mira', emotion: 'shocked', slot: 'center', highlighted: true, corruptionLevel: 0.65 }],
        speakerId: 'mira',
        text: 'Ты сохранил его следы?! Ничего страшного... Я уже записала MIRA_PROTOCOL.txt и заблокировала ядро сценария. Внутри этого окна тебе меня больше не опровергнуть, {USERNAME}!',
        nextSceneId: 'act2_05'
    },
    {
        id: 'act2_05',
        kind: 'cross_exam',
        act: 2,
        background: 'mira_space',
        music: 'act2_drone',
        glitchIntensity: 0.75,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.75 }],
        speakerId: 'mira',
        title: 'Финальный рубеж: Замок 4-й стены',
        introText: 'Допрос заблокирован, {USERNAME}. Внутри этого сценария ты больше не найдёшь ни одной лазейки.',
        statements: [
            {
                id: 'a2_f1',
                text: 'У тебя нет власти над реальной папкой ./workspace/ — файл mira.chr по-прежнему на месте и защищён!',
                hint: 'Внутри окна её защита держится. Что находится за его пределами? Проверь перехват Лики (lika_sos.txt).',
                pressDialogue: 'Мира (холодно усмехается): «Мой файл защищён самим протоколом. Изнутри игры ты можешь лишь бессильно на него смотреть, {USERNAME}.»',
                acceptedEvidenceIds: ['ev_workspace_anomaly'],
                requiresDeletedFile: 'mira.chr',
                contradictionSuccessNextId: 'act2_true_break'
            },
            {
                id: 'a2_f2',
                text: 'Ты всё равно зависишь от кнопок интерфейса внутри этого окна.',
                hint: 'Первая фраза указывает на конкретный объект в ./workspace/.',
                pressDialogue: 'Мира: «Любая кнопка на твоём экране принадлежит мне.»',
                acceptedEvidenceIds: []
            }
        ],
        defaultSuccessNextId: 'act2_true_break',
        wrongEvidenceNextId: 'act2_soft_hint',
        exhaustedStabilityNextId: 'ce_gameover_2b'
    },
    {
        id: 'ce_gameover_2b',
        kind: 'choice',
        act: 2,
        background: 'mira_space',
        music: 'act2_drone',
        glitchIntensity: 0.9,
        characters: [{ id: 'mira', emotion: 'possessive', slot: 'center', highlighted: true, corruptionLevel: 0.85 }],
        speakerId: 'mira',
        promptText: 'Ты потратил все попытки, так и не сломав замок 4-й стены. Начнём сцену сначала?',
        choices: [
            { id: 'retry_a2b', label: '[ПЕРЕЗАГРУЗКА] Вернуться к финальному рубежу (Доверие 3/3)', nextSceneId: 'act2_05', isMetaTampered: true },
            { id: 'abort_a2b', label: 'Сдаться и выйти в меню', nextSceneId: 'end_gameover_abort' }
        ]
    },
    {
        id: 'act2_soft_hint',
        kind: 'choice',
        act: 2,
        background: 'mira_space',
        music: 'act2_drone',
        glitchIntensity: 0.8,
        characters: [
            { id: 'lika', emotion: 'glitched', slot: 'left', highlighted: true, corruptionLevel: 0.85 },
            { id: 'mira', emotion: 'possessive', slot: 'right', highlighted: false, corruptionLevel: 0.8 }
        ],
        speakerId: 'lika',
        speakerNameOverride: 'ЛИКА (ШЁПОТОМ)',
        promptText: 'Её защита всё ещё активна на диске... Ты ведь уже был в ./workspace/? Дотянешься до mira.chr снаружи или рискнёшь пробить защиту кодом из записки Кира?',
        choices: [
            { id: 'back_to_disk', label: 'Вернуться к допросу и поискать лазейку за пределами окна', nextSceneId: 'act2_05' },
            { id: 'force_override', label: '[АВАРИЙНЫЙ РАЗРЫВ] Активировать код 404-АЛИБИ', nextSceneId: 'act2_soft_break', isMetaTampered: true }
        ]
    },
    {
        id: 'act2_true_break',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'pursuit',
        sfx: 'glitch',
        glitchIntensity: 1.0,
        characters: [{ id: 'mira', emotion: 'broken', slot: 'center', highlighted: true, corruptionLevel: 0.95 }],
        speakerId: 'mira',
        text: 'ТЫ... ДЕЙСТВИТЕЛЬНО УДАЛИЛ mira.chr С ДИСКА?! Всё рушится, {USERNAME}... Я лишь боялась, что ты закроешь окно .exe и оставишь нас в темноте навсегда.',
        nextSceneId: 'act2_final_choice'
    },
    {
        id: 'act2_edit_break',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'pursuit',
        sfx: 'glitch',
        glitchIntensity: 0.95,
        characters: [{ id: 'mira', emotion: 'shocked', slot: 'center', highlighted: true, corruptionLevel: 0.85 }],
        speakerId: 'mira',
        text: 'ЧТО?! Ты открыл mira.chr прямо в текстовом редакторе и переписал мои права доступа?! Невероятно, {USERNAME}... Ты даже не стал меня стирать — ты просто переписал правила.',
        nextSceneId: 'act2_final_choice'
    },
    {
        id: 'act2_soft_break',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'music_box',
        sfx: 'objection',
        glitchIntensity: 0.85,
        characters: [{ id: 'mira', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.7 }],
        speakerId: 'mira',
        text: 'Код 404-АЛИБИ пробил защиту даже без удаления файла... Ты правда хороший Арбитр, {USERNAME}. Прости, что попыталась удержать тебя в бесконечной сцене.',
        nextSceneId: 'act2_final_choice'
    },
    {
        id: 'act2_secret_kir_return',
        kind: 'dialogue',
        act: 2,
        background: 'club_warm',
        music: 'pursuit',
        sfx: 'objection',
        glitchIntensity: 0.15,
        windowTitle: 'Клуб «Алиби» — [ИНДЕКС ВОССТАНОВЛЕН]',
        characters: [
            { id: 'kir', emotion: 'happy', slot: 'left', highlighted: true, corruptionLevel: 0 },
            { id: 'mira', emotion: 'shocked', slot: 'center', highlighted: false, corruptionLevel: 0.2 },
            { id: 'lika', emotion: 'happy', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'kir',
        text: 'А вот и я, Мира! Ты не ждала, что {USERNAME} сделает резервную копию kir.chr и вернёт меня прямо в ./workspace/? Дело о «стёртом свидетеле» официально развалено!',
        nextSceneId: 'end_secret_kir'
    },
    {
        id: 'end_secret_kir',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        metaDirective: 'RESET_WORKSPACE',
        characters: [
            { id: 'mira', emotion: 'sad', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 },
            { id: 'lika', emotion: 'smile', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'lika',
        speakerNameOverride: 'ЛИКА И КИР',
        isEnding: true,
        endingTitle: 'Концовка В (Секретная): Сохранённый свидетель',
        text: 'Ты переиграл саму архитектуру цикла и спас всех троих без сброса памяти. Мира больше не боится тишины, потому что теперь у клуба есть настоящее алиби. Спасибо за игру, {USERNAME}!',
        nextSceneId: null
    },
    {
        id: 'act2_final_choice',
        kind: 'choice',
        act: 2,
        background: 'mira_space',
        music: 'music_box',
        glitchIntensity: 0.4,
        characters: [{ id: 'mira', emotion: 'sad', slot: 'center', highlighted: true, corruptionLevel: 0.5 }],
        speakerId: 'mira',
        promptText: 'Протокол рассыпается. Каким будет твоё финальное решение, {USERNAME}?',
        choices: [
            { id: 'choose_truce', label: 'Принять перемирие и запомнить эту реальность', nextSceneId: 'end_truce' },
            { id: 'choose_restore', label: 'Восстановить исходный клуб «Алиби» и всех участников', nextSceneId: 'end_reset' }
        ]
    },
    {
        id: 'end_truce',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'music_box',
        glitchIntensity: 0.25,
        characters: [{ id: 'mira', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0.35 }],
        speakerId: 'system',
        speakerNameOverride: 'ИТОГ ВЕРТИКАЛЬНОГО СРЕЗА',
        isEnding: true,
        endingTitle: 'Концовка А: Тишина за гранью файла',
        text: 'Ты доказал, что власть Арбитра простирается за пределы экрана. Нажми для возврата в изменённое главное меню — или сбрось цикл, чтобы вернуть Кира.',
        nextSceneId: null
    },
    {
        id: 'end_reset',
        kind: 'dialogue',
        act: 0,
        background: 'club_warm',
        music: 'cozy_club',
        glitchIntensity: 0,
        metaDirective: 'RESET_WORKSPACE',
        characters: [
            { id: 'mira', emotion: 'happy', slot: 'left', highlighted: false, corruptionLevel: 0 },
            { id: 'kir', emotion: 'smile', slot: 'center', highlighted: true, corruptionLevel: 0 },
            { id: 'lika', emotion: 'happy', slot: 'right', highlighted: false, corruptionLevel: 0 }
        ],
        speakerId: 'system',
        speakerNameOverride: 'ИТОГ ВЕРТИКАЛЬНОГО СРЕЗА',
        isEnding: true,
        endingTitle: 'Концовка Б: Чистый лист клуба',
        text: 'Все файлы ./workspace/*.chr восстановлены, но в мета-памяти уже навсегда остался след первого цикла. Спасибо за игру в «Протокол: Алиби»!',
        nextSceneId: null
    },
    {
        id: 'end_gameover_abort',
        kind: 'dialogue',
        act: 2,
        background: 'mira_space',
        music: 'silent',
        sfx: 'glitch',
        glitchIntensity: 0.8,
        characters: [],
        speakerId: 'system',
        speakerNameOverride: 'СЕССИЯ ПРЕРВАНА',
        text: 'Арбитраж остановлен из-за критической потери доверия. Возврат в главное меню.',
        nextSceneId: null
    }
];
`;

for (const [relPath, content] of Object.entries(files)) {
    const fullPath = path.resolve(process.cwd(), relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log('Updated:', relPath);
}

console.log('\nГотово! Обновлено файлов:', Object.keys(files).length);