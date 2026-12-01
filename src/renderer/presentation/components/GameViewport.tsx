import { useEffect, useState, useSyncExternalStore } from 'react';
import type { IAudioSynthesizer } from '../../domain/contracts/IAudioSynthesizer';
import type { GameEngineCoordinator } from '../../application/store/GameEngineCoordinator';
import { CharacterPortrait } from './CharacterPortrait';
import { ChoiceOverlay } from './ChoiceOverlay';
import { CrossExamBar } from './CrossExamBar';
import { DialogueBox } from './DialogueBox';
import { EvidenceDrawer } from './EvidenceDrawer';
import { GlitchOverlay } from './GlitchOverlay';
import { MainMenu } from './MainMenu';
import { ProceduralBackground } from './ProceduralBackground';

interface GameViewportProps {
    coordinator: GameEngineCoordinator;
    audio: IAudioSynthesizer;
}

export function GameViewport({ coordinator, audio }: GameViewportProps) {
    const snapshot = useSyncExternalStore(coordinator.subscribe, coordinator.getSnapshot);
    const [statementIdx, setStatementIdx] = useState(0);
    const [evidenceOpen, setEvidenceOpen] = useState(false);

    const scene = coordinator.getCurrentScene();

    useEffect(() => {
        setStatementIdx(0);
        setEvidenceOpen(false);
    }, [snapshot.gameState.currentSceneId]);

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

    const isActTwo = scene.act === 2 || scene.background === 'corrupted_void';
    const isCrossExam = scene.kind === 'cross_exam';
    const rawText =
        scene.kind === 'dialogue'
            ? scene.text
            : scene.kind === 'choice'
            ? scene.promptText
            : scene.introText;

    return (
        <div className={`game-shell ${isActTwo ? 'theme-corrupted' : ''} ${scene.glitchIntensity > 0.7 ? 'glitch-active' : ''}`}>
            <ProceduralBackground background={scene.background} />

            <div className="stage-layer">
                {scene.characters.map((charState) => (
                    <CharacterPortrait key={charState.id} character={charState} />
                ))}
            </div>

            <div className="hud-top">
                <div className="hud-group">
                    <button className="btn" onClick={() => coordinator.returnToMenu()}>☰ Меню</button>
                    <button className="btn" onClick={() => setEvidenceOpen(true)}>
                        🔍 Улики ({snapshot.gameState.evidenceIds.length})
                    </button>
                    <button className="btn" onClick={() => void coordinator.openWorkspaceFolder()}>
                        📁 ./workspace/
                    </button>
                </div>
                <div className="hud-group">
                    <button className="btn" onClick={() => coordinator.toggleMute()}>
                        {snapshot.isMuted ? '🔇 Звук выкл' : '🔊 Звук вкл'}
                    </button>
                </div>
            </div>

            {snapshot.notification && (
                <div className="toast-banner" onClick={() => coordinator.dismissNotification()}>
                    {snapshot.notification}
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

            {scene.kind === 'cross_exam' && (
                <CrossExamBar
                    scene={scene}
                    statementIndex={statementIdx}
                    stability={snapshot.gameState.stability}
                    osUsername={snapshot.osUsername}
                    onPrev={() => setStatementIdx((i) => (i - 1 + scene.statements.length) % scene.statements.length)}
                    onNext={() => setStatementIdx((i) => (i + 1) % scene.statements.length)}
                    onOpenEvidence={() => setEvidenceOpen(true)}
                />
            )}

            <DialogueBox
                speakerId={scene.speakerId}
                speakerNameOverride={scene.speakerNameOverride}
                rawText={rawText}
                osUsername={snapshot.osUsername}
                isCrossExamIntro={isCrossExam || scene.kind === 'choice' || evidenceOpen}
                onAdvance={() => void coordinator.advanceDialogue()}
                onTypeTick={() => audio.playSfx('type')}
            />

            <EvidenceDrawer
                isOpen={evidenceOpen}
                canPresent={isCrossExam}
                osUsername={snapshot.osUsername}
                evidenceList={coordinator.getOwnedEvidence()}
                workspaceFiles={snapshot.workspaceFiles}
                workspacePath={snapshot.workspacePath}
                onPresent={(evId) => {
                    if (scene.kind === 'cross_exam') {
                        const targetStatement = scene.statements[statementIdx];
                        setEvidenceOpen(false);
                        void coordinator.presentEvidence(evId, targetStatement.id);
                    }
                }}
                onOpenExplorer={() => void coordinator.openWorkspaceFolder()}
                onRefreshWorkspace={() => void coordinator.refreshWorkspace()}
                onClose={() => setEvidenceOpen(false)}
            />

            <GlitchOverlay intensity={scene.glitchIntensity} />
        </div>
    );
}