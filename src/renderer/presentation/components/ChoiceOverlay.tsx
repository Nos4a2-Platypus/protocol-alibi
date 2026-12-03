import type { ChoiceOption } from '../../domain/types/SceneTypes';

interface ChoiceOverlayProps {
    choices: readonly ChoiceOption[];
    flags: readonly string[];
    osUsername: string;
    onSelect: (choiceId: string) => void;
}

export function ChoiceOverlay({ choices, flags, osUsername, onSelect }: ChoiceOverlayProps) {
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
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 12,
                zIndex: 30,
                background: 'rgba(10, 5, 14, 0.48)'
            }}
        >
            {visibleChoices.map((choice) => (
                <button
                    key={choice.id}
                    className={'btn ' + (choice.isMetaTampered ? 'btn-danger glitch-active' : '')}
                    style={{ minWidth: 460, padding: '13px 22px', fontSize: 15 }}
                    onClick={() => onSelect(choice.id)}
                >
                    {choice.label.replaceAll('{USERNAME}', osUsername)}
                </button>
            ))}
        </div>
    );
}
