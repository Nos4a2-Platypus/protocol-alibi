import { useState } from 'react';
import type { ChoiceOption, InspectHotspot } from '../../domain/types/SceneTypes';
import { UiIcon } from './UiIcon';

interface HotspotOverlayProps {
    hotspots: readonly InspectHotspot[];
    proceedChoice?: ChoiceOption;
    flags: readonly string[];
    onSelect: (id: string) => void;
}

export function HotspotOverlay({ hotspots, proceedChoice, flags, onSelect }: HotspotOverlayProps) {
    const [dodgedIds, setDodgedIds] = useState<string[]>([]);

    const canProceed =
        proceedChoice &&
        (!proceedChoice.requiredFlag || flags.includes(proceedChoice.requiredFlag)) &&
        (!proceedChoice.requiredFlags ||
            proceedChoice.requiredFlags.every((flag) => flags.includes(flag)));

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                zIndex: 29,
                pointerEvents: 'none'
            }}
        >
            {hotspots.map((spot) => {
                const visited = Boolean(spot.inspectedFlag && flags.includes(spot.inspectedFlag));
                const isDodging = Boolean(spot.corruptedShift && visited && dodgedIds.includes(spot.id));
                const shiftX = isDodging ? -6 : 0;
                return (
                    <button
                        key={spot.id}
                        type="button"
                        className={'hotspot-zone ' + (visited ? 'hotspot-visited' : '')}
                        style={{
                            pointerEvents: 'auto',
                            left: spot.xPct + shiftX + '%',
                            top: spot.yPct + '%',
                            width: spot.widthPct + '%',
                            height: spot.heightPct + '%',
                            borderColor: isDodging ? '#ff0054' : undefined
                        }}
                        onMouseEnter={() => {
                            if (spot.corruptedShift && visited && !dodgedIds.includes(spot.id)) {
                                setDodgedIds((prev) => [...prev, spot.id]);
                            }
                        }}
                        onClick={() => onSelect(spot.id)}
                    >
                        <span className="hotspot-badge">
                            <UiIcon
                                name={isDodging ? 'warn' : visited ? 'check' : 'search'}
                                size={13}
                                color={isDodging ? '#ff2a6d' : visited ? '#81b29a' : '#ffd166'}
                            />
                            <span>{isDodging ? 'НЕ СМОТРИ СЮДА' : spot.label}</span>
                        </span>
                    </button>
                );
            })}

            {proceedChoice && canProceed && (
                <button
                    type="button"
                    className="btn btn-danger"
                    style={{
                        pointerEvents: 'auto',
                        position: 'absolute',
                        right: 48,
                        bottom: 118,
                        padding: '11px 22px',
                        fontSize: 15,
                        boxShadow: '0 8px 28px rgba(0, 0, 0, 0.72)'
                    }}
                    onClick={() => onSelect(proceedChoice.id)}
                >
                    <span>{proceedChoice.label.replace(' ▶', '')}</span>
                    <UiIcon name="play" size={14} />
                </button>
            )}
        </div>
    );
}
