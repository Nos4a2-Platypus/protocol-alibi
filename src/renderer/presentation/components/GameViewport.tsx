import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { GameEngineCoordinator } from '../../application/store/GameEngineCoordinator';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { CharacterEmotion } from '../../domain/types/CharacterTypes';
import { ActTitleCardOverlay, type ActCardInfo } from './ActTitleCardOverlay';
import { AtmosphereOverlay } from './AtmosphereOverlay';
import { BacklogModal } from './BacklogModal';
import { CgIllustrationOverlay } from './CgIllustrationOverlay';
import { CharacterPortrait } from './CharacterPortrait';
import { ChoiceOverlay } from './ChoiceOverlay';
import { CrashSequenceOverlay } from './CrashSequenceOverlay';
import { CreditsOverlay } from './CreditsOverlay';
import { CrossExamBar } from './CrossExamBar';
import { DialogueBox } from './DialogueBox';
import { EndingReportModal } from './EndingReportModal';
import { EvidenceDrawer } from './EvidenceDrawer';
import { GlitchOverlay } from './GlitchOverlay';
import { HorrorVisualOverlay } from './HorrorVisualOverlay';
import { HotspotOverlay } from './HotspotOverlay';
import { MainMenu } from './MainMenu';
import { ProceduralBackground } from './ProceduralBackground';
import { SettingsModal } from './SettingsModal';
import { UiIcon } from './UiIcon';

interface GameViewportProps {
    coordinator: GameEngineCoordinator;
    audio: IAudioSynthesizer;
}

const ACT_TITLE_CARDS: Record<string, ActCardInfo> = {
    pro_01: {
        code: 'ПРОЛОГ',
        title: 'ДЕЛО О ПРОПАВШЕМ КЛЮЧЕ',
        subtitle: 'Литературно-детективный клуб «Алиби»'
    },
    act1_01: {
        code: 'АКТ 1',
        title: 'ДЕЛО №1: КОМНАТА БЕЗ ВЫХОДА',
        subtitle: 'Ночной кабинет • Перекрёстный допрос'
    },
    act2_01: {
        code: 'АКТ 2',
        title: 'ПРОТОКОЛ: [ТОЛЬКО_МЫ]',
        subtitle: 'Сбой реальности • За пределами файла',
        corrupted: true
    },
    ep0_01: {
        code: 'БОНУС-ГЛАВА',
        title: 'ДЕЛО №0: АРБИТР ПРОШЛОГО ЦИКЛА',
        subtitle: 'Флешбэк основания клуба «Алиби»'
    }
};

function formatClock(): string {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
}

function formatIdleWhisper(username: string): string {
    const hour = new Date().getHours();
    if (hour === 0) {
        return 'Полночь на часах, ' + username + '... Почему ты до сих пор не спишь за этим окном?';
    }
    if (hour === 1) {
        return 'Уже час ночи, ' + username + '... Почему ты до сих пор не спишь за этим экраном?';
    }
    if (hour >= 2 && hour < 5) {
        return 'Уже ' + hour + ' часа ночи, ' + username + '... Останешься со мной до рассвета?';
    }
    if (hour >= 22) {
        return 'Уже поздний вечер, ' + username + '... Не закрывай нас здесь на ночь.';
    }
    return username + ', ты уснул?.. Или ищешь выход за пределами окна?';
}

