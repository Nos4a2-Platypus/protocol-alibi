/** Canonical identifiers for club members and the meta-system narrator. */
export type CharacterId = 'mira' | 'lika' | 'kir' | 'system' | 'narrator';

/** Supported facial expressions and corruption states for procedural SVG portraits. */
export type CharacterEmotion =
    | 'neutral'
    | 'happy'
    | 'smile'
    | 'thinking'
    | 'shocked'
    | 'sad'
    | 'possessive'
    | 'glitched'
    | 'broken';

/** Horizontal stage slot for positioning characters on screen. */
export type CharacterSlot = 'left' | 'center' | 'right';

/** Visual presentation state of an active character sprite on stage. */
export interface CharacterStageState {
    id: Exclude<CharacterId, 'narrator' | 'system'>;
    emotion: CharacterEmotion;
    slot: CharacterSlot;
    highlighted: boolean;
    corruptionLevel: number;
}