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

const BASE_VIEWBOX = { x: 0, y: 0, w: 984, h: 484 };
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

const clampViewBox = ({ x, y, w }) => {
    const cw = Math.min(BASE_VIEWBOX.w, Math.max(BASE_VIEWBOX.w / MAX_ZOOM, w));
    const ch = cw * (BASE_VIEWBOX.h / BASE_VIEWBOX.w);
    const cx = Math.min(BASE_VIEWBOX.w - cw, Math.max(0, x));
    const cy = Math.min(BASE_VIEWBOX.h - ch, Math.max(0, y));
    return { x: cx, y: cy, w: cw, h: ch };
};

export default function Board() {

    const location = useLocation();

    const [players, setPlayers] = useState([]);
    const [arrows, setArrows] = useState([]);
    const [currentArrow, setCurrentArrow] = useState();
    const [draggingId, setDraggingId] = useState(null);
    const [isErasing, setIsErasing] = useState(false);
    const [activeTool, setActiveTool] = useState('move');
    const [viewBox, setViewBox] = useState(BASE_VIEWBOX);
    const [isPanning, setIsPanning] = useState(false);

    // Factor por el que se agrandan jugadores y trazos cuando la pista se ve pequeña
    const [uiScale, setUiScale] = useState(1);

    const svgRef = useRef(null);
    const panStartRef = useRef(null);

    const zoomPercent = Math.round((BASE_VIEWBOX.w / viewBox.w) * 100);
    const isZoomed = viewBox.w < BASE_VIEWBOX.w - 0.5;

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

    const zoomAt = (factor, focusPoint) => {
        setViewBox(prev => {
            const currentZoom = BASE_VIEWBOX.w / prev.w;
            const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, currentZoom * factor));
            const nextW = BASE_VIEWBOX.w / nextZoom;
            const nextH = BASE_VIEWBOX.h / nextZoom;

            const fx = focusPoint ? (focusPoint.x - prev.x) / prev.w : 0.5;
            const fy = focusPoint ? (focusPoint.y - prev.y) / prev.h : 0.5;

            return clampViewBox({
                x: prev.x + (prev.w - nextW) * fx,
                y: prev.y + (prev.h - nextH) * fy,
                w: nextW,
                h: nextH
            });
        });
    };

    const resetZoom = () => setViewBox(BASE_VIEWBOX);

    // Zoom con la rueda del ratón centrado en el cursor
    useEffect(() => {
        const svg = svgRef.current;
        if (!svg) return;

        const onWheel = (e) => {
            e.preventDefault();
            const delta = Math.max(-120, Math.min(120, e.deltaY));
            const factor = Math.exp(-delta * 0.0006);
            zoomAt(factor, getSVGCoords(e));
        };

        svg.addEventListener('wheel', onWheel, { passive: false });
        return () => svg.removeEventListener('wheel', onWheel);
    }, []);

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
        if (e.button === 1 || (activeTool === 'move' && isZoomed)) {
            panStartRef.current = { clientX: e.clientX, clientY: e.clientY, viewBox };
            setIsPanning(true);
            return;
        }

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
        if (panStartRef.current) {
            const ctm = svgRef.current?.getScreenCTM();
            if (!ctm || !ctm.a || !ctm.d) return;
            const dx = (e.clientX - panStartRef.current.clientX) / ctm.a;
            const dy = (e.clientY - panStartRef.current.clientY) / ctm.d;
            setViewBox(clampViewBox({
                ...panStartRef.current.viewBox,
                x: panStartRef.current.viewBox.x - dx,
                y: panStartRef.current.viewBox.y - dy
            }));
            return;
        }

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
        if (panStartRef.current) {
            panStartRef.current = null;
            setIsPanning(false);
        }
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
                    viewBox={viewBox}
                    isZoomed={isZoomed}
                    isPanning={isPanning}
                />
                <div className="zoomControls" aria-label="Controles de zoom">
                    <button
                        type="button"
                        className="zoomBtn"
                        onClick={() => zoomAt(1 / 1.25)}
                        disabled={zoomPercent <= 100}
                        aria-label="Alejar"
                        title="Alejar"
                    >
                        −
                    </button>
                    <button
                        type="button"
                        className="zoomBtn zoomLevel"
                        onClick={resetZoom}
                        disabled={!isZoomed}
                        aria-label="Restablecer zoom"
                        title="Restablecer zoom (100%)"
                    >
                        {zoomPercent}%
                    </button>
                    <button
                        type="button"
                        className="zoomBtn"
                        onClick={() => zoomAt(1.25)}
                        disabled={zoomPercent >= MAX_ZOOM * 100}
                        aria-label="Acercar"
                        title="Acercar"
                    >
                        +
                    </button>
                </div>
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
