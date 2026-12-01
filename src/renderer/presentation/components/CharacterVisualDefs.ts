import type { CharacterStageState } from '../../domain/types/CharacterTypes';

export interface CharacterVisualProfile {
    hairLight: string;
    hairDark: string;
    irisTop: string;
    irisBottom: string;
    skin: string;
    skinShadow: string;
    accentColor: string;
    outerwear: string;
    outerwearShade: string;
    innerShirt: string;
    outfitStyle: 'cardigan_bow' | 'turtleneck_coat' | 'open_jacket_tie';
    eyeStyle: 'warm_wide' | 'sharp_cat' | 'calm_sharp';
    hasGlasses: boolean;
    hasHairpins: boolean;
    hasSideRibbons: boolean;
    hairStyle: 'long_wavy' | 'asym_bob' | 'messy_sidepart';
}

export const CHARACTER_VISUALS: Record<CharacterStageState['id'], CharacterVisualProfile> = {
    mira: {
        hairLight: '#e07a94',
        hairDark: '#7d2846',
        irisTop: '#1b998b',
        irisBottom: '#a7f3d0',
        skin: '#ffe7de',
        skinShadow: '#ebc0b0',
        accentColor: '#ff4d6d',
        outerwear: '#f4acb7',
        outerwearShade: '#d88c9a',
        innerShirt: '#fff9fb',
        outfitStyle: 'cardigan_bow',
        eyeStyle: 'warm_wide',
        hasGlasses: false,
        hasHairpins: false,
        hasSideRibbons: true,
        hairStyle: 'long_wavy'
    },
    lika: {
        hairLight: '#6b6096',
        hairDark: '#28223d',
        irisTop: '#b45309',
        irisBottom: '#fde68a',
        skin: '#fce7dd',
        skinShadow: '#e2b8a7',
        accentColor: '#fbbf24',
        outerwear: '#23263a',
        outerwearShade: '#151726',
        innerShirt: '#5b2333',
        outfitStyle: 'turtleneck_coat',
        eyeStyle: 'sharp_cat',
        hasGlasses: true,
        hasHairpins: true,
        hasSideRibbons: false,
        hairStyle: 'asym_bob'
    },
    kir: {
        hairLight: '#567cb0',
        hairDark: '#1e304a',
        irisTop: '#1d4ed8',
        irisBottom: '#93c5fd',
        skin: '#f7dac8',
        skinShadow: '#dab098',
        accentColor: '#e63946',
        outerwear: '#28364a',
        outerwearShade: '#182230',
        innerShirt: '#f1f5f9',
        outfitStyle: 'open_jacket_tie',
        eyeStyle: 'calm_sharp',
        hasGlasses: false,
        hasHairpins: false,
        hasSideRibbons: false,
        hairStyle: 'messy_sidepart'
    }
};