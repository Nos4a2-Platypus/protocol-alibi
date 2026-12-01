import type { CharacterStageState } from '../../domain/types/CharacterTypes';

export interface CharacterVisualProfile {
    hairLight: string;
    hairDark: string;
    irisTop: string;
    irisBottom: string;
    skin: string;
    skinShadow: string;
    tieColor: string;
    blazer: string;
    shirt: string;
    hasGlasses: boolean;
    hasRibbon: boolean;
    hairStyle: 'long_flowing' | 'sleek_bob' | 'layered_short';
}

export const CHARACTER_VISUALS: Record<CharacterStageState['id'], CharacterVisualProfile> = {
    mira: {
        hairLight: '#d16b82',
        hairDark: '#7b2944',
        irisTop: '#2a9d8f',
        irisBottom: '#80ed99',
        skin: '#ffe6dc',
        skinShadow: '#efc3b4',
        tieColor: '#ff5d8f',
        blazer: '#3a2d46',
        shirt: '#fff9fb',
        hasGlasses: false,
        hasRibbon: true,
        hairStyle: 'long_flowing'
    },
    lika: {
        hairLight: '#635b8a',
        hairDark: '#2c2747',
        irisTop: '#d97706',
        irisBottom: '#fcd34d',
        skin: '#fce5db',
        skinShadow: '#e6beae',
        tieColor: '#f4a261',
        blazer: '#25283d',
        shirt: '#f8fafc',
        hasGlasses: true,
        hasRibbon: false,
        hairStyle: 'sleek_bob'
    },
    kir: {
        hairLight: '#4f73a3',
        hairDark: '#233654',
        irisTop: '#2563eb',
        irisBottom: '#93c5fd',
        skin: '#f8dccb',
        skinShadow: '#deb49e',
        tieColor: '#e63946',
        blazer: '#1e293b',
        shirt: '#f1f5f9',
        hasGlasses: false,
        hasRibbon: false,
        hairStyle: 'layered_short'
    }
};