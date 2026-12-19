import { useEffect, useRef, useState } from "react";
import TacticalBoard from "../components/TacticalBoard";
import { IoHandRightSharp } from "react-icons/io5";
import { IoTrash } from "react-icons/io5";
import { FaPencil } from "react-icons/fa6";
import { FiPlusCircle } from "react-icons/fi";

import '../style/Board.css'
import { useLocation } from "react-router-dom";

const tools = [
    { id: 'add', icon: FiPlusCircle, label: 'Añadir jugador' },
    { id: 'move', icon: IoHandRightSharp, label: 'Mover' },
    { id: 'draw', icon: FaPencil, label: 'Dibujar' },
    { id: 'delete', icon: IoTrash, label: 'Borrar' }
];

export default function Board() {

    const location = useLocation();

    const [players, setPlayers] = useState([]);
    const [arrows, setArrows] = useState([]);
    const [currentArrow, setCurrentArrow] = useState();
    const [draggingId, setDraggingId] = useState(null);
    const [isErasing, setIsErasing] = useState(false);
    const [activeTool, setActiveTool] = useState('move');

    // Factor por el que se agrandan jugadores y trazos cuando la pista se ve pequeña
    const [uiScale, setUiScale] = useState(1);

    const svgRef = useRef(null);

    // Recalcula uiScale cada vez que cambia el tamaño real de la pista en pantalla
    useEffect(() => {
        console.log(location?.state?.match);
        const svg = svgRef.current;
        if (!svg) return;

        const update = () => {
            const ctm = svg.getScreenCTM();
            if (!ctm || !ctm.a) return;
            const pxPerUnit = ctm.a;
            // 0.78 => un jugador (radio 18) mide al menos ~14px de radio en pantalla
            const next = Math.min(2.2, Math.max(1, 0.78 / pxPerUnit));
            setUiScale(prev => (Math.abs(prev - next) > 0.02 ? next : prev));
        };

        update();
        const observer = new ResizeObserver(update);
        observer.observe(svg);
        window.addEventListener('orientationchange', update);
        return () => {
            observer.disconnect();
            window.removeEventListener('orientationchange', update);
        };
    }, []);

    const getSVGCoords = (e) => {
        const svg = svgRef.current;
        if (!svg || !e) return { x: 0, y: 0 };
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
    };

    const handleMouseDown = (id, e) => {
        if (activeTool === 'move') {
            setDraggingId(id);
        } else if (activeTool === 'draw') {
            const coords = getSVGCoords(e);
            setCurrentArrow({
                id: Date.now(),
                type: 'skate',
                points: [{ x: coords.x, y: coords.y }]
            })
        } else if (activeTool === 'delete') {
            setIsErasing(true);
            eraseAt(getSVGCoords(e));
        }
    }

    const handleBoardPointerDown = (e) => {
        const coords = getSVGCoords(e);
        if (activeTool === 'delete') {
            setIsErasing(true);
            eraseAt(coords);
            return;
        } else if (activeTool === 'add') {
            if (coords.x < 492) {
                spawnPlayerLocal(coords);
            } else {
                spawnPlayerVisiting(coords);
            }
        }

        if (activeTool !== 'draw') return;

        setCurrentArrow({
            id: Date.now(),
            type: 'pass',
            x1: coords.x,
            y1: coords.y,
            x2: coords.x,
            y2: coords.y
        })
    }

    const handleMouseMove = (e) => {
        if (!draggingId && !currentArrow && !isErasing) return;

        const coords = getSVGCoords(e);
        if (activeTool === 'move') {
            setPlayers(prev => prev.map(p => p.id === draggingId ? { ...p, x: coords.x, y: coords.y } : p
            ));
        } else if (activeTool === 'draw' && currentArrow) {
            if (currentArrow.type === 'pass') {
                setCurrentArrow(prev => ({ ...prev, x2: coords.x, y2: coords.y }));
            } else {
                const lastPoint = currentArrow.points[currentArrow.points.length - 1];
                const distance = Math.hypot(coords.x - lastPoint.x, coords.y - lastPoint.y);

                if (distance > 10 * uiScale) {
                    setCurrentArrow(prev => ({
                        ...prev,
                        points: [...prev.points, { x: coords.x, y: coords.y }]
                    }));
                }
            }
        } else if (activeTool === 'delete' && isErasing) {
            eraseAt(coords);
        }
    }

    const handleMouseUp = () => {
        setDraggingId(null);
        setIsErasing(false);
        if (currentArrow) {
            setArrows(prev => [...prev, currentArrow]);
            setCurrentArrow(null);
        }
    };

    const spawnPlayer = (coords, color, logo) => {
        setPlayers(prev => {
            const maxId = prev.reduce((m, p) => Math.max(m, p.id), 0);
            return prev.concat({ id: maxId + 1, logo: logo, color, textColor: '#ffffff', x: coords.x, y: coords.y });
        });
    }

    const spawnPlayerLocal = (coords) => spawnPlayer(coords, location?.state?.match ? ('#ffffff') : ('#000000'), location?.state?.match?.localTeam.logo);
    const spawnPlayerVisiting = (coords) => spawnPlayer(coords, location?.state?.match ? ('#ffffff') : ('#ee4848ff'), location?.state?.match?.visitingTeam.logo);

    const distanceToSegment = (px, py, x1, y1, x2, y2) => {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        if (lenSq === 0) return Math.hypot(px - x1, py - y1);
        let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    };

    // Las flechas de tipo 'skate' son polilíneas (points), las de 'pass' son una línea (x1..y2)
    const arrowHit = (a, x, y, radius) => {
        if (a.type === 'pass') {
            return distanceToSegment(x, y, a.x1, a.y1, a.x2, a.y2) <= radius;
        }
        const pts = a.points || [];
        if (pts.length === 1) return Math.hypot(x - pts[0].x, y - pts[0].y) <= radius;
        for (let i = 0; i < pts.length - 1; i++) {
            if (distanceToSegment(x, y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) <= radius) return true;
        }
        return false;
    };

    const eraseAt = (coords) => {
        setPlayers(prev => prev.filter(p => Math.hypot(p.x - coords.x, p.y - coords.y) > 25 * uiScale));
        setArrows(prev => prev.filter(a => !arrowHit(a, coords.x, coords.y, 15 * uiScale)));
    };

    return (
        <div id="mainDiv">
            <div id="tacticalBoardMainDiv">
                <TacticalBoard
                    svgRef={svgRef}
                    players={players}
                    handleMouseDown={handleMouseDown}
                    handleBoardPointerDown={handleBoardPointerDown}
                    handleMouseMove={handleMouseMove}
                    handleMouseUp={handleMouseUp}
                    arrows={arrows}
                    currentArrow={currentArrow}
                    uiScale={uiScale}
                    activeTool={activeTool}
                    draggingId={draggingId}
                    isErasing={isErasing}
                />
            </div>
            <div id="toolBarDiv">
                <div id="toolbar" role="toolbar" aria-label="Herramientas">
                    {
                        tools.map(tool => {
                            const Icon = tool.icon;
                            const isActive = activeTool === tool.id;
                            return (
                                <button
                                    key={tool.id}
                                    type="button"
                                    className={`toolDiv${isActive ? ' active' : ''}`}
                                    onClick={() => setActiveTool(tool.id)}
                                    aria-label={tool.label}
                                    aria-pressed={isActive}
                                    title={tool.label}
                                >
                                    <Icon id={tool.id === 'delete' ? `trashCan${isActive ? ' active' : ''}` : ''} className={`toolIcon${isActive ? ' active' : ''}`} size="1em" />
                                </button>
                            )
                        })
                    }
                </div>
            </div>
        </div>
    )
}
