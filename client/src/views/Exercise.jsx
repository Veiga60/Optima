import ExerciseRink from "../components/ExerciseRink";
import '../style/Exercise.css'

export default function Excercise() {

    const demoExercise = {
        title: "Salida 2v1 tras presión",
        description: "D1 pasa a F1 en banda y F1 ataca portería.",
        players: [
            { id: "F1", label: "F1", color: "#000000", x: 300, y: 150 },
            { id: "D1", label: "D1", color: "#000000", x: 180, y: 250 },
        ],
        cones: [
            { x: 450, y: 200 }
        ],
        arrows: [
            { type: "pass", x1: 180, y1: 250, x2: 300, y2: 150 },
            {
                type: "skate",
                points: [
                    { x: 300, y: 150 },
                    { x: 750, y: 220 }
                ]
            }
        ],
        pucks: [
            { x: 200, y: 250 }
        ]
    }

    return (
        <>
            <div id="exerciseMainDiv">
                <ExerciseRink
                    exercise={demoExercise}
                />
            </div>
        </>
    )
}