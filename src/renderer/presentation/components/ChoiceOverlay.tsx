import type { ChoiceOption } from '../../domain/types/SceneTypes';

interface ChoiceOverlayProps {
    choices: readonly ChoiceOption[];
    onSelect: (choiceId: string) => void;
}

export function ChoiceOverlay({ choices, onSelect }: ChoiceOverlayProps) {
    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                bottom: 180,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 14,
                zIndex: 30,
                background: 'rgba(10, 5, 14, 0.45)'
            }}
        >
            {choices.map((choice) => (
                <button
                    key={choice.id}
                    className={`btn ${choice.isMetaTampered ? 'btn-danger glitch-active' : ''}`}
                    style={{ minWidth: 440, padding: '14px 22px', fontSize: 15 }}
                    onClick={() => onSelect(choice.id)}
                >
                    {choice.label}
                </button>
            ))}
        </div>
    );
}