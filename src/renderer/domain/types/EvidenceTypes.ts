export type EvidenceIconId =
    | 'charter'
    | 'cup'
    | 'watch'
    | 'chalk'
    | 'window'
    | 'keycard'
    | 'note'
    | 'log'
    | 'script'
    | 'sos'
    | 'chr'
    | 'archive';

export interface IEvidenceItem {
    id: string;
    title: string;
    description: string;
    sourceLabel: string;
    isMetaEvidence: boolean;
    linkedFileName?: string;
    icon?: EvidenceIconId;
}