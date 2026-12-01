import type { IEvidenceItem } from '../types/EvidenceTypes';

/** Contract for looking up evidence items by identifier. */
export interface IEvidenceRegistry {
    /** @returns Evidence definition or null if unknown id. */
    getById(id: string): IEvidenceItem | null;
    /** @returns Resolved array of evidence items preserving requested order. */
    getByIds(ids: readonly string[]): IEvidenceItem[];
}