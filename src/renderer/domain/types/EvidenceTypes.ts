/** Represents a collectible clue or disk-linked meta-clue used in Cross-Examination. */
export interface IEvidenceItem {
    id: string;
    title: string;
    description: string;
    sourceLabel: string;
    isMetaEvidence: boolean;
    linkedFileName?: string;
}