export function GameViewport({ coordinator, audio }: GameViewportProps) {
    const snapshot = useSyncExternalStore(coordinator.subscribe, coordinator.getSnapshot);
    const [statementIdx, setStatementIdx] = useState(0);
    const [evidenceOpen, setEvidenceOpen] = useState(false);
    const [backlogOpen, setBacklogOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [crashActive, setCrashActive] = useState(false);
    const [shockFlashActive, setShockFlashActive] = useState(false);
    const [actCard, setActCard] = useState<ActCardInfo | null>(null);
    const [idleWhisper, setIdleWhisper] = useState(false);
    const [seenEvidenceIds, setSeenEvidenceIds] = useState<string[]>([]);
    const [clock, setClock] = useState(formatClock);
    const [uiHidden, setUiHidden] = useState(false);
    const [pressBanner, setPressBanner] = useState<string | null>(null);
    const [workspaceBaitCount, setWorkspaceBaitCount] = useState(0);
    const [workspaceShake, setWorkspaceShake] = useState(false);
    const [miraSpaceDepth, setMiraSpaceDepth] = useState(0);
    const [creditsDone, setCreditsDone] = useState(false);
    const shellRef = useRef<HTMLDivElement | null>(null);
    const rafParallaxRef = useRef<number | null>(null);
    const pressTimerRef = useRef<number | null>(null);
    const lastCrossExamIdRef = useRef<string | null>(null);
    const lastSceneKeyRef = useRef<string>('');
    const prevEmotionsRef = useRef<Record<string, CharacterEmotion>>({});
    const shockFlashTimerRef = useRef<number | null>(null);

    const scene = coordinator.getCurrentScene();

    useEffect(() => {
        if (snapshot.endingSummary) {
            setCreditsDone(false);
            audio.playTrack('music_box');
        } else {
            setCreditsDone(false);
        }
    }, [snapshot.endingSummary, audio]);

    useEffect(() => {
        const timer = window.setInterval(() => setClock(formatClock()), 15000);
        return () => {
            window.clearInterval(timer);
            if (shockFlashTimerRef.current !== null) {
                window.clearTimeout(shockFlashTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const unlockOnce = () => coordinator.unlockAudio();
        window.addEventListener('pointerdown', unlockOnce, { once: true });
        window.addEventListener('keydown', unlockOnce, { once: true });
        return () => {
            window.removeEventListener('pointerdown', unlockOnce);
            window.removeEventListener('keydown', unlockOnce);
        };
    }, [coordinator]);

    useEffect(() => {
        const sceneKey = snapshot.gameState.mode + ':' + snapshot.gameState.currentSceneId;
        if (lastSceneKeyRef.current === sceneKey) {
            return;
        }
        lastSceneKeyRef.current = sceneKey;

        setEvidenceOpen(false);
        setBacklogOpen(false);
        setSettingsOpen(false);
        setIdleWhisper(false);
        setUiHidden(false);

        if (snapshot.gameState.mode === 'menu' || !scene) {
            setMiraSpaceDepth(0);
            setWorkspaceBaitCount(0);
            lastCrossExamIdRef.current = null;
            prevEmotionsRef.current = {};
            setCrashActive(false);
            setShockFlashActive(false);
            setActCard(null);
            return;
        }

        if (snapshot.gameState.evidenceIds.length === 0) {
            setSeenEvidenceIds([]);
        }

        const nextEmotions: Record<string, CharacterEmotion> = {};
        let enteredShocked = false;
        for (const charState of scene.characters) {
            nextEmotions[charState.id] = charState.emotion;
            if (
                charState.emotion === 'shocked' &&
                prevEmotionsRef.current[charState.id] !== 'shocked'
            ) {
                enteredShocked = true;
            }
        }
        prevEmotionsRef.current = nextEmotions;

        if (shockFlashTimerRef.current !== null) {
            window.clearTimeout(shockFlashTimerRef.current);
            shockFlashTimerRef.current = null;
        }
        if (enteredShocked) {
            setShockFlashActive(true);
            shockFlashTimerRef.current = window.setTimeout(() => {
                shockFlashTimerRef.current = null;
                setShockFlashActive(false);
            }, 130);
        } else {
            setShockFlashActive(false);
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
        setActCard(ACT_TITLE_CARDS[scene.id] ?? null);
        if (scene.background === 'mira_space') {
            setMiraSpaceDepth((d) => Math.min(3, d + 1));
        } else {
            setMiraSpaceDepth(0);
        }
    }, [snapshot.gameState.currentSceneId, snapshot.gameState.mode, snapshot.gameState.evidenceIds.length, scene]);

    useEffect(() => {
        const isLow =
            snapshot.gameState.mode === 'playing' &&
            scene?.kind === 'cross_exam' &&
            snapshot.gameState.stability === 1;
        audio.setHeartbeat(isLow);
        return () => audio.setHeartbeat(false);
    }, [snapshot.gameState.mode, scene?.kind, snapshot.gameState.stability, audio]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (
                event.code === 'KeyH' &&
                snapshot.gameState.mode === 'playing' &&
                !(evidenceOpen || backlogOpen || settingsOpen || crashActive || actCard)
            ) {
                event.preventDefault();
                setUiHidden((v) => !v);
                return;
            }
            if (event.code === 'Escape') {
                if (uiHidden) {
                    setUiHidden(false);
                    return;
                }
                if (evidenceOpen) {
                    setSeenEvidenceIds(snapshot.gameState.evidenceIds);
                }
                setEvidenceOpen(false);
                setBacklogOpen(false);
                setSettingsOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [evidenceOpen, backlogOpen, settingsOpen, crashActive, actCard, snapshot.gameState.evidenceIds, snapshot.gameState.mode, uiHidden]);

    const isActTwo = Boolean(
        scene &&
            (scene.act === 2 ||
                scene.background === 'corrupted_void' ||
                scene.background === 'mira_space')
    );
    const isModalOpen =
        evidenceOpen || backlogOpen || settingsOpen || crashActive || Boolean(actCard);

    useEffect(() => {
        if (
            snapshot.gameState.mode !== 'playing' ||
            !isActTwo ||
            isModalOpen ||
            scene?.id.startsWith('ep0_')
        ) {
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
    }, [snapshot.gameState.mode, snapshot.gameState.currentSceneId, isActTwo, isModalOpen, scene?.id]);

    if (snapshot.gameState.mode === 'menu' || !scene) {
        return (
            <div className="game-shell">
                <MainMenu
                    meta={snapshot.metaMemory}
                    hasSave={coordinator.hasSavedGame()}
                    osUsername={snapshot.osUsername}
                    workspacePath={snapshot.workspacePath}
                    isMuted={snapshot.isMuted}
                    volume={snapshot.volume}
                    onStartNew={(resetMeta) => void coordinator.startNewCycle(resetMeta)}
                    onStartBonus={() => void coordinator.startBonusEpisode()}
                    onContinue={() => void coordinator.continueCycle()}
                    onOpenWorkspace={() => void coordinator.openWorkspaceFolder()}
                    onToggleMute={() => coordinator.toggleMute()}
                    onVolumeChange={(v) => coordinator.setVolume(v)}
                    onWipeAll={() => void coordinator.wipeAllProgress()}
                />
                {snapshot.endingSummary && !creditsDone && (
                    <CreditsOverlay
                        summary={snapshot.endingSummary}
                        osUsername={snapshot.osUsername}
                        onComplete={() => {
                            setCreditsDone(true);
                            coordinator.resumeMenuAudio();
                        }}
                    />
                )}
                {creditsDone && (
                    <EndingReportModal
                        summary={snapshot.endingSummary}
                        osUsername={snapshot.osUsername}
                        onClose={() => coordinator.dismissEndingSummary()}
                    />
                )}
            </div>
        );
    }

    const isBonusScene = scene.id.startsWith('ep0_');
    const visibleCharacters = scene.characters
        .filter((charState) => isBonusScene || !(charState.id === 'lika' && snapshot.metaMemory.likaDeleted))
        .map((charState) =>
            !isBonusScene && charState.id === 'lika' && snapshot.metaMemory.likaCorrupted
                ? { ...charState, emotion: 'glitched' as const, corruptionLevel: 0.9 }
                : charState
        );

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
    const newEvidenceIds = snapshot.gameState.evidenceIds.filter(
        (id) => !seenEvidenceIds.includes(id)
    );

    const closeEvidence = () => {
        setSeenEvidenceIds(snapshot.gameState.evidenceIds);
        setEvidenceOpen(false);
    };

    const actBadge = isBonusScene
        ? 'ДЕЛО №0'
        : scene.act === 0
        ? 'ПРОЛОГ'
        : scene.act === 1
        ? 'АКТ 1'
        : 'АКТ 2 // СБОЙ';

    const hasShocked = visibleCharacters.some((c) => c.emotion === 'shocked');
    const dramaticCamera =
        scene.music === 'pursuit' || Boolean(snapshot.objectionBanner) || hasShocked;
    const miraCloseScale =
        scene.background === 'mira_space' &&
        visibleCharacters.length === 1 &&
        visibleCharacters[0]?.id === 'mira'
            ? 1 + miraSpaceDepth * 0.055
            : 1;
    const activeSpeakerSlot = visibleCharacters.find((c) => c.id === scene.speakerId)?.slot;

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!shellRef.current || rafParallaxRef.current !== null) {
            return;
        }
        const { clientX, clientY } = event;
        rafParallaxRef.current = window.requestAnimationFrame(() => {
            rafParallaxRef.current = null;
            if (!shellRef.current) {
                return;
            }
            const nx = (clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
            const ny = (clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
            shellRef.current.style.setProperty('--px', nx.toFixed(3));
            shellRef.current.style.setProperty('--py', ny.toFixed(3));
        });
    };

    const handleWorkspaceHudClick = () => {
        if (isActTwo && !isBonusScene && workspaceBaitCount === 0) {
            setWorkspaceBaitCount(1);
            setWorkspaceShake(true);
            audio.playSfx('glitch');
            coordinator.showTempToast(
                'Куда ты жмёшь, ' + snapshot.osUsername + '? Тебе туда не нужно.'
            );
            window.setTimeout(() => setWorkspaceShake(false), 380);
            return;
        }
        void coordinator.openWorkspaceFolder();
    };

    return (
        <div
            ref={shellRef}
            onMouseMove={handleMouseMove}
            onContextMenu={(e) => {
                if (!isModalOpen && scene.kind === 'dialogue') {
                    e.preventDefault();
                    setUiHidden((v) => !v);
                }
            }}
            onClick={() => {
                if (uiHidden) {
                    setUiHidden(false);
                }
            }}
            className={
                'game-shell ' +
                (isActTwo ? 'theme-corrupted ' : '') +
                (scene.glitchIntensity > 0.7 ? 'glitch-active ' : '') +
                (scene.background === 'mira_space' ? 'mira-space-tremor' : '')
            }
        >
            <div className={'bg-parallax ' + (dramaticCamera ? 'camera-zoom' : '')}>
                <ProceduralBackground background={scene.background} />
                <AtmosphereOverlay background={scene.background} />
            </div>

            <div
                className={'stage-layer stage-parallax ' + (dramaticCamera ? 'camera-zoom' : '')}
                style={{
                    transform:
                        'translate3d(calc(var(--px, 0) * 18px), calc(var(--py, 0) * 6px), 0) scale(' +
                        (dramaticCamera ? Math.max(1.055, miraCloseScale) : miraCloseScale) +
                        ')'
                }}
            >
                {visibleCharacters.map((charState) => (
                    <CharacterPortrait key={charState.id} character={charState} />
                ))}
            </div>

            <CgIllustrationOverlay cgId={scene.cgOverride} />

            <HorrorVisualOverlay
                effect={scene.horrorEffect}
                osUsername={snapshot.osUsername}
                sceneId={scene.id}
            />

            {!uiHidden && (
            <header className="desk-topbar">
                <div className="desk-pill">
                    <button className="pill-btn" onClick={() => coordinator.returnToMenu()}>
                        <UiIcon name="menu" size={14} /> Меню
                    </button>
                    {!isBonusScene && (
                        <>
                            <span className="desk-sep">|</span>
                            <button
                                className="pill-btn"
                                style={{ position: 'relative' }}
                                onClick={() => {
                                    audio.playSfx('page');
                                    setEvidenceOpen(true);
                                }}
                            >
                                <UiIcon name="search" size={14} color="#ffd166" /> Улики ({snapshot.gameState.evidenceIds.length})
                                {newEvidenceIds.length > 0 && <span className="hud-dot" />}
                            </button>
                            <button
                                className="pill-btn"
                                onClick={() => {
                                    audio.playSfx('page');
                                    setBacklogOpen(true);
                                }}
                            >
                                <UiIcon name="history" size={14} /> История
                            </button>
                            <button
                                className={'pill-btn ' + (workspaceShake ? 'workspace-bait-shake' : '')}
                                style={
                                    workspaceBaitCount > 0 && isActTwo
                                        ? { color: '#ff4d6d' }
                                        : undefined
                                }
                                onClick={handleWorkspaceHudClick}
                            >
                                <UiIcon name="folder" size={14} /> ./workspace/
                            </button>
                        </>
                    )}
                </div>

                <div className="desk-pill desk-pill-accent">
                    <span>{actBadge}</span>
                    <span className="desk-sep">•</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{clock}</span>
                </div>

                <div className="desk-pill">
                    <button
                        className={'pill-btn ' + (snapshot.autoPlay ? 'pill-btn-active' : '')}
                        onClick={() => coordinator.toggleAutoPlay()}
                    >
                        <UiIcon name="auto" size={14} /> {snapshot.autoPlay ? 'Авто: ВКЛ' : 'Авто'}
                    </button>
                    <button className="pill-btn" onClick={() => setSettingsOpen(true)}>
                        <UiIcon name="settings" size={14} /> Настройки
                    </button>
                    <button className="pill-btn" onClick={() => coordinator.toggleMute()}>
                        <UiIcon name={snapshot.isMuted ? 'sound_off' : 'sound_on'} size={14} />{' '}
                        {snapshot.isMuted ? 'Выкл' : 'Звук'}
                    </button>
                </div>
            </header>
            )}

            {uiHidden && (
                <div className="ui-hidden-hint">
                    Интерфейс скрыт (H / ПКМ / Клик — вернуть)
                </div>
            )}

            {snapshot.notification && !uiHidden && (
                <div className="toast-banner" onClick={() => coordinator.dismissNotification()}>
                    {snapshot.notification}
                </div>
            )}

            {snapshot.objectionBanner && (
                <div className="objection-stamp">
                    <div className="speedlines-overlay" />
                    <div className="objection-stamp-box">
                        <UiIcon name="bolt" size={30} color="#ffd166" /> {snapshot.objectionBanner}
                    </div>
                </div>
            )}

            {pressBanner && (
                <div className="objection-stamp">
                    <div className="speedlines-overlay" />
                    <div className="press-stamp-box">
                        <UiIcon name="press" size={28} color="#1a0d16" /> {pressBanner}
                    </div>
                </div>
            )}


            {snapshot.rgbBurstActive && <div className="rgb-glitch-burst" />}
            {shockFlashActive && <div className="shock-flash-overlay" />}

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
                    <div style={{ fontSize: 24, fontWeight: 700, color: 'rgba(255, 42, 109, 0.85)', letterSpacing: 1, textAlign: 'center', padding: '0 40px' }}>
                        {formatIdleWhisper(snapshot.osUsername)}
                    </div>
                </div>
            )}

            {!uiHidden && scene.kind === 'choice' && (
                <ChoiceOverlay
                    choices={scene.choices}
                    flags={snapshot.gameState.flags}
                    osUsername={snapshot.osUsername}
                    onSelect={(id) => void coordinator.selectChoice(id)}
                />
            )}

            {!uiHidden && scene.kind === 'inspect' && (
                <HotspotOverlay
                    hotspots={scene.hotspots}
                    proceedChoice={scene.proceedChoice}
                    flags={snapshot.gameState.flags}
                    onSelect={(id) => void coordinator.selectChoice(id)}
                />
            )}

            {!uiHidden && isCrossExam && visibleStatements.length > 0 && (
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
                        audio.playSfx('press', scene.speakerId, activeSpeakerSlot);
                        const isNewUnlock =
                            Boolean(setsFlag) && !snapshot.gameState.flags.includes(setsFlag!);
                        if (setsFlag) {
                            coordinator.addFlag(setsFlag);
                        }
                        if (isNewUnlock) {
                            if (pressTimerRef.current !== null) {
                                window.clearTimeout(pressTimerRef.current);
                            }
                            setPressBanner('ПОГОДИ!');
                            coordinator.showTempToast('+ НОВОЕ ПОКАЗАНИЕ ДОБАВЛЕНО В ПРОТОКОЛ');
                            pressTimerRef.current = window.setTimeout(() => {
                                pressTimerRef.current = null;
                                setPressBanner(null);
                            }, 1150);
                        }
                    }}
                    onOpenEvidence={() => {
                        audio.playSfx('page');
                        setEvidenceOpen(true);
                    }}
                />
            )}

            {!uiHidden && !actCard && !crashActive && (
                <DialogueBox
                    speakerId={scene.speakerId}
                    speakerNameOverride={scene.speakerNameOverride}
                    rawText={rawText}
                    osUsername={snapshot.osUsername}
                    textSpeedMs={snapshot.textSpeedMs}
                    autoPlay={snapshot.autoPlay}
                    glitchIntensity={scene.glitchIntensity}
                    compact={isInspect}
                    isCrossExamIntro={isCrossExam || scene.kind === 'choice' || isInspect || isModalOpen}
                    onAdvance={() => void coordinator.advanceDialogue()}
                    onTypeTick={(speaker) => audio.playSfx('type', speaker, activeSpeakerSlot)}
                />
            )}

            <EvidenceDrawer
                isOpen={evidenceOpen}
                canPresent={isCrossExam}
                act={scene.act}
                kirDeleted={snapshot.metaMemory.kirDeleted}
                kirSaved={Boolean(snapshot.metaMemory.kirSavedByPlayer)}
                likaDeleted={Boolean(snapshot.metaMemory.likaDeleted)}
                flags={snapshot.gameState.flags}
                solvedCrossExams={snapshot.gameState.solvedCrossExams}
                newEvidenceIds={newEvidenceIds}
                osUsername={snapshot.osUsername}
                evidenceList={coordinator.getOwnedEvidence()}
                workspaceFiles={snapshot.workspaceFiles}
                workspacePath={snapshot.workspacePath}
                onPresent={(evId) => {
                    if (isCrossExam && visibleStatements[safeStatementIdx]) {
                        const targetStatement = visibleStatements[safeStatementIdx];
                        closeEvidence();
                        void coordinator.presentEvidence(evId, targetStatement.id);
                    }
                }}
                onOpenExplorer={() => void coordinator.openWorkspaceFolder()}
                onRefreshWorkspace={() => void coordinator.refreshWorkspace()}
                onClose={closeEvidence}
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

            {actCard && (
                <ActTitleCardOverlay
                    card={actCard}
                    onComplete={() => setActCard(null)}
                />
            )}

            <GlitchOverlay intensity={scene.glitchIntensity} />
        </div>
    );
}
