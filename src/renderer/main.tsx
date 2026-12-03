import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ContradictionEvaluatorService } from './application/services/ContradictionEvaluatorService';
import { MetaDirectorService } from './application/services/MetaDirectorService';
import { GameEngineCoordinator } from './application/store/GameEngineCoordinator';
import { AdvanceDialogueUseCase } from './application/usecases/AdvanceDialogueUseCase';
import { MakeChoiceUseCase } from './application/usecases/MakeChoiceUseCase';
import { PresentEvidenceUseCase } from './application/usecases/PresentEvidenceUseCase';
import { StartNewCycleUseCase } from './application/usecases/StartNewCycleUseCase';
import { SyncWorkspaceEventsUseCase } from './application/usecases/SyncWorkspaceEventsUseCase';
import { WebAudioSynthesizer } from './infrastructure/audio/WebAudioSynthesizer';
import { EvidenceCatalog } from './infrastructure/data/EvidenceCatalog';
import { SceneRepository } from './infrastructure/data/SceneRepository';
import { RendererIpcBridgeAdapter } from './infrastructure/ipc/RendererIpcBridgeAdapter';
import { LocalStorageStateRepository } from './infrastructure/persistence/LocalStorageStateRepository';
import { GameViewport } from './presentation/components/GameViewport';
import './presentation/styles/theme.css';

async function loadOptionalFonts(): Promise<void> {
    const specs: Array<[string, string]> = [
        ['AlibiDisplay', './fonts/CormorantGaramond.woff2'],
        ['AlibiBody', './fonts/Manrope.woff2'],
        ['AlibiMono', './fonts/JetBrainsMono.woff2']
    ];
    for (const [family, url] of specs) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                continue;
            }
            const buffer = await response.arrayBuffer();
            const face = new FontFace(family, buffer);
            await face.load();
            document.fonts.add(face);
        } catch {
            // Optional local font absent; CSS system fallback remains active
        }
    }
}

void loadOptionalFonts();

const ipc = new RendererIpcBridgeAdapter();
const audio = new WebAudioSynthesizer();
const scenes = new SceneRepository();
const evidenceRegistry = new EvidenceCatalog();
const stateRepo = new LocalStorageStateRepository();
const evaluator = new ContradictionEvaluatorService();
const metaDirector = new MetaDirectorService(ipc);

const advanceUseCase = new AdvanceDialogueUseCase(scenes, stateRepo, metaDirector, audio, ipc);
const startUseCase = new StartNewCycleUseCase(scenes, stateRepo, metaDirector, audio, ipc);
const choiceUseCase = new MakeChoiceUseCase(scenes, advanceUseCase, audio);
const evidenceUseCase = new PresentEvidenceUseCase(scenes, evaluator, advanceUseCase, audio);
const syncWorkspaceUseCase = new SyncWorkspaceEventsUseCase(advanceUseCase, stateRepo, audio);

const coordinator = new GameEngineCoordinator({
    scenes,
    evidenceRegistry,
    stateRepo,
    audio,
    ipc,
    startUseCase,
    advanceUseCase,
    choiceUseCase,
    evidenceUseCase,
    syncWorkspaceUseCase
});

void coordinator.initialize();

const container = document.getElementById('root');
if (container) {
    createRoot(container).render(
        <StrictMode>
            <GameViewport coordinator={coordinator} audio={audio} />
        </StrictMode>
    );
}
