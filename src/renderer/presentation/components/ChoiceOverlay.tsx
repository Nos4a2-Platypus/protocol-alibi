import type { ChoiceOption } from '../../domain/types/SceneTypes';

interface ChoiceOverlayProps {
    choices: readonly ChoiceOption[];
    osUsername: string;
    onSelect: (choiceId: string) => void;
}

export function ChoiceOverlay({ choices, osUsername, onSelect }: ChoiceOverlayProps) {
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
            {choices.map((choice) => (
                <button
                    key={choice.id}
                    className={`btn ${choice.isMetaTampered ? 'btn-danger glitch-active' : ''}`}
                    style={{ minWidth: 460, padding: '13px 22px', fontSize: 15 }}
                    onClick={() => onSelect(choice.id)}
                >
                    {choice.label.replaceAll('{USERNAME}', osUsername)}
                </button>
            ))}
        </div>
    );
}