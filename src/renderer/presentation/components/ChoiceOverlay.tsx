import { useEffect, useState } from 'react';
import type { ChoiceOption } from '../../domain/types/SceneTypes';

interface ChoiceOverlayProps {
    choices: readonly ChoiceOption[];
    flags: readonly string[];
    osUsername: string;
    onSelect: (choiceId: string) => void;
}

export function ChoiceOverlay({ choices, flags, osUsername, onSelect }: ChoiceOverlayProps) {
    const [dodges, setDodges] = useState(0);
    const choiceKey = choices.map((c) => c.id).join('|');

    useEffect(() => {
        setDodges(0);
    }, [choiceKey]);

    const visibleChoices = choices.filter(
        (choice) =>
            (!choice.requiredFlag || flags.includes(choice.requiredFlag)) &&
            (!choice.requiredFlags || choice.requiredFlags.every((flag) => flags.includes(flag))) &&
            (!choice.forbiddenFlag || !flags.includes(choice.forbiddenFlag))
    );

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                bottom: 165,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 30,
                background: 'rgba(10, 5, 14, 0.45)'
            }}
        >
            <div className="desk-widget" style={{ minWidth: 500, maxWidth: 620, overflow: 'visible' }}>
                <div className="widget-titlebar" style={{ borderRadius: '12px 12px 0 0' }}>
                    <span>ВЫБОР ДЕЙСТВИЯ</span>
                    <span className="widget-dots">
                        <i />
                        <i />
                    </span>
                </div>
                <div className="widget-body" style={{ gap: 10 }}>
                    {visibleChoices.map((choice, index) => {
                        const canDodge = choice.id === 'break_words' && dodges < 2;
                        const dodgeOffset =
                            choice.id === 'break_words' && dodges === 1
                                ? 'translate(130px, -62px)'
                                : choice.id === 'break_words' && dodges === 2
                                ? 'translate(-90px, 28px)'
                                : 'none';
                        return (
                            <button
                                key={choice.id}
                                className={'btn ' + (choice.isMetaTampered ? 'btn-danger glitch-active' : '')}
                                style={{
                                    width: '100%',
                                    justifyContent: 'flex-start',
                                    padding: '12px 18px',
                                    fontSize: 14,
                                    position: 'relative',
                                    zIndex: choice.id === 'break_words' ? 5 : 1,
                                    transform: dodgeOffset,
                                    transition: 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)'
                                }}
                                onMouseEnter={() => {
                                    if (canDodge) {
                                        setDodges((d) => d + 1);
                                    }
                                }}
                                onClick={() => onSelect(choice.id)}
                            >
                                <span style={{ fontFamily: 'var(--font-mono)', opacity: 0.7, fontSize: 12 }}>
                                    0{index + 1}
                                </span>
                                <span>{choice.label.replaceAll('{USERNAME}', osUsername)}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
