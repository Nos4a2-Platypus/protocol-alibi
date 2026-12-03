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
import { CrossExamBar } from './CrossExamBar';
import { DialogueBox } from './DialogueBox';
import { EndingReportModal } from './EndingReportModal';
import { EvidenceDrawer } from './EvidenceDrawer';
import { GlitchOverlay } from './GlitchOverlay';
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
    const lastCrossExamIdRef = useRef<string | null>(null);
    const lastSceneKeyRef = useRef<string>('');
    const prevEmotionsRef = useRef<Record<string, CharacterEmotion>>({});

    const scene = coordinator.getCurrentScene();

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

        if (snapshot.gameState.mode === 'menu' || !scene) {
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

        if (enteredShocked) {
            setShockFlashActive(true);
            window.setTimeout(() => setShockFlashActive(false), 130);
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
            if (event.code === 'Escape') {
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
    }, [evidenceOpen, snapshot.gameState.evidenceIds]);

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
                    onStartNew={(resetMeta) => void coordinator.startNewCycle(resetMeta)}
                    onStartBonus={() => void coordinator.startBonusEpisode()}
                    onContinue={() => void coordinator.continueCycle()}
                    onOpenWorkspace={() => void coordinator.openWorkspaceFolder()}
                />
                <EndingReportModal
                    summary={snapshot.endingSummary}
                    osUsername={snapshot.osUsername}
                    onClose={() => coordinator.dismissEndingSummary()}
                />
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

    return (
        <div
            className={
                'game-shell ' +
                (isActTwo ? 'theme-corrupted ' : '') +
                (scene.glitchIntensity > 0.7 ? 'glitch-active ' : '') +
                (scene.background === 'mira_space' ? 'mira-space-tremor' : '')
            }
        >
            <ProceduralBackground background={scene.background} />
            <AtmosphereOverlay background={scene.background} />

            <div className="stage-layer">
                {visibleCharacters.map((charState) => (
                    <CharacterPortrait key={charState.id} character={charState} />
                ))}
            </div>

            <CgIllustrationOverlay cgId={scene.cgOverride} />

            <div className="hud-top">
                <div className="hud-group">
                    <button className="btn" onClick={() => coordinator.returnToMenu()}>
                        <UiIcon name="menu" size={14} /> Меню
                    </button>
                    {!isBonusScene && (
                        <>
                            <button
                                className="btn"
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
                                className="btn"
                                onClick={() => {
                                    audio.playSfx('page');
                                    setBacklogOpen(true);
                                }}
                            >
                                <UiIcon name="history" size={14} /> История
                            </button>
                            <button className="btn" onClick={() => void coordinator.openWorkspaceFolder()}>
                                <UiIcon name="folder" size={14} /> ./workspace/
                            </button>
                        </>
                    )}
                </div>
                <div className="hud-group">
                    <button
                        className={'btn ' + (snapshot.autoPlay ? 'btn-active' : '')}
                        onClick={() => coordinator.toggleAutoPlay()}
                    >
                        <UiIcon name="auto" size={14} /> {snapshot.autoPlay ? 'Авто: ВКЛ' : 'Авто'}
                    </button>
                    <button className="btn" onClick={() => setSettingsOpen(true)}>
                        <UiIcon name="settings" size={14} /> Настройки
                    </button>
                    <button className="btn" onClick={() => coordinator.toggleMute()}>
                        <UiIcon name={snapshot.isMuted ? 'sound_off' : 'sound_on'} size={14} />{' '}
                        {snapshot.isMuted ? 'Выкл' : 'Звук'}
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
                    <div className="objection-stamp-box">
                        <UiIcon name="bolt" size={30} color="#ffd166" /> {snapshot.objectionBanner}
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

            {!actCard && !crashActive && (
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
                    onTypeTick={(speaker) => audio.playSfx('type', speaker)}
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
