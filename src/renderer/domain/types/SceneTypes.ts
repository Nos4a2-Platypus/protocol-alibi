import type { CharacterEmotion, CharacterId, CharacterStageState } from './CharacterTypes';

/** Procedural background identifiers. */
export type BackgroundId = 'club_warm' | 'interrogation' | 'corrupted_void';

/** Procedural audio track identifiers. */
export type MusicTrackId = 'silent' | 'cozy_club' | 'investigation' | 'unease' | 'act2_drone' | 'distorted_menu';

/** Procedural sound effect identifiers. */
export type SfxId = 'type' | 'select' | 'objection' | 'penalty' | 'glitch' | 'file_write';

/** Meta-horror directives executed against ./workspace/ or native OS window. */
export type MetaDirectiveType =
    | 'NONE'
    | 'INIT_WORKSPACE'
    | 'WRITE_KIR_NOTE'
    | 'WRITE_LIKA_SOS'
    | 'DELETE_KIR_FILE'
    | 'WRITE_MIRA_PROTOCOL'
    | 'RESET_WORKSPACE';

/** Base visual and narrative attributes shared across scene nodes. */
export interface BaseSceneNode {
    id: string;
    act: 0 | 1 | 2;
    background: BackgroundId;
    music: MusicTrackId;
    sfx?: SfxId;
    glitchIntensity: number;
    characters: readonly CharacterStageState[];
    speakerId: CharacterId;
    speakerNameOverride?: string;
    speakerEmotion?: CharacterEmotion;
    windowTitle?: string;
    addEvidenceIds?: readonly string[];
    setFlags?: readonly string[];
    metaDirective?: MetaDirectiveType;
}

/** Standard linear dialogue scene node. */
export interface DialogueSceneNode extends BaseSceneNode {
    kind: 'dialogue';
    text: string;
    nextSceneId: string | null;
    isEnding?: boolean;
    endingTitle?: string;
}

/** Player choice option supporting optional meta-horror button tampering. */
export interface ChoiceOption {
    id: string;
    label: string;
    nextSceneId: string;
    isMetaTampered?: boolean;
    requiredFlag?: string;
}

/** Branching choice scene node. */
export interface ChoiceSceneNode extends BaseSceneNode {
    kind: 'choice';
    promptText: string;
    choices: readonly ChoiceOption[];
}

/** Single testimony statement inside a Cross-Examination sequence. */
export interface CrossExamStatement {
    id: string;
    text: string;
    hint: string;
    acceptedEvidenceIds: readonly string[];
    requiresDeletedFile?: string;
    contradictionSuccessNextId?: string;
}

/** Cross-Examination interrogation scene node. */
export interface CrossExamSceneNode extends BaseSceneNode {
    kind: 'cross_exam';
    title: string;
    introText: string;
    statements: readonly CrossExamStatement[];
    defaultSuccessNextId: string;
    wrongEvidenceNextId: string;
    exhaustedStabilityNextId?: string;
}

/** Discriminated union of all playable scenario node types. */
export type SceneNode = DialogueSceneNode | ChoiceSceneNode | CrossExamSceneNode;

/** Outcome returned by IContradictionEvaluator. */
export interface ContradictionResult {
    matched: boolean;
    missingDiskDeletion?: string;
    nextSceneId?: string;
    feedbackMessage: string;
}