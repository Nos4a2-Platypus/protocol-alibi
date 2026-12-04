import type { CharacterEmotion, CharacterId, CharacterStageState } from './CharacterTypes';

export type BackgroundId =
    | 'club_warm'
    | 'interrogation'
    | 'corrupted_void'
    | 'archive_room'
    | 'mira_space'
    | 'hallway';

export type MusicTrackId =
    | 'silent'
    | 'menu_calm'
    | 'cozy_club'
    | 'hallway_twilight'
    | 'investigation'
    | 'pursuit'
    | 'unease'
    | 'act2_drone'
    | 'confession'
    | 'music_box'
    | 'distorted_menu';

export type SfxId = 'type' | 'select' | 'press' | 'objection' | 'penalty' | 'glitch' | 'file_write' | 'page';

export type HorrorEffectType = 'eyes_flash' | 'watcher_stare';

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
    cgOverride?: string;
    horrorEffect?: HorrorEffectType;
    redirectIfFlag?: { flag: string; targetSceneId: string };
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
    forbiddenFlag?: string;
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